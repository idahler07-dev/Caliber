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

  let created = 0;
  let updated = 0;
  const BATCH = 100;
  for (let i = 0; i < raw.length; i += BATCH) {
    const chunk = raw.slice(i, i + BATCH);
    await prisma.$transaction(async (tx) => {
      for (const q of chunk) {
        if (!q.ref?.startsWith("cb-") || !q.stem || !q.answer) continue;
        const data = {
          skill: q.skill,
          difficulty: q.difficulty,
          passage: q.passage ?? null,
          stem: q.stem,
          choicesJson: q.choices ?? [],
          answer: q.answer,
          hint: q.hint,
          explanation: q.explanation,
          active: true,
        };
        const existing = await tx.satQuestion.findUnique({ where: { ref: q.ref }, select: { id: true } });
        if (existing) {
          await tx.satQuestion.update({ where: { ref: q.ref }, data });
          updated++;
        } else {
          await tx.satQuestion.create({ data: { ref: q.ref, ...data } });
          created++;
        }
      }
    });
    if ((i + BATCH) % 500 === 0 || i + BATCH >= raw.length) {
      console.log(`Processed ${Math.min(i + BATCH, raw.length)}/${raw.length} (created=${created}, updated=${updated})`);
    }
  }
  console.log(`Done. Created=${created}, Updated=${updated}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
