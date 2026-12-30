import bcrypt from "bcrypt";
import { db } from "./db";

const { User, Reading } = db.orm.public;

async function main() {
  console.log("Starting database seed...");

  // 1. Create or find the demo user
  const passwordHash = await bcrypt.hash("SweetyDemo123!", 12);

  const user = await User.upsert({
    create: {
      name: "Demo User",
      email: "demo@sweety.app",
      password: passwordHash,
    },
    update: {},
    conflictOn: ["email"],
  });

  console.log("Demo user ready:", user.email);

  // 2. Get today's and yesterday's dates
  const now = new Date();

  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );

  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  // 3. Get dates from the previous month
  const previousMonthDay1 = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 10),
  );

  const previousMonthDay2 = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 20),
  );

  // 4. Insert sample readings
  const readings = [
    // Today's readings
    { date: today, slot: "MORNING", value: 105 },
    { date: today, slot: "AFTER_BREAKFAST", value: 138 },
    { date: today, slot: "AFTER_LUNCH", value: 126 },
    { date: today, slot: "AFTER_DINNER", value: 119 },

    // Yesterday's readings
    { date: yesterday, slot: "MORNING", value: 110 },
    { date: yesterday, slot: "AFTER_BREAKFAST", value: 142 },
    { date: yesterday, slot: "AFTER_LUNCH", value: 130 },

    // Previous month's readings
    { date: previousMonthDay1, slot: "MORNING", value: 115 },
    { date: previousMonthDay1, slot: "AFTER_LUNCH", value: 135 },
    { date: previousMonthDay2, slot: "MORNING", value: 108 },
    { date: previousMonthDay2, slot: "AFTER_DINNER", value: 125 },
  ] as const;

  const result = await Reading.createAndCount(
    readings.map((reading) => ({
      ...reading,
      userId: user.id,
    })),
    {
      onConflict: "skip",
    },
  );

  console.log(`${result} new readings inserted.`);
  console.log("Database seeding completed!");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
