const XP_PER_LEVEL = 100;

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

const calculateStreak = (completedTasks) => {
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

export const getGamificationStats = (tasks) => {
  const completedTasks = tasks.filter((task) => task.isCompleted);
  const totalXp = completedTasks.reduce(
    (total, task) => total + task.xpReward + (task.bonusXp || 0),
    0
  );
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const levelProgress = totalXp % XP_PER_LEVEL;

  return {
    totalXp,
    level,
    levelProgress,
    xpForNextLevel: XP_PER_LEVEL,
    streak: calculateStreak(completedTasks),
    completedCount: completedTasks.length,
    activeCount: tasks.length - completedTasks.length,
  };
};

export const getCompletionReward = ({ completedTask, previousStats, nextStats }) => ({
  earnedXp: completedTask.xpReward + (completedTask.bonusXp || 0),
  baseXp: completedTask.xpReward,
  bonusXp: completedTask.bonusXp || 0,
  previousLevel: previousStats.level,
  currentLevel: nextStats.level,
  leveledUp: nextStats.level > previousStats.level,
  stats: nextStats,
});
