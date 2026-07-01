const ENERGY_VALUES = {
  low: 1,
  medium: 2,
  high: 3,
};

const DIFFICULTY_VALUES = {
  easy: 1,
  medium: 2,
  hard: 3,
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const BREAKDOWN_LABELS = {
  energyFit: "Energy fit",
  timeFit: "Time fit",
  difficultyFit: "Challenge fit",
  xpEfficiency: "XP pace",
  freshness: "Freshness",
};

const toDateKey = (dateValue) => {
  const date = new Date(dateValue);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

const getDateKeyOffset = (offsetDays) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - offsetDays);
  return toDateKey(date);
};

const getRecentStreak = (completedTasks) => {
  const completedDateKeys = new Set(
    completedTasks
      .filter((task) => task.completedAt)
      .map((task) => toDateKey(task.completedAt))
  );

  let streak = 0;
  let offset = 0;

  if (
    completedDateKeys.size > 0 &&
    !completedDateKeys.has(getDateKeyOffset(0)) &&
    completedDateKeys.has(getDateKeyOffset(1))
  ) {
    offset = 1;
  }

  while (completedDateKeys.has(getDateKeyOffset(offset + streak))) {
    streak += 1;
  }

  return streak;
};

const getDifficultyProfile = (context, completedTasks) => {
  const recentCompletions = completedTasks.length;
  const hardCompletions = completedTasks.filter(
    (task) => task.difficulty === "hard"
  ).length;
  const averageDifficulty =
    recentCompletions === 0
      ? 0
      : completedTasks.reduce(
          (total, task) => total + DIFFICULTY_VALUES[task.difficulty],
          0
        ) / recentCompletions;
  const streak = getRecentStreak(completedTasks);
  const signals = {
    recentCompletions,
    hardCompletions,
    averageDifficulty: Number(averageDifficulty.toFixed(2)),
    streak,
  };

  if (context.energyLevel === "low") {
    return {
      targetDifficulty: "easy",
      reason: "Easy target selected because your current energy is low.",
      signals,
    };
  }

  if (context.timeAvailable < 20) {
    return {
      targetDifficulty: "easy",
      reason: "Easy target selected because your available time is short.",
      signals,
    };
  }

  let challengeScore = 0;

  if (context.energyLevel === "high") {
    challengeScore += 2;
  }

  if (context.timeAvailable >= 60) {
    challengeScore += 2;
  } else if (context.timeAvailable >= 45) {
    challengeScore += 1;
  } else if (context.timeAvailable < 30) {
    challengeScore -= 1;
  }

  if (recentCompletions >= 5) {
    challengeScore += 2;
  } else if (recentCompletions >= 2) {
    challengeScore += 1;
  }

  if (streak >= 3) {
    challengeScore += 1;
  }

  if (averageDifficulty >= 2.3 || hardCompletions >= 2) {
    challengeScore += 1;
  }

  if (recentCompletions === 0) {
    return {
      targetDifficulty: context.energyLevel === "high" && context.timeAvailable >= 45 ? "medium" : "easy",
      reason:
        "Starting target selected from your current energy and time because there is no recent completion history yet.",
      signals,
    };
  }

  if (challengeScore >= 6) {
    return {
      targetDifficulty: "hard",
      reason:
        "Hard target selected because your context and recent completion pattern show strong momentum.",
      signals,
    };
  }

  if (challengeScore <= 1) {
    return {
      targetDifficulty: "easy",
      reason:
        "Easy target selected to keep progress moving without overloading today's context.",
      signals,
    };
  }

  return {
    targetDifficulty: "medium",
    reason:
      "Medium target selected because your recent progress supports a balanced challenge.",
    signals,
  };
};

const scoreEnergyFit = (task, context) => {
  const userEnergy = ENERGY_VALUES[context.energyLevel];
  const taskEnergy = ENERGY_VALUES[task.energyRequired];
  const delta = userEnergy - taskEnergy;

  if (delta === 0) {
    return 30;
  }

  if (delta > 0) {
    return 22 - (delta - 1) * 4;
  }

  return -28 * Math.abs(delta);
};

const scoreTimeFit = (task, context) => {
  const estimatedMinutes = task.estimatedMinutes;
  const availableMinutes = context.timeAvailable;

  if (estimatedMinutes <= availableMinutes) {
    const usageRatio = estimatedMinutes / availableMinutes;
    return clamp(Math.round(30 - Math.abs(0.85 - usageRatio) * 16), 16, 30);
  }

  const overByRatio = (estimatedMinutes - availableMinutes) / availableMinutes;
  return -clamp(Math.round(overByRatio * 40), 10, 40);
};

const scoreDifficultyFit = (task, targetDifficulty) => {
  const taskDifficulty = DIFFICULTY_VALUES[task.difficulty];
  const target = DIFFICULTY_VALUES[targetDifficulty];
  const distance = Math.abs(taskDifficulty - target);

  if (distance === 0) {
    return 20;
  }

  if (distance === 1) {
    return 10;
  }

  return -5;
};

