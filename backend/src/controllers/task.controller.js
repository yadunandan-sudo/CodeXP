import { Task } from "../models/task.model.js";
import {
  getCompletionReward,
  getGamificationStats,
} from "../services/gamification.service.js";

const getTaskFilter = (status) => {
  if (status === "all") {
    return {};
  }

  if (status === "completed") {
    return { isCompleted: true };
  }

  return { isCompleted: false };
};

export const createTask = async (req, res) => {
  const task = await Task.create(req.body);

  res.status(201).json({
    message: "Task created successfully",
    data: task,
  });
};

export const getTasks = async (req, res) => {
  const filter = getTaskFilter(req.query.status);
  const tasks = await Task.find(filter).sort({ isCompleted: 1, createdAt: -1 });

  res.status(200).json({
    count: tasks.length,
    data: tasks,
  });
};

export const getTaskById = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    data: task,
  });
};

export const updateTask = async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    message: "Task updated successfully",
    data: task,
  });
};

export const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    message: "Task deleted successfully",
  });
};

export const completeTask = async (req, res) => {
  const task = await Task.findById(req.params.id);
  const requestedBonusXp = Number(req.body?.bonusXp || 0);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  if (task.isCompleted) {
    const error = new Error("Task is already completed");
    error.statusCode = 409;
    throw error;
  }

  const previousTasks = await Task.find({});
  const previousStats = getGamificationStats(previousTasks);

  task.isCompleted = true;
  task.completedAt = new Date();
  task.bonusXp = Number.isFinite(requestedBonusXp)
    ? Math.min(Math.max(requestedBonusXp, 0), 100)
    : 0;
  await task.save();

  const nextTasks = await Task.find({});
  const nextStats = getGamificationStats(nextTasks);

  res.status(200).json({
    message: "Task completed successfully",
    data: task,
    gamification: getCompletionReward({
      completedTask: task,
      previousStats,
      nextStats,
    }),
  });
};
