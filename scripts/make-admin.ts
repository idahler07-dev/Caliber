import "dotenv/config";
import { prisma } from "../src/lib/db";

async function main() {
  const rawEmail = process.argv[2];
  if (!rawEmail) {
    console.error("Usage: pnpm db:make-admin <user-email>");
    process.exit(1);
  }
  const email = rawEmail.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`No user found with email: ${email}`);
    process.exit(1);
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { role: "ADMIN" },
  });
  console.log(`Promoted ${email} to ADMIN.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
