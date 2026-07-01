const express = require('express');
const User = require('../models/User');
const { SEED_TASKS } = require('../config/tasks');
const { ROADMAP_STAGES, MASTER_TECHNOLOGIES, inferMissionStage } = require('../config/roadmaps');
const { MASTER_SET, normalizeTechTags, getTrackStageIndex } = require('../lib/learningProgress');

const router = express.Router();

function assertSelf(req, res, userId) {
  if (String(userId) !== String(req.userId)) {
    res.status(403).json({ message: 'Forbidden' });
    return false;
  }
  return true;
}

function taskById(id) {
  return SEED_TASKS.find((t) => t._id === id);
}

/** GET /api/learning/catalog */
router.get('/catalog', (req, res) => {
  res.json({ technologies: MASTER_TECHNOLOGIES, stages: ROADMAP_STAGES });
});

/** GET /api/learning/journey/:userId/:tech */
router.get('/journey/:userId/:tech', async (req, res, next) => {
  try {
    if (!assertSelf(req, res, req.params.userId)) return;
    const tech = decodeURIComponent(req.params.tech);
    if (!MASTER_SET.has(tech)) return res.status(400).json({ message: 'Unknown technology' });
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const completedIds = new Set(user.completedTasks.map((c) => c.taskId));
    const missions = SEED_TASKS.filter((t) => normalizeTechTags(t).includes(tech));

    let maxCompletedStage = 0;
    user.completedTasks.forEach((c) => {
      const t = taskById(c.taskId);
      if (!t || !normalizeTechTags(t).includes(tech)) return;
      maxCompletedStage = Math.max(maxCompletedStage, inferMissionStage(t));
    });

    const trackStage = getTrackStageIndex(user, tech);
    const focusStage = Math.max(trackStage, maxCompletedStage);

    const byStage = {};
    ROADMAP_STAGES.forEach((s) => {
      byStage[s.order] = [];
    });
    missions.forEach((t) => {
      const s = inferMissionStage(t);
      if (!byStage[s]) byStage[s] = [];
      byStage[s].push({
        _id: t._id,
        title: t.title,
        difficulty: t.difficulty,
        timeMin: t.timeMin,
        archetype: t.archetype,
        xpReward: t.xpReward,
        completed: completedIds.has(t._id),
      });
    });

    const total = missions.length;
    const done = missions.filter((t) => completedIds.has(t._id)).length;
    const progressPct = total ? Math.round((done / total) * 100) : 0;

    const tm = user.techMastery?.[tech] || { xp: 0, level: 1 };
    const masteryLabel =
      tm.level >= 20 ? 'Architect' : tm.level >= 12 ? 'Expert' : tm.level >= 7 ? 'Builder' : tm.level >= 3 ? 'Apprentice' : 'Novice';

    const stages = ROADMAP_STAGES.map((st) => ({
      ...st,
      locked: st.order > focusStage + 1,
      missions: byStage[st.order] || [],
      doneCount: (byStage[st.order] || []).filter((m) => m.completed).length,
      totalCount: (byStage[st.order] || []).length,
    }));

    res.json({
      tech,
      stages,
      summary: {
        progressPct,
        completedMissions: done,
        totalMissions: total,
        trackStageIndex: trackStage,
        focusStageIndex: focusStage,
        techXp: tm.xp || 0,
        techLevel: tm.level || 1,
        masteryLabel,
      },
    });
  } catch (e) {
    next(e);
  }
});

/** GET /api/learning/mentor/:userId */
router.get('/mentor/:userId', async (req, res, next) => {
  try {
    if (!assertSelf(req, res, req.params.userId)) return;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const name = user.name || 'Coder';
    const tracks = (user.learningTracks || []).filter((t) => t.active !== false);
    const trackStr = tracks.length ? tracks.map((t) => `${t.tech} (${t.entryLevel})`).join(', ') : 'no active tracks yet';

    const tips = [];
    const nextSteps = [];

    if (!tracks.length) {
      tips.push('Pick 1–3 technologies in Profile → Learning tracks to unlock personalized roadmaps.');
      nextSteps.push('Open Learn → Journey and choose your first stack.');
    } else {
      tips.push(`Active focus: ${trackStr}. Missions on these stacks are weighted higher in AI recommendations.`);
      tracks.slice(0, 3).forEach((tr) => {
        const tm = user.techMastery?.[tr.tech];
        if (tm && tm.xp > 0) {
          tips.push(`${tr.tech}: ${tm.xp.toLocaleString()} track XP — keep chaining missions to climb the roadmap.`);
        }
        nextSteps.push(`Advance ${tr.tech} in Learn → Journey — boss checkpoints unlock at interview prep & expert stages.`);
      });
    }

    if (user.learningAdaptive?.prefersShort) {
      tips.push('You often pass long missions — I will prioritize shorter focused tasks until momentum rebuilds.');
    }

    const message = `${name}, I'm your XP mentor. ${tracks.length ? 'Your tracks are live — clear missions consistently and the tactician will keep the queue aligned with each roadmap stage.' : 'Set your mastery targets so every recommendation maps to a real roadmap stage.'}`;

    res.json({ message, tips, nextSteps: nextSteps.slice(0, 4) });
  } catch (e) {
    next(e);
  }
});

/** GET /api/learning/insights/:userId */
router.get('/insights/:userId', async (req, res, next) => {
  try {
    if (!assertSelf(req, res, req.params.userId)) return;
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const byTech = {};
    MASTER_TECHNOLOGIES.forEach((tech) => {
      const tm = user.techMastery?.[tech];
      if (tm && tm.xp > 0) {
        byTech[tech] = { xp: tm.xp, level: tm.level };
      }
    });

    const insights = [];

    Object.entries(byTech).forEach(([tech, v]) => {
      if (v.xp > 400) {
        insights.push(`You are gaining real depth on ${tech} — alternate with adjacent stacks to stay well-rounded.`);
      }
    });

    if (user.streak >= 4) insights.push('Short daily missions improve your streak consistency — keep sub-30m wins in rotation.');

    if (!insights.length) insights.push('Complete missions on your tracks to unlock deeper personalized insights.');

    res.json({ byTech, insights: insights.slice(0, 6), adaptive: user.learningAdaptive || {} });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
