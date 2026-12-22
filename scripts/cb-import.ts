import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { prisma } from "../src/lib/db";

type RawItem = {
  ref: string;
  skill: string;
  difficulty: number;
  passage?: string | null;
  stem: string;
  choices: string[];
  answer: string;
  hint: string;
  explanation: string;
};

const IMPORT_KEY = "cb-bank";
const CREATE_BATCH = 250;
const UPDATE_BATCH = 150;

function readDataset(absPath: string): { rawBytes: Buffer; items: RawItem[] } {
  const rawBytes = fs.readFileSync(absPath);
  const text = absPath.endsWith(".gz") ? gunzipSync(rawBytes).toString("utf8") : rawBytes.toString("utf8");
  const parsed = JSON.parse(text) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error("Expected a JSON array of questions.");
  }
  return { rawBytes, items: parsed as RawItem[] };
}

async function main() {
  const args = process.argv.slice(2);
  const ifChanged = args.includes("--if-changed");
  const fileArg = args.find((a) => !a.startsWith("--"));
  if (!fileArg) {
    console.error("Usage: pnpm cb:import <path-to-questions.json[.gz]> [--if-changed]");
    process.exit(1);
  }
  const abs = path.resolve(fileArg);
  if (!fs.existsSync(abs)) {
    throw new Error(`Dataset file not found: ${abs}`);
  }

  const { rawBytes, items } = readDataset(abs);
  const hash = crypto.createHash("sha256").update(rawBytes).digest("hex");

  if (ifChanged) {
    const last = await prisma.dataImport.findUnique({ where: { key: IMPORT_KEY } });
    if (last?.hash === hash) {
      console.log("College Board question bank unchanged since the last import; skipping.");
      return;
    }
  }

  const valid = items.filter((q) => {
    if (!q.ref?.startsWith("cb-") || !q.stem || !q.answer) return false;
    if (!Array.isArray(q.choices)) return false;
    if (q.choices.length === 0) return true;
    return q.choices.length === 4 && q.choices.every((c) => typeof c === "string" && c.trim().length > 0);
  });

  if (valid.length === 0) {
    throw new Error("No valid College Board questions found in dataset.");
  }

  const existingRows = await prisma.satQuestion.findMany({
    where: { ref: { startsWith: "cb-" } },
    select: { ref: true },
  });
  const existingRefs = new Set(existingRows.map((r) => r.ref));

  const toCreate = valid.filter((q) => !existingRefs.has(q.ref));
  const toUpdate = valid.filter((q) => existingRefs.has(q.ref));

  let created = 0;
  for (let i = 0; i < toCreate.length; i += CREATE_BATCH) {
    const chunk = toCreate.slice(i, i + CREATE_BATCH);
    const res = await prisma.satQuestion.createMany({
      data: chunk.map((q) => ({
        ref: q.ref,
        skill: q.skill,
        difficulty: q.difficulty,
        passage: q.passage ?? null,
        stem: q.stem,
        choicesJson: q.choices,
        answer: q.answer,
        hint: q.hint,
        explanation: q.explanation,
        active: true,
      })),
      skipDuplicates: true,
    });
    created += res.count;
    if (created % 1000 === 0 || i + CREATE_BATCH >= toCreate.length) {
      console.log(`Created ${created}/${toCreate.length}`);
    }
  }

  let updated = 0;
  for (let i = 0; i < toUpdate.length; i += UPDATE_BATCH) {
    const chunk = toUpdate.slice(i, i + UPDATE_BATCH).map((q) => ({
      ref: q.ref,
      skill: q.skill,
      difficulty: q.difficulty,
      passage: q.passage ?? null,
      stem: q.stem,
      choicesJson: q.choices,
      answer: q.answer,
      hint: q.hint,
      explanation: q.explanation,
    }));
    await prisma.$executeRaw`
      UPDATE "SatQuestion" AS q
      SET
        "skill" = v."skill",
        "difficulty" = v."difficulty",
        "passage" = v."passage",
        "stem" = v."stem",
        "choicesJson" = v."choicesJson",
        "answer" = v."answer",
        "hint" = v."hint",
        "explanation" = v."explanation",
        "active" = true
      FROM jsonb_to_recordset(${JSON.stringify(chunk)}::jsonb) AS v(
        "ref" text,
        "skill" text,
        "difficulty" integer,
        "passage" text,
        "stem" text,
        "choicesJson" jsonb,
        "answer" text,
        "hint" text,
        "explanation" text
      )
      WHERE q."ref" = v."ref"
    `;
    updated += chunk.length;
    if (updated % 900 === 0 || i + UPDATE_BATCH >= toUpdate.length) {
      console.log(`Updated ${updated}/${toUpdate.length}`);
    }
  }

  await prisma.dataImport.upsert({
    where: { key: IMPORT_KEY },
    create: { key: IMPORT_KEY, hash, importedAt: new Date() },
    update: { hash, importedAt: new Date() },
  });

  console.log(`Done. Valid=${valid.length}, Created=${created}, Updated=${updated}, Hash=${hash.slice(0, 12)}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
