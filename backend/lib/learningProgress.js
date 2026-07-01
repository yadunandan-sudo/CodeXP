const { SEED_TASKS } = require('../config/tasks');
const { MASTER_TECHNOLOGIES, inferMissionStage, ENTRY_STAGE } = require('../config/roadmaps');

const MASTER_SET = new Set(MASTER_TECHNOLOGIES);

function normalizeTechTags(task) {
  if (task.techTags && task.techTags.length) return task.techTags;
  return (task.tags || []).map((t) => t.charAt(0).toUpperCase() + t.slice(1));
}

function ensureTechMastery(user, tech) {
  if (!MASTER_SET.has(tech)) return;
  if (!user.techMastery || typeof user.techMastery !== 'object') user.techMastery = {};
  const m = user.techMastery;
  if (!m[tech]) {
    m[tech] = { xp: 0, level: 1 };
  }
}

function techLevelFromXp(xp) {
  return Math.floor(Number(xp) / 280) + 1;
}

function addMissionTechXp(user, taskId, xpEarned) {
  const task = SEED_TASKS.find((t) => t._id === taskId);
  if (!task) return [];
  const tags = normalizeTechTags(task).filter((t) => MASTER_SET.has(t));
  if (!tags.length) return [];
  const share = Math.max(1, Math.round(Number(xpEarned) / tags.length));
  const updated = [];
  tags.forEach((tech) => {
    ensureTechMastery(user, tech);
    user.techMastery[tech].xp = (user.techMastery[tech].xp || 0) + share;
    user.techMastery[tech].level = techLevelFromXp(user.techMastery[tech].xp);
    updated.push(tech);
  });
  return updated;
}

function ensureAdaptive(user) {
  if (!user.learningAdaptive || typeof user.learningAdaptive !== 'object') {
    user.learningAdaptive = { bias: 0, prefersShort: false, fastStreak: 0 };
  }
}

function onMissionCompleteAdaptive(user, task) {
  ensureAdaptive(user);
  if (task.timeMin <= 28) user.learningAdaptive.fastStreak = (user.learningAdaptive.fastStreak || 0) + 1;
  else user.learningAdaptive.fastStreak = 0;
  if (user.learningAdaptive.fastStreak >= 3) {
    user.learningAdaptive.bias = Math.min(1, (user.learningAdaptive.bias || 0) + 1);
    user.learningAdaptive.fastStreak = 0;
  }
}

function onSkipMissionAdaptive(user, task) {
  if (!task) return;
  ensureAdaptive(user);
  if (task.timeMin >= 50) {
    user.learningAdaptive.prefersShort = true;
    user.learningAdaptive.bias = Math.max(-1, (user.learningAdaptive.bias || 0) - 1);
  }
}

function getTrackStageIndex(user, tech) {
  const tr = (user.learningTracks || []).find((t) => t.tech === tech && t.active !== false);
  if (!tr) return 0;
  const base = ENTRY_STAGE[tr.entryLevel] ?? 0;
  return Math.max(0, Math.min(7, Number.isFinite(tr.stageIndex) ? tr.stageIndex : base));
}

function advanceTrackAfterMission(user, task) {
  const tags = normalizeTechTags(task).filter((t) => MASTER_SET.has(t));
  const ms = inferMissionStage(task);
  tags.forEach((tech) => {
    const tr = (user.learningTracks || []).find((t) => t.tech === tech && t.active !== false);
    if (!tr) return;
    const cur = getTrackStageIndex(user, tech);
    tr.stageIndex = Math.min(7, Math.max(cur, ms));
  });
}

module.exports = {
  MASTER_TECHNOLOGIES,
  MASTER_SET,
  normalizeTechTags,
  inferMissionStage,
  ensureTechMastery,
  addMissionTechXp,
  onMissionCompleteAdaptive,
  onSkipMissionAdaptive,
  getTrackStageIndex,
  advanceTrackAfterMission,
  techLevelFromXp,
};
