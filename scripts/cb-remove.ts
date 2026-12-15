import "dotenv/config";
import { prisma } from "../src/lib/db";

async function main() {
  const res = await prisma.satQuestion.deleteMany({
    where: { ref: { startsWith: "cb-" } },
  });
  console.log(`Removed ${res.count} cb-* questions (and cascaded attempts/review items).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
