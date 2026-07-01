import { Task } from "../models/task.model.js";
import { recommendNextTask } from "../services/recommendation.service.js";

const VALID_ENERGY_LEVELS = ["low", "medium", "high"];

const createBadRequestError = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const getRecommendationContext = (body) => {
  const energyLevel = body.energyLevel || "medium";
  const timeAvailable = Number(body.timeAvailable || 30);

  if (!VALID_ENERGY_LEVELS.includes(energyLevel)) {
    throw createBadRequestError("energyLevel must be one of: low, medium, high");
  }

  if (!Number.isFinite(timeAvailable) || timeAvailable < 5 || timeAvailable > 480) {
    throw createBadRequestError("timeAvailable must be a number between 5 and 480");
  }

  return {
    energyLevel,
    timeAvailable,
  };
};

export const getNextMission = async (req, res) => {
  const context = getRecommendationContext(req.body);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [availableTasks, recentCompletedTasks] = await Promise.all([
    Task.find({ isCompleted: false }).sort({ createdAt: -1 }),
    Task.find({
      isCompleted: true,
      completedAt: { $gte: sevenDaysAgo },
    }).sort({ completedAt: -1 }),
  ]);

  const result = recommendNextTask({
    tasks: availableTasks,
    context,
    completedTasks: recentCompletedTasks,
  });

  if (!result.recommendation) {
    return res.status(200).json({
      message: "No available tasks to recommend",
      context: {
        ...context,
        targetDifficulty: result.targetDifficulty,
        difficultyReason: result.difficultyProfile.reason,
        behaviorSignals: result.difficultyProfile.signals,
      },
      strategy: result.strategy,
      deck: result.deck,
      data: null,
    });
  }

  return res.status(200).json({
    message: "Next mission recommended",
    context: {
      ...context,
      targetDifficulty: result.targetDifficulty,
      difficultyReason: result.difficultyProfile.reason,
      behaviorSignals: result.difficultyProfile.signals,
    },
    strategy: result.strategy,
    deck: result.deck,
    data: result.recommendation,
    alternatives: result.alternatives,
  });
};
