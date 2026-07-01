const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { SEED_TASKS } = require('../config/tasks');
const { inferMissionStage } = require('../config/roadmaps');
const { getTrackStageIndex, normalizeTechTags } = require('../lib/learningProgress');

const DIFFICULTY_ORDER = { easy: 1, medium: 2, hard: 3 };

const TRENDING_POOL = [
  'Generative AI',
  'LangChain',
  'Kubernetes',
  'Next.js',
  'TypeScript',
  'Machine Learning',
  'Cybersecurity',
  'AWS',
  'React',
  'FastAPI',
];

const ARCHETYPE_LABELS = {
  learning: 'Learning mission',
  challenge: 'Challenge mission',
  interview_prep: 'Interview prep',
  debugging: 'Debugging challenge',
  recovery: 'Recovery mission',
  streak_saver: 'Streak saver',
  mini_project: 'AI-style mini project',
};

const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi);

function weekIndex() {
  const t = new Date();
  const start = new Date(t.getFullYear(), 0, 1);
  return Math.floor((t - start) / 604800000);
}

function trendingTechs() {
  const w = weekIndex();
  const out = [];
  for (let i = 0; i < 4; i += 1) out.push(TRENDING_POOL[(w + i) % TRENDING_POOL.length]);
  return [...new Set(out)];
}

function getDifficultyTargetFromXp(xp, bias = 0) {
  const base = xp < 400 ? 'easy' : xp < 2500 ? 'medium' : 'hard';
  const order = ['easy', 'medium', 'hard'];
  const idx = clamp(order.indexOf(base) + (Number(bias) || 0), 0, 2);
  return order[idx];
}

function scoreTechMatch(task, preferredTechs, trending, completedTechCounts) {
  const tags = normalizeTechTags(task);
  let s = 0;
  const hits = [];
  preferredTechs.forEach((tech) => {
    if (tags.some((t) => t.toLowerCase() === tech.toLowerCase())) {
      s += 7;
      hits.push(tech);
    }
  });
  trending.forEach((tech) => {
    if (tags.some((t) => t.toLowerCase() === tech.toLowerCase())) {
      s += 4;
      if (!hits.includes(tech)) hits.push(tech);
    }
  });
  tags.forEach((tech) => {
    const c = completedTechCounts.get(tech) || 0;
    if (c > 0 && c <= 2) {
      s += 3;
    }
  });
  return { value: clamp(s, 0, 25), hits };
}

function scoreDifficultyMatch(task, targetDiff) {
  const gap = Math.abs(DIFFICULTY_ORDER[task.difficulty] - DIFFICULTY_ORDER[targetDiff]);
  const value = gap === 0 ? 25 : gap === 1 ? 14 : 4;
  return { value, gap };
}

function scoreEnergyCompatibility(task, energy, timeAvailable) {
  const diff = DIFFICULTY_ORDER[task.difficulty];
  let v = 12;
  if (energy === 'low') {
    v += task.difficulty === 'easy' ? 10 : task.difficulty === 'medium' ? 4 : -6;
    v += task.timeMin <= 30 ? 3 : 0;
  } else if (energy === 'high') {
    v += task.difficulty === 'hard' ? 8 : task.difficulty === 'medium' ? 5 : 2;
  } else {
    v += diff === 2 ? 6 : 4;
  }
  if (task.timeMin <= timeAvailable) v += 3;
  else v -= 8;
  return { value: clamp(v, 0, 25) };
}

function scoreCompletionHistory(task, completedByCategory, weakCategories) {
  const cat = task.category || 'General';
  const done = completedByCategory[cat] || 0;
  const isWeak = weakCategories.has(cat);
  let v = 8;
  if (isWeak) v += 12;
  else if (done === 0) v += 5;
  else v += clamp(7 - done, 0, 6);
  return { value: clamp(v, 0, 25), isWeak };
}

function scoreXpPriority(task, timeAvailable) {
  const perMin = task.xpReward / Math.max(task.timeMin, 5);
  const timeBonus = task.timeMin <= timeAvailable ? 2 : -3;
  const v = clamp(Math.round(perMin * 2.2) + timeBonus, 0, 25);
  return { value: v };
}

function scorePersonalization(task, user, preferredTechs) {
  let v = 4;
  const tags = normalizeTechTags(task);
  const st = inferMissionStage(task);
  preferredTechs.forEach((tech) => {
    if (!tags.includes(tech)) return;
    const focus = getTrackStageIndex(user, tech);
    v += Math.max(0, 14 - Math.abs(st - focus) * 3);
    const weak = user.techMastery?.[tech]?.weakTopics || [];
    const blob = `${task.title} ${task.description}`.toLowerCase();
    weak.forEach((topic) => {
      if (blob.includes(String(topic).toLowerCase())) v += 7;
    });
  });
  if (user.learningAdaptive?.prefersShort && task.timeMin <= 30) v += 6;
  return { value: clamp(v, 0, 25) };
}

