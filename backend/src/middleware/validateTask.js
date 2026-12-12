import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../models/Task.js";
import { ApiError } from "./errorHandler.js";

const ALLOWED_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "category",
  "dueDate",
];

/**
 * Validate request body fields for creating or updating a task.
 * Ensures malformed or out-of-range inputs fail early with a clear 400 response.
 */
export function validateTaskPayload({ isUpdate = false } = {}) {
  return (req, res, next) => {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return next(new ApiError(400, "Request body must be a JSON object"));
    }

    const errors = [];
    const providedKeys = Object.keys(body).filter((key) =>
      ALLOWED_FIELDS.includes(key)
    );

    if (isUpdate && providedKeys.length === 0) {
      return next(
        new ApiError(400, "Provide at least one valid field to update")
      );
    }

    if (!isUpdate || body.title !== undefined) {
      if (typeof body.title !== "string" || body.title.trim().length < 3) {
        errors.push("Title is required and must be at least 3 characters");
      } else if (body.title.trim().length > 120) {
        errors.push("Title cannot exceed 120 characters");
      }
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        errors.push("Description must be a string");
      } else if (body.description.trim().length > 1000) {
        errors.push("Description cannot exceed 1000 characters");
      }
    }

    if (body.status !== undefined && !TASK_STATUSES.includes(body.status)) {
      errors.push(`Status must be one of: ${TASK_STATUSES.join(", ")}`);
    }

    if (
      body.priority !== undefined &&
      !TASK_PRIORITIES.includes(body.priority)
    ) {
      errors.push(`Priority must be one of: ${TASK_PRIORITIES.join(", ")}`);
    }

    if (
      body.category !== undefined &&
      !TASK_CATEGORIES.includes(body.category)
    ) {
      errors.push(`Category must be one of: ${TASK_CATEGORIES.join(", ")}`);
    }

    if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== "") {
      const parsedDate = new Date(body.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.push("dueDate must be a valid date");
      }
    }

    if (errors.length > 0) {
      return next(new ApiError(400, "Validation failed", errors));
    }

    return next();
  };
}
