import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [2, "Task title must be at least 2 characters"],
      maxlength: [120, "Task title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Task description cannot exceed 1000 characters"],
      default: "",
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    xpReward: {
      type: Number,
      min: [1, "XP reward must be at least 1"],
      max: [1000, "XP reward cannot exceed 1000"],
      default: 25,
    },
    bonusXp: {
      type: Number,
      min: [0, "Bonus XP cannot be negative"],
      max: [100, "Bonus XP cannot exceed 100"],
      default: 0,
    },
    estimatedMinutes: {
      type: Number,
      min: [5, "Estimated time must be at least 5 minutes"],
      max: [480, "Estimated time cannot exceed 480 minutes"],
      default: 30,
    },
    energyRequired: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ isCompleted: 1, createdAt: -1 });

export const Task = mongoose.model("Task", taskSchema);