function scoreSkippedPenalty(task, skippedIds) {
  if (!skippedIds.has(task._id)) return 0;
  return -18;
}

function archetypeBoost(task, { energy, streak, mood, timeAvailable }) {
  const a = task.archetype || 'learning';
  let b = 0;
  if (energy === 'low' && (a === 'recovery' || a === 'streak_saver')) b += 8;
  if (streak >= 3 && timeAvailable < 35 && a === 'streak_saver') b += 7;
  if (mood === 'low' && (a === 'recovery' || task.difficulty === 'easy')) b += 5;
  if (mood === 'great' && a === 'challenge') b += 6;
  if (a === 'mini_project' && timeAvailable >= 60 && energy === 'high') b += 5;
  return b;
}

function buildWeakCategories(completedByCategory) {
  const entries = Object.entries(completedByCategory);
  if (entries.length === 0) return new Set(['Frontend', 'Backend']);
  const min = Math.min(...entries.map(([, v]) => v));
  return new Set(entries.filter(([, v]) => v === min).map(([k]) => k));
}

function buildCompletedTechCounts(user) {
  const map = new Map();
  const byTask = Object.fromEntries(SEED_TASKS.map((t) => [t._id, t]));
  user.completedTasks.forEach((c) => {
    const meta = byTask[c.taskId];
    if (!meta) return;
    normalizeTechTags(meta).forEach((tech) => {
      map.set(tech, (map.get(tech) || 0) + 1);
    });
  });
  return map;
}

function buildBehavioralInsights(user, completedByCategory, completedByDifficulty, recentTitles) {
  const insights = [];
  const total = user.completedTasks.length;
  if (total === 0) {
    insights.push('Complete a few missions so the tactician can learn your pace, energy patterns, and tech affinities.');
    return insights;
  }

  const diffEntries = Object.entries(completedByDifficulty).filter(([, v]) => v > 0);
  if (diffEntries.length) {
    const top = diffEntries.sort((a, b) => b[1] - a[1])[0];
    if (top[0] === 'medium') insights.push('You perform best with medium-difficulty missions — balanced risk and steady XP.');
    else if (top[0] === 'easy') insights.push('You clear recon-tier missions quickly — great for streak maintenance.');
    else insights.push('You gravitate toward elite missions — the tactician will keep high-value challenges in rotation.');
  }

  const cats = Object.entries(completedByCategory).sort((a, b) => b[1] - a[1]);
  if (cats.length >= 2) {
    const [best, worst] = [cats[0], cats[cats.length - 1]];
    if (best[1] > worst[1] * 1.4) {
      insights.push(`${best[0]} missions dominate your log — mixing in more ${worst[0]} builds a stronger full-stack profile.`);
    }
  }

  if (user.longestStreak >= 7) {
    insights.push('Long streak history detected — short evening tasks tend to improve your streak consistency.');
  } else if (user.streak >= 3) {
    insights.push('Your streak is heating up — recovery missions appear when energy drops to protect momentum.');
  }

  const recent = user.completedTasks
    .slice(-8)
    .map((t) => t.completedAt && new Date(t.completedAt).getHours())
    .filter((h) => Number.isFinite(h));
  if (recent.length >= 4) {
    const eve = recent.filter((h) => h >= 17 || h <= 4).length;
    if (eve / recent.length >= 0.5) {
      insights.push('Many recent completions land in evening hours — shorter missions fit that window well.');
    }
  }

  if (recentTitles.some((t) => /react|next/i.test(t))) {
    insights.push('Recent completions include frontend stack work — adjacent API and TypeScript missions score higher.');
  }

  if (insights.length < 3) {
    insights.push('Backend and DevOps missions often have a lower skip rate in similar cohorts — worth a look when you want reliable wins.');
  }

  if ((user.learningTracks || []).filter((t) => t.active !== false).length >= 2) {
    insights.push('Multi-track mode: you learn faster when you alternate deep missions with shorter wins per stack.');
  }

  return insights.slice(0, 6);
}

