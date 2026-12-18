import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import { users, type UserRole } from "./schema";
import { hashPassword } from "../utils/password";

const DEMO_PASSWORD = "DemoPass123!";

const demoAccounts: Array<{
  fullName: string;
  email: string;
  role: UserRole;
}> = [
  {
    fullName: "Tunde Adeyemi",
    email: "adeyemi@cyphersment.edu",
    role: "student",
  },
  {
    fullName: "Mrs. Chidinma Okafor",
    email: "okafor@cyphersment.edu",
    role: "tutor",
  },
  {
    fullName: "Mr. Ibrahim Danjuma",
    email: "danjuma@cyphersment.edu",
    role: "admin",
  },
];

async function seed() {
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  for (const account of demoAccounts) {
    const existing = await db.query.users.findFirst({
      where: eq(users.email, account.email),
    });

    if (existing) {
      console.log(`skip ${account.email} (already exists)`);
      continue;
    }

    await db.insert(users).values({ ...account, passwordHash });
    console.log(`created ${account.email} (${account.role})`);
  }
}

seed()
  .catch((error) => {
    console.error("seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