const scoreXpEfficiency = (task) => {
  const xpPerMinute = task.xpReward / task.estimatedMinutes;
  return clamp(Math.round(xpPerMinute * 8), 3, 15);
};

const scoreFreshness = (task) => {
  const ageMs = Date.now() - new Date(task.createdAt).getTime();
  const ageInDays = ageMs / (1000 * 60 * 60 * 24);

  return clamp(Math.round(ageInDays), 0, 7);
};

const buildReason = (task, context, targetDifficulty) => {
  const reasons = [];

  if (task.estimatedMinutes <= context.timeAvailable) {
    reasons.push(`fits your ${context.timeAvailable}-minute window`);
  } else {
    reasons.push(`is the strongest option, but needs about ${task.estimatedMinutes} minutes`);
  }

  if (ENERGY_VALUES[task.energyRequired] <= ENERGY_VALUES[context.energyLevel]) {
    reasons.push(`matches your ${context.energyLevel} energy level`);
  } else {
    reasons.push(`is a stretch for your current energy`);
  }

  if (task.difficulty === targetDifficulty) {
    reasons.push(`matches today's ${targetDifficulty} challenge level`);
  }

  reasons.push(`rewards ${task.xpReward} XP`);

  return `Recommended because it ${reasons.join(", ")}.`;
};

const getMatchPercent = (score) => clamp(Math.round(score), 0, 100);

const getTopFactors = (breakdown) =>
  Object.entries(breakdown)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([key, value]) => ({
      key,
      label: BREAKDOWN_LABELS[key],
      value,
    }));

const buildStrategy = ({ context, difficultyProfile, scoredTasks }) => {
  if (scoredTasks.length === 0) {
    return {
      label: "No Mission Data",
      summary:
        "Create a few tasks with difficulty, time, XP, and energy so the engine can rank your next move.",
      nextAction: "Add at least one active task.",
    };
  }

  const best = scoredTasks[0];
  const closeAlternatives = scoredTasks.filter(
    (item) => item.matchPercent >= best.matchPercent - 12
  ).length;

  if (context.energyLevel === "low") {
    return {
      label: "Recovery Run",
      summary:
        "The engine is protecting momentum by prioritizing low-friction tasks that fit your current energy.",
      nextAction: `Start "${best.task.title}" if you want a clean win without overload.`,
    };
  }

  if (context.timeAvailable < 30) {
    return {
      label: "Quick Win Sprint",
      summary:
        "Your time window is tight, so short tasks get boosted even if bigger tasks offer more XP.",
      nextAction: `Use the timer and clear "${best.task.title}" first.`,
    };
  }

  if (difficultyProfile.targetDifficulty === "hard") {
    return {
      label: "Boss Mission",
      summary:
        "Your recent completions and current context show enough momentum for a higher difficulty push.",
      nextAction: `Commit to "${best.task.title}" while your energy is high.`,
    };
  }

  if (closeAlternatives >= 3) {
    return {
      label: "Flexible Route",
      summary:
        "Several tasks are close matches, so the deck gives you backup options without losing recommendation quality.",
      nextAction: "Pick the mission that feels most realistic right now.",
    };
  }

  return {
    label: "Balanced Progress",
    summary:
      "The engine selected the task with the best mix of time fit, energy fit, difficulty, and XP pace.",
    nextAction: `Start "${best.task.title}" as the strongest current match.`,
  };
};

const scoreTask = (task, context, targetDifficulty) => {
  const breakdown = {
    energyFit: scoreEnergyFit(task, context),
    timeFit: scoreTimeFit(task, context),
    difficultyFit: scoreDifficultyFit(task, targetDifficulty),
    xpEfficiency: scoreXpEfficiency(task),
    freshness: scoreFreshness(task),
  };

  const score = Object.values(breakdown).reduce((total, value) => total + value, 0);

  return {
    task,
    score,
    matchPercent: getMatchPercent(score),
    reason: buildReason(task, context, targetDifficulty),
    breakdown,
    topFactors: getTopFactors(breakdown),
  };
};

export const recommendNextTask = ({ tasks, context, completedTasks = [] }) => {
  const difficultyProfile = getDifficultyProfile(context, completedTasks);
  const { targetDifficulty } = difficultyProfile;

  if (tasks.length === 0) {
    const strategy = buildStrategy({
      context,
      difficultyProfile,
      scoredTasks: [],
    });

    return {
      targetDifficulty,
      difficultyProfile,
      strategy,
      recommendation: null,
      alternatives: [],
      deck: [],
    };
  }

  const scoredTasks = tasks
    .map((task) => scoreTask(task, context, targetDifficulty))
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return right.task.xpReward - left.task.xpReward;
    });

  return {
    targetDifficulty,
    difficultyProfile,
    strategy: buildStrategy({
      context,
      difficultyProfile,
      scoredTasks,
    }),
    recommendation: scoredTasks[0],
    alternatives: scoredTasks.slice(1, 4),
    deck: scoredTasks.slice(0, 5),
  };
};
