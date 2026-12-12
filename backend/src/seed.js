import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import { Task } from "./models/Task.js";

dotenv.config();

const SAMPLE_TASKS = [
  {
    title: "Design MongoDB Task schema with validation",
    description:
      "Define required title length, status/priority/category enums, and indexes.",
    status: "done",
    priority: "high",
    category: "feature",
  },
  {
    title: "Build Express REST endpoints and error middleware",
    description:
      "Implement CRUD routes under /api/tasks with centralized CastError and ValidationError handling.",
    status: "done",
    priority: "high",
    category: "feature",
  },
  {
    title: "Handle Windows DNS SRV lookup fallback for Atlas",
    description:
      "Fallback to public DNS resolvers when local DNS refuses mongodb+srv queries.",
    status: "in-progress",
    priority: "medium",
    category: "bug",
  },
  {
    title: "Add due-date reminders and user authentication",
    description:
      "Planned enhancement for multi-user workspaces and scheduled notifications.",
    status: "todo",
    priority: "low",
    category: "improvement",
  },
];

async function seedDatabase() {
  try {
    await connectDatabase(process.env.MONGO_URI);
    const existingCount = await Task.countDocuments();
    if (existingCount > 0) {
      console.log(
        `Database already has ${existingCount} task(s). Skipping sample seed.`
      );
      return;
    }

    await Task.insertMany(SAMPLE_TASKS);
    console.log(`Inserted ${SAMPLE_TASKS.length} sample tasks into MongoDB.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
