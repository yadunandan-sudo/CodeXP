import { Router } from "express";

import { getNextMission } from "../controllers/recommendation.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";

const router = Router();

router.post("/next", asyncHandler(getNextMission));

export default router;
