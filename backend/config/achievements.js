const { SEED_TASKS } = require('./tasks');

const halfCatalog = Math.max(6, Math.floor(SEED_TASKS.length / 2));

const ACHIEVEMENTS = [
  { id: 'first_blood',      title: 'First Blood',       icon: '🩸', description: 'Complete your very first task', check: (u) => u.completedTasks.length >= 1 },
  { id: 'getting_started',  title: 'Getting Started',   icon: '🚀', description: 'Complete 3 tasks',              check: (u) => u.completedTasks.length >= 3 },
  { id: 'on_a_roll',        title: 'On a Roll',         icon: '🎲', description: 'Complete 5 tasks',              check: (u) => u.completedTasks.length >= 5 },
  { id: 'halfway_there',    title: 'Halfway There',     icon: '⚡', description: `Complete ${halfCatalog} tasks`, check: (u) => u.completedTasks.length >= halfCatalog },
  { id: 'completionist',    title: 'Completionist',     icon: '🏆', description: `Complete all ${SEED_TASKS.length} missions`, check: (u) => u.completedTasks.length >= SEED_TASKS.length },
  { id: 'high_roller',      title: 'High Roller',       icon: '💰', description: 'Earn 500+ XP from one task',   check: (u) => u.completedTasks.some((t) => t.xpEarned >= 500) },
  { id: 'backend_master',   title: 'Backend Master',    icon: '⚙️', description: 'Complete 3 Backend tasks',     check: (u) => u.completedTasks.filter((t) => t.category === 'Backend').length >= 3 },
  { id: 'frontend_wizard',  title: 'Frontend Wizard',   icon: '🎨', description: 'Complete 3 Frontend tasks',    check: (u) => u.completedTasks.filter((t) => t.category === 'Frontend').length >= 3 },
  { id: 'devops_guru',      title: 'DevOps Guru',       icon: '🔧', description: 'Complete 2 DevOps tasks',      check: (u) => u.completedTasks.filter((t) => t.category === 'DevOps').length >= 2 },
  { id: 'security_expert',  title: 'Security Expert',   icon: '🔒', description: 'Complete a Security task',     check: (u) => u.completedTasks.filter((t) => t.category === 'Security').length >= 1 },
  { id: 'tester',           title: 'Bug Slayer',        icon: '🐛', description: 'Complete a Testing task',      check: (u) => u.completedTasks.filter((t) => t.category === 'Testing').length >= 1 },
  { id: 'data_whisperer',   title: 'Data Whisperer',    icon: '🗄️', description: 'Complete a Database task',    check: (u) => u.completedTasks.filter((t) => t.category === 'Database').length >= 1 },
  { id: 'ml_operative',     title: 'ML Operative',      icon: '🧠', description: 'Complete 2 ML missions',       check: (u) => u.completedTasks.filter((t) => t.category === 'ML').length >= 2 },
  { id: 'silver_shield',    title: 'Silver Shield',     icon: '🥈', description: 'Reach Silver tier (1,000 XP)', check: (u) => u.xp >= 1000 },
  { id: 'gold_shield',      title: 'Gold Shield',       icon: '🥇', description: 'Reach Gold tier (5,000 XP)',  check: (u) => u.xp >= 5000 },
  { id: 'diamond_shield',   title: 'Diamond Matrix',    icon: '💎', description: 'Reach Diamond tier (15,000 XP)', check: (u) => u.xp >= 15000 },
  { id: 'legendary_shield', title: 'Legendary Core',    icon: '✨', description: 'Reach Legendary tier (50,000 XP)', check: (u) => u.xp >= 50000 },
  { id: 'streak_3',         title: 'Hat Trick',         icon: '🔥', description: '3-day coding streak',          check: (u) => u.streak >= 3 },
  { id: 'streak_7',         title: 'Week Warrior',      icon: '💪', description: '7-day coding streak',          check: (u) => u.streak >= 7 },
  { id: 'daily_hero',       title: 'Daily Hero',        icon: '⭐', description: 'Complete a Daily Challenge',   check: (u) => u.dailyChallengeCompleted === true },
];

module.exports = { ACHIEVEMENTS };
