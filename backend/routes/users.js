const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ACHIEVEMENTS } = require('../config/achievements');
const { SEED_TASKS } = require('../config/tasks');
const { ENTRY_STAGE, MASTER_TECHNOLOGIES } = require('../config/roadmaps');
const lp = require('../lib/learningProgress');

const MASTER_TRACK_SET = new Set(MASTER_TECHNOLOGIES);

function checkAchievements(user) {
  const existingIds = new Set(user.achievements.map((a) => a.id));
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (!existingIds.has(ach.id) && ach.check(user)) {
      user.achievements.push({ id: ach.id, title: ach.title, icon: ach.icon, description: ach.description });
      newlyUnlocked.push({ id: ach.id, title: ach.title, icon: ach.icon, description: ach.description });
    }
  }
  return newlyUnlocked;
}

router.post('/', async (req, res, next) => {
  try {
    const user = new User();
    await user.save();
    res.status(201).json(user);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { next(err); }
});

const ALLOWED_LOADOUT_KEYS = ['hair', 'hoodie', 'glasses', 'mask', 'headphones', 'keyboard', 'pet', 'badge', 'aura'];
const ALLOWED_TECH = new Set([
  'React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'GraphQL', 'Docker', 'Kubernetes', 'AWS',
  'Firebase', 'Python', 'FastAPI', 'Machine Learning', 'Generative AI', 'LangChain', 'TensorFlow', 'TypeScript',
  'Cybersecurity', 'DSA', 'System Design',
]);

router.put('/:id/learning-tracks', async (req, res, next) => {
  try {
    const { tracks } = req.body;
    if (!Array.isArray(tracks)) return res.status(400).json({ message: 'tracks must be an array' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const cleaned = tracks
      .slice(0, 8)
      .map((t) => {
        const entryLevel = ['beginner', 'intermediate', 'advanced'].includes(t.entryLevel) ? t.entryLevel : 'beginner';
        return {
          tech: String(t.tech || '').trim(),
          entryLevel,
          active: t.active !== false,
          stageIndex: ENTRY_STAGE[entryLevel] ?? 0,
        };
      })
      .filter((t) => MASTER_TRACK_SET.has(t.tech));

    user.learningTracks = cleaned;
    if (!user.learningProfile) user.learningProfile = {};
    const fromTracks = cleaned.filter((t) => t.active).map((t) => t.tech);
    user.learningProfile.preferredTechs = [...new Set([...(user.learningProfile.preferredTechs || []), ...fromTracks])].slice(0, 12);

    await user.save();
    res.json(user.toSafeObject());
  } catch (err) {
    next(err);
  }
});

router.put('/:id/profile', async (req, res, next) => {
  try {
    const { name, gender, avatarLoadout, learningProfile } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (name !== undefined) user.name = name;
    if (gender !== undefined) user.gender = gender;
    if (avatarLoadout && typeof avatarLoadout === 'object') {
      if (!user.avatarLoadout) user.avatarLoadout = {};
      ALLOWED_LOADOUT_KEYS.forEach((key) => {
        if (avatarLoadout[key] !== undefined) user.avatarLoadout[key] = String(avatarLoadout[key]).slice(0, 48);
      });
    }
    if (learningProfile && typeof learningProfile === 'object') {
      if (!user.learningProfile) user.learningProfile = {};
      if (Array.isArray(learningProfile.preferredTechs)) {
        user.learningProfile.preferredTechs = learningProfile.preferredTechs
          .map((t) => String(t).trim())
          .filter((t) => ALLOWED_TECH.has(t))
          .slice(0, 12);
      }
      if (Array.isArray(learningProfile.learningGoals)) {
        user.learningProfile.learningGoals = learningProfile.learningGoals
          .map((g) => String(g).trim().slice(0, 80))
          .filter(Boolean)
          .slice(0, 8);
      }
    }
    await user.save();
    res.json(user.toSafeObject());
  } catch (err) { next(err); }
});

router.post('/:id/skip-mission', async (req, res, next) => {
  try {
    const { taskId } = req.body;
    if (!taskId || typeof taskId !== 'string') {
      return res.status(400).json({ message: 'taskId is required' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.skippedMissions = user.skippedMissions || [];
    user.skippedMissions.push({ taskId: taskId.slice(0, 64), skippedAt: new Date() });
    if (user.skippedMissions.length > 80) {
      user.skippedMissions = user.skippedMissions.slice(-80);
    }
    const task = SEED_TASKS.find((t) => t._id === taskId);
    lp.onSkipMissionAdaptive(user, task);
    user.markModified('learningAdaptive');
    await user.save();
    res.json({ ok: true, user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/complete-task', async (req, res, next) => {
  try {
    const { taskId, title, category, xpEarned, isDaily } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const alreadyDone = user.completedTasks.some((t) => t.taskId === taskId);
    if (alreadyDone) return res.status(409).json({ message: 'Task already completed' });

    const prevLevel = user.level;

    user.completedTasks.push({ taskId, title, category, xpEarned, isDaily: !!isDaily });
    user.xp += xpEarned;
    user.recalcTier();
    user.updateStreak();

    const meta = SEED_TASKS.find((t) => t._id === taskId);
    if (meta) {
      lp.addMissionTechXp(user, taskId, xpEarned);
      lp.onMissionCompleteAdaptive(user, meta);
      lp.advanceTrackAfterMission(user, meta);
      user.markModified('techMastery');
      user.markModified('learningAdaptive');
      user.markModified('learningTracks');
    }

    if (isDaily) {
      user.dailyChallengeCompleted = true;
      user.dailyChallengeDate = new Date().toISOString().slice(0, 10);
    }

    const newAchievements = checkAchievements(user);
    await user.save();

    const leveledUp = user.level > prevLevel;
    res.json({ user: user.toSafeObject(), newAchievements, leveledUp, newLevel: user.level });
  } catch (err) { next(err); }
});

router.get('/:id/history', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('completedTasks xp avatarTier level name');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const sorted = [...user.completedTasks].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    res.json({ history: sorted, xp: user.xp, avatarTier: user.avatarTier, level: user.level });
  } catch (err) { next(err); }
});

module.exports = router;
