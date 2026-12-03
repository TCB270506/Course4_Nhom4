import { afterAll, beforeEach } from "vitest";
import { prisma } from "../src/db.js";

// Safety net: never run tests against the dev database.
if (process.env.DATABASE_URL !== "file:./test.db") {
  throw new Error(`Tests must use file:./test.db, got DATABASE_URL="${process.env.DATABASE_URL}"`);
}

// Every test starts from an empty database.
beforeEach(async () => {
  await prisma.task.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
