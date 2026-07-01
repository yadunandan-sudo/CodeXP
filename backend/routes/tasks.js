const express = require('express');
const router = express.Router();
const { SEED_TASKS } = require('../config/tasks');

router.get('/', async (req, res, next) => {
  try {
    res.json({ tasks: SEED_TASKS });
  } catch (err) { next(err); }
});

router.get('/daily', async (req, res, next) => {
  try {
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const task = SEED_TASKS[dayOfYear % SEED_TASKS.length];
    const bonusXp = Math.round(task.xpReward * 1.5);
    const dateStr = now.toISOString().slice(0, 10);
    res.json({ task: { ...task, xpReward: bonusXp, isDaily: true }, date: dateStr });
  } catch (err) { next(err); }
});

module.exports = router;
