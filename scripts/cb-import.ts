import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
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

async function main() {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error("Usage: pnpm cb:import <path-to-questions.json>");
    process.exit(1);
  }
  const abs = path.resolve(fileArg);
  const raw = JSON.parse(await fs.readFile(abs, "utf8")) as RawItem[];
  if (!Array.isArray(raw)) {
    console.error("Expected a JSON array of questions.");
    process.exit(1);
  }

  const valid = raw.filter((q) => q.ref?.startsWith("cb-") && q.stem && q.answer);
  const existingRows = await prisma.satQuestion.findMany({
    where: { ref: { startsWith: "cb-" } },
    select: { ref: true },
  });
  const existingRefs = new Set(existingRows.map((r) => r.ref));

  const toCreate = valid.filter((q) => !existingRefs.has(q.ref));
  const toUpdate = valid.filter((q) => existingRefs.has(q.ref));

  let created = 0;
  const CREATE_BATCH = 500;
  for (let i = 0; i < toCreate.length; i += CREATE_BATCH) {
    const chunk = toCreate.slice(i, i + CREATE_BATCH);
    const res = await prisma.satQuestion.createMany({
      data: chunk.map((q) => ({
        ref: q.ref,
        skill: q.skill,
        difficulty: q.difficulty,
        passage: q.passage ?? null,
        stem: q.stem,
        choicesJson: q.choices ?? [],
        answer: q.answer,
        hint: q.hint,
        explanation: q.explanation,
        active: true,
      })),
      skipDuplicates: true,
    });
    created += res.count;
    console.log(`Created ${created}/${toCreate.length}`);
  }

  let updated = 0;
  const UPDATE_BATCH = 25;
  for (let i = 0; i < toUpdate.length; i += UPDATE_BATCH) {
    const chunk = toUpdate.slice(i, i + UPDATE_BATCH);
    await Promise.all(
      chunk.map((q) =>
        prisma.satQuestion.update({
          where: { ref: q.ref },
          data: {
            skill: q.skill,
            difficulty: q.difficulty,
            passage: q.passage ?? null,
            stem: q.stem,
            choicesJson: q.choices ?? [],
            answer: q.answer,
            hint: q.hint,
            explanation: q.explanation,
            active: true,
          },
        }),
      ),
    );
    updated += chunk.length;
  }
  console.log(`Done. Created=${created}, Updated=${updated}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
