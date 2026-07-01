import { Router } from "express";

import {
  getHistory,
  getStats,
} from "../controllers/gamification.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";

const router = Router();

router.get("/stats", asyncHandler(getStats));
router.get("/history", asyncHandler(getHistory));

export default router;
