import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from "../controllers/taskController.js";
import { validateTaskPayload } from "../middleware/validateTask.js";

const router = Router();

router
  .route("/")
  .get(getTasks)
  .post(validateTaskPayload({ isUpdate: false }), createTask);

router
  .route("/:id")
  .get(getTaskById)
  .put(validateTaskPayload({ isUpdate: true }), updateTask)
  .patch(validateTaskPayload({ isUpdate: true }), updateTask)
  .delete(deleteTask);

export default router;
