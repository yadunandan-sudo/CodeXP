import { Router } from "express";

import gamificationRoutes from "./gamification.routes.js";
import healthRoutes from "./health.routes.js";
import recommendationRoutes from "./recommendation.routes.js";
import taskRoutes from "./task.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/tasks", taskRoutes);
router.use("/recommendations", recommendationRoutes);
router.use("/gamification", gamificationRoutes);

export default router;