function buildAiReason(task, parts, { displayName, streak, energy, timeAvailable, preferredTechs, user }) {
  const tags = normalizeTechTags(task);
  let roadmapLine = '';
  preferredTechs.forEach((tech) => {
    if (!tags.includes(tech)) return;
    const w = user?.techMastery?.[tech]?.weakTopics || [];
    if (w.length) {
      roadmapLine = `You recently struggled with ${tech} (${w.slice(0, 2).join(', ')}), so this practice-aligned mission is elevated. `;
    }
  });

  const techLine = parts.tech.hits.length
    ? `Tech match: aligns with ${parts.tech.hits.slice(0, 3).join(', ')}.`
    : preferredTechs.length
      ? 'Explores adjacent tech to broaden your declared interests.'
      : 'Fills a gap in your recent completion mix.';

  const energyLine =
    energy === 'low'
      ? 'You usually prefer shorter missions during low-energy sessions — this one respects that footprint.'
      : energy === 'high'
        ? 'High energy window — room for a deeper session without fighting the clock.'
        : 'Balanced energy fit: not a sprint, not a nap.';

  const streakLine =
    streak >= 5
      ? `Streak at ${streak} — prioritizing sustainable wins to keep the chain alive.`
      : streak >= 1
        ? `Building streak ${streak} — pacing recommendations to avoid burnout.`
        : 'Fresh streak — good moment to lock in a clean completion.';

  const hist =
    parts.history.isWeak
      ? `Your ${task.category} track is comparatively light — this mission strengthens that axis.`
      : 'Matches your demonstrated success profile across recent completions.';

  return `${displayName}, ${roadmapLine}${hist} ${techLine} ${energyLine} ${streakLine} Fits about ${task.timeMin} minutes vs your ${timeAvailable} minute window.`;
}

function getGameMasterMessage(user, mood, energy, topPick) {
  const { xp, level, avatarTier, name, completedTasks } = user;
  const displayName = name || 'Coder';
  const count = completedTasks.length;

  if (count === 0) {
    return `Welcome, ${displayName}! Every legend starts at zero. Calibrate energy and time — the tactician will rank every contract with transparent scores. 🔥`;
  }
  if (mood === 'low' || energy === 'low') {
    return `${displayName}, recovery mode engaged. I'm weighting energy compatibility and streak protection — you still earn meaningful XP. 💪`;
  }
  if (avatarTier === 'legendary') {
    return `${displayName}, legendary tier online. The deck favors elite challenges and systems-scale missions worthy of your XP. ✨`;
  }
  if (avatarTier === 'diamond') {
    return `Diamond-grade focus, ${displayName}. Expect sharper difficulty matching and interview-weighted picks. 💎`;
  }
  if (avatarTier === 'gold') {
    return `${displayName}, gold clearance. High-value missions and trending stacks are prioritized in your queue. 🥇`;
  }
  if (avatarTier === 'silver') {
    return `Silver tactician link established, ${displayName}. Weak-skill coverage + XP efficiency drive the ranking. ⚡`;
  }
  if (energy === 'high' && mood === 'great') {
    return `${displayName}, you're hot — challenge missions and mini-projects surface first. Level ${level}, push the bar. 🚀`;
  }
  if (topPick?.category) {
    return `${displayName}, leading pick: ${topPick.title} (${topPick.category}). Reasoning adapts to your history, skips, and goals. 🎯`;
  }
  return `${displayName}, ${count} mission${count > 1 ? 's' : ''} logged, ${xp.toLocaleString()} XP. The tactician tuned weights for tech, difficulty, energy, history, and XP priority. 🤖`;
}

