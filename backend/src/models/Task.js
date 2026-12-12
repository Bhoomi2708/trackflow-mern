import mongoose from "mongoose";

export const TASK_STATUSES = ["todo", "in-progress", "done"];
export const TASK_PRIORITIES = ["low", "medium", "high"];
export const TASK_CATEGORIES = ["feature", "bug", "improvement", "chore"];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters long"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: "Status must be one of: todo, in-progress, done",
      },
      default: "todo",
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: "Priority must be one of: low, medium, high",
      },
      default: "medium",
    },
    category: {
      type: String,
      enum: {
        values: TASK_CATEGORIES,
        message: "Category must be one of: feature, bug, improvement, chore",
      },
      default: "feature",
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ status: 1, priority: 1, createdAt: -1 });

export const Task = mongoose.model("Task", taskSchema);
