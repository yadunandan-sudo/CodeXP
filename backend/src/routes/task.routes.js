import { Router } from "express";

import {
  completeTask,
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from "../controllers/task.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";

const router = Router();

router.route("/").get(asyncHandler(getTasks)).post(asyncHandler(createTask));

router
  .route("/:id")
  .get(asyncHandler(getTaskById))
  .patch(asyncHandler(updateTask))
  .delete(asyncHandler(deleteTask));

router.patch("/:id/complete", asyncHandler(completeTask));

export default router;
