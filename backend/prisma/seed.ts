import "dotenv/config";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcrypt";
import prisma from "../src/lib/prisma";
import { JWT, CREDENTIAL } from "../src/lib/const";

async function main() {
  const password = process.env.ADMIN_INITIAL_PASSWORD;

  if (!password) {
    console.warn(
      "[Seed] ADMIN_INITIAL_PASSWORD not set — skipping default admin user creation."
    );
    return;
  }

  if (password.length < 8) {
    throw new Error("ADMIN_INITIAL_PASSWORD must be at least 8 characters");
  }

  const username = process.env.ADMIN_INITIAL_USERNAME || "adminSAM2";
  const existing = await prisma.user.findFirst({ where: { username } });

  if (existing) {
    console.log(`[Seed] Admin user "${username}" already exists — skipping.`);
    return;
  }

  const hashedPassword = await bcrypt.hash(password, JWT.SALT_ROUND);

  await prisma.user.create({
    data: {
      userId: uuidv4(),
      username,
      password: hashedPassword,
      credential: CREDENTIAL.SUPERADMIN,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  console.log(`[Seed] Admin user "${username}" created.`);
}

main()
  .catch((error) => {
    console.error("[Seed] Failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
