import {
  Task,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../models/Task.js";
import { ApiError } from "../middleware/errorHandler.js";

/**
 * Wrap async route handlers so rejected promises automatically go to errorHandler.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Escape special regex characters in user search queries to prevent invalid regex errors.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Build a sanitized task payload with only allowed fields.
 */
function pickTaskFields(body) {
  const payload = {};
  if (body.title !== undefined) payload.title = body.title.trim();
  if (body.description !== undefined)
    payload.description = body.description.trim();
  if (body.status !== undefined) payload.status = body.status;
  if (body.priority !== undefined) payload.priority = body.priority;
  if (body.category !== undefined) payload.category = body.category;
  if (body.dueDate !== undefined) {
    payload.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  }
  return payload;
}

/**
 * GET /api/tasks
 * List tasks with optional status, priority, category, and search filters plus summary stats.
 */
export const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, category, search } = req.query;
  const filter = {};

  if (status && status !== "all") {
    if (!TASK_STATUSES.includes(status)) {
      throw new ApiError(400, `Invalid status filter: ${status}`);
    }
    filter.status = status;
  }

  if (priority && priority !== "all") {
    if (!TASK_PRIORITIES.includes(priority)) {
      throw new ApiError(400, `Invalid priority filter: ${priority}`);
    }
    filter.priority = priority;
  }

  if (category && category !== "all") {
    if (!TASK_CATEGORIES.includes(category)) {
      throw new ApiError(400, `Invalid category filter: ${category}`);
    }
    filter.category = category;
  }

  if (typeof search === "string" && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  const [tasks, total, todo, inProgress, done, highPriority] =
    await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }),
      Task.countDocuments(),
      Task.countDocuments({ status: "todo" }),
      Task.countDocuments({ status: "in-progress" }),
      Task.countDocuments({ status: "done" }),
      Task.countDocuments({ priority: "high", status: { $ne: "done" } }),
    ]);

  res.status(200).json({
    success: true,
    count: tasks.length,
    stats: {
      total,
      todo,
      inProgress,
      done,
      highPriority,
    },
    data: tasks,
  });
});

/**
 * GET /api/tasks/:id
 * Fetch a single task by its MongoDB ObjectId.
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

/**
 * POST /api/tasks
 * Create and persist a new task.
 */
export const createTask = asyncHandler(async (req, res) => {
  const taskData = pickTaskFields(req.body);
  const task = await Task.create(taskData);

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: task,
  });
});

/**
 * PUT /api/tasks/:id
 * Update one or more fields of an existing task.
 */
export const updateTask = asyncHandler(async (req, res) => {
  const updates = pickTaskFields(req.body);
  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: task,
  });
});

/**
 * DELETE /api/tasks/:id
 * Delete a task permanently by its ID.
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
    data: { id: task._id },
  });
});
