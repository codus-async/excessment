import { and, eq } from "drizzle-orm";
import { db, pool } from "./index";
import {
  classes,
  defaultTestSettings,
  objectiveQuestionOptions,
  objectiveQuestions,
  subjects,
  tests,
  users,
  type UserRole,
} from "./schema";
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

const demoClasses = ["Year 1", "Year 2"];

const demoSubjects = [
  { name: "Physics", code: "PHY" },
  { name: "Robotics", code: "ROB" },
  { name: "English Language", code: "ENG" },
  { name: "Mathematics", code: "MTH" },
  { name: "Chemistry", code: "CHM" },
];

async function seedReferenceData() {
  for (const name of demoClasses) {
    await db.insert(classes).values({ name }).onConflictDoNothing();
    console.log(`ensured class ${name}`);
  }

  for (const subject of demoSubjects) {
    await db.insert(subjects).values(subject).onConflictDoNothing();
    console.log(`ensured subject ${subject.name}`);
  }
}

async function seedSampleTest() {
  const tutor = await db.query.users.findFirst({
    where: eq(users.email, "okafor@cyphersment.edu"),
  });
  const physics = await db.query.subjects.findFirst({
    where: eq(subjects.code, "PHY"),
  });
  const yearTwo = await db.query.classes.findFirst({
    where: eq(classes.name, "Year 2"),
  });

  if (!tutor || !physics || !yearTwo) return;

  const existing = await db.query.tests.findFirst({
    where: and(
      eq(tests.createdById, tutor.id),
      eq(tests.code, "DEMO0001"),
    ),
  });

  if (existing) {
    console.log("skip sample draft test (already exists)");
    return;
  }

  const [test] = await db
    .insert(tests)
    .values({
      code: "DEMO0001",
      name: "Week 3 — Physics",
      subjectId: physics.id,
      classId: yearTwo.id,
      term: 1,
      week: "Week 3",
      type: "objective",
      kind: "design",
      status: "draft",
      createdById: tutor.id,
      timeLimitSeconds: 45 * 60,
      settings: defaultTestSettings,
    })
    .returning();

  const [question] = await db
    .insert(objectiveQuestions)
    .values({
      testId: test.id,
      position: 0,
      mode: "standard",
      prompt:
        "Which law states induced EMF is proportional to the rate of change of magnetic flux?",
      marks: 1,
    })
    .returning();

  await db.insert(objectiveQuestionOptions).values([
    {
      questionId: question.id,
      position: 0,
      label: "Faraday's Law",
      isCorrect: true,
    },
    {
      questionId: question.id,
      position: 1,
      label: "Ohm's Law",
      isCorrect: false,
    },
    {
      questionId: question.id,
      position: 2,
      label: "Coulomb's Law",
      isCorrect: false,
    },
    {
      questionId: question.id,
      position: 3,
      label: "Snell's Law",
      isCorrect: false,
    },
  ]);

  await db
    .update(tests)
    .set({ questionCount: 1 })
    .where(eq(tests.id, test.id));

  console.log("created sample draft test DEMO0001");
}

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

  await seedReferenceData();
  await seedSampleTest();
}

seed()
  .catch((error) => {
    console.error("seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