router.post('/:id', async (req, res, next) => {
  try {
    const {
      mood = 'good',
      energy = 'medium',
      timeAvailable = 60,
      preferredTechs: bodyTechs,
      learningGoals: bodyGoals,
    } = req.body;

    const time = Number(timeAvailable);
    const safeTime = Number.isFinite(time) ? clamp(time, 10, 240) : 60;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const completedIds = new Set(user.completedTasks.map((t) => t.taskId));
    const skippedIds = new Set((user.skippedMissions || []).map((s) => s.taskId));

    const trackTechs = (user.learningTracks || []).filter((t) => t.active !== false).map((t) => t.tech);
    const preferredTechs = [
      ...trackTechs,
      ...(user.learningProfile?.preferredTechs || []),
      ...(Array.isArray(bodyTechs) ? bodyTechs : []),
    ]
      .map((t) => String(t).trim())
      .filter(Boolean);
    const uniquePreferred = [...new Set(preferredTechs)].slice(0, 12);

    const learningGoals = [
      ...(user.learningProfile?.learningGoals || []),
      ...(Array.isArray(bodyGoals) ? bodyGoals : []),
    ]
      .map((g) => String(g).trim())
      .filter(Boolean)
      .slice(0, 8);

    const incomplete = SEED_TASKS.filter((t) => !completedIds.has(t._id));
    if (incomplete.length === 0) {
      return res.json({
        recommendations: [],
        behavioralInsights: ['Catalog cleared — every mission defeated. Await future intel drops.'],
        gameMasterMessage: `You've completed every task! You are a true XPCode legend. 🏆`,
        stats: { mood, energy, timeAvailable: safeTime, xp: user.xp, level: user.level, avatarTier: user.avatarTier },
      });
    }

    const completedByCategory = {};
    user.completedTasks.forEach((t) => {
      completedByCategory[t.category] = (completedByCategory[t.category] || 0) + 1;
    });
    const completedByDifficulty = { easy: 0, medium: 0, hard: 0 };
    user.completedTasks.forEach((t) => {
      const meta = SEED_TASKS.find((x) => x._id === t.taskId);
      if (meta && completedByDifficulty[meta.difficulty] !== undefined) {
        completedByDifficulty[meta.difficulty] += 1;
      }
    });

    const weakCategories = buildWeakCategories(completedByCategory);
    const trending = trendingTechs();
    const completedTechCounts = buildCompletedTechCounts(user);
    const adaptiveBias = user.learningAdaptive?.bias || 0;
    const targetDiff = getDifficultyTargetFromXp(user.xp, adaptiveBias);

    const goalBoost = (task) => {
      if (!learningGoals.length) return 0;
      const blob = `${task.title} ${task.description}`.toLowerCase();
      let g = 0;
      learningGoals.forEach((goal) => {
        const words = goal.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
        words.forEach((w) => {
          if (blob.includes(w)) g += 2;
        });
      });
      return clamp(g, 0, 10);
    };

    const scored = incomplete.map((task) => {
      const tech = scoreTechMatch(task, uniquePreferred, trending, completedTechCounts);
      const difficultyMatch = scoreDifficultyMatch(task, targetDiff);
      const energyCompatibility = scoreEnergyCompatibility(task, energy, safeTime);
      const completionHistory = scoreCompletionHistory(task, completedByCategory, weakCategories);
      const xpPriority = scoreXpPriority(task, safeTime);
      const personalization = scorePersonalization(task, user, uniquePreferred);
      const skipAdj = scoreSkippedPenalty(task, skippedIds);
      const arch = archetypeBoost(task, { energy, streak: user.streak, mood, timeAvailable: safeTime });
      const goals = goalBoost(task);

      const raw =
        tech.value +
        difficultyMatch.value +
        energyCompatibility.value +
        completionHistory.value +
        xpPriority.value +
        personalization.value +
        skipAdj +
        arch +
        goals;

      const breakdown = {
        techMatch: tech.value,
        difficultyMatch: difficultyMatch.value,
        energyCompatibility: energyCompatibility.value,
        completionHistory: completionHistory.value,
        xpPriority: xpPriority.value,
        personalization: personalization.value,
      };

      return {
        ...task,
        techTags: normalizeTechTags(task),
        archetypeLabel: ARCHETYPE_LABELS[task.archetype] || ARCHETYPE_LABELS.learning,
        scoreBreakdown: breakdown,
        _parts: { tech, history: completionHistory, personalization },
        _raw: raw,
        _goals: goals,
        _arch: arch,
        _skip: skipAdj,
      };
    });

    const maxRaw = Math.max(...scored.map((s) => s._raw), 1);
    const withPercent = scored.map((s) => {
      const ratio = clamp(s._raw / maxRaw, 0, 1);
      const matchPercent = clamp(Math.round(58 + ratio * 41 + (s._goals || 0) * 0.25), 52, 99);
      return { ...s, matchPercent };
    });

    withPercent.sort((a, b) => b.matchPercent - a.matchPercent || b.xpReward - a.xpReward);

    const top = withPercent.slice(0, 5).map((s) => {
      const displayName = user.name || 'Coder';
      const aiReason = buildAiReason(s, s._parts, {
        displayName,
        streak: user.streak,
        energy,
        timeAvailable: safeTime,
        preferredTechs: uniquePreferred,
        user,
      });
      const reasons = [
        `${s.matchPercent}% match`,
        s._parts.history.isWeak ? `Weak-skill boost: ${s.category}` : 'History-aligned',
        s.timeMin <= safeTime ? 'Fits time window' : 'Stretch vs time window',
      ];
      if (s._parts.tech.hits.length) reasons.push(`Tech: ${s._parts.tech.hits.slice(0, 2).join(', ')}`);
      const clean = { ...s };
      delete clean._parts;
      delete clean._raw;
      delete clean._goals;
      delete clean._arch;
      delete clean._skip;
      delete clean.score;
      return {
        ...clean,
        reasons,
        aiReason,
      };
    });

    const recentTitles = user.completedTasks.slice(-6).map((t) => t.title);
    const behavioralInsights = buildBehavioralInsights(
      user,
      completedByCategory,
      completedByDifficulty,
      recentTitles,
    );

    res.json({
      recommendations: top,
      behavioralInsights,
      trendingTechs: trending,
      gameMasterMessage: getGameMasterMessage(user, mood, energy, top[0]),
      stats: {
        mood,
        energy,
        timeAvailable: safeTime,
        xp: user.xp,
        level: user.level,
        avatarTier: user.avatarTier,
        targetDifficulty: targetDiff,
        adaptiveBias,
        preferredTechs: uniquePreferred,
        learningGoals,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
