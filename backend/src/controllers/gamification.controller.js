import { Task } from "../models/task.model.js";
import { getGamificationStats } from "../services/gamification.service.js";

const clampLimit = (value) => {
  const parsedLimit = Number(value || 10);

  if (!Number.isFinite(parsedLimit)) {
    return 10;
  }

  return Math.min(Math.max(parsedLimit, 1), 50);
};

export const getStats = async (_req, res) => {
  const tasks = await Task.find({});
  const stats = getGamificationStats(tasks);

  res.status(200).json({
    data: stats,
  });
};

export const getHistory = async (req, res) => {
  const limit = clampLimit(req.query.limit);
  const tasks = await Task.find({ isCompleted: true })
    .sort({ completedAt: -1 })
    .limit(limit);

  res.status(200).json({
    count: tasks.length,
    data: tasks,
  });
};
