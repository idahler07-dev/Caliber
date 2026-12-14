import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://caliber:caliber@localhost:5432/caliber";
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const result = await prisma.college.deleteMany({
    where: {
      OR: [{ slug: { startsWith: "sample-" } }, { isSample: true }],
    },
  });
  console.log(`Removed ${result.count} sample college records.`);
}

main()
  .catch((err) => {
    console.error("Failed removing sample colleges:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
