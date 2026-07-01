/** Canonical roadmap stages (0–7) for every mastered technology */
const ROADMAP_STAGES = [
  { id: 'basics', label: 'Basics', short: 'I', order: 0, boss: false },
  { id: 'core', label: 'Core concepts', short: 'II', order: 1, boss: false },
  { id: 'intermediate', label: 'Intermediate projects', short: 'III', order: 2, boss: false },
  { id: 'advanced', label: 'Advanced concepts', short: 'IV', order: 3, boss: false },
  { id: 'realworld', label: 'Real-world challenges', short: 'V', order: 4, boss: false },
  { id: 'optimization', label: 'Optimization', short: 'VI', order: 5, boss: false },
  { id: 'interview', label: 'Interview preparation', short: 'VII', order: 6, boss: true },
  { id: 'expert', label: 'Expert missions', short: 'VIII', order: 7, boss: true },
];

const MASTER_TECHNOLOGIES = [
  'React',
  'Next.js',
  'Node.js',
  'Express',
  'MongoDB',
  'PostgreSQL',
  'Python',
  'FastAPI',
  'Machine Learning',
  'Generative AI',
  'TensorFlow',
  'LangChain',
  'Docker',
  'Kubernetes',
  'AWS',
  'Firebase',
  'Cybersecurity',
  'DSA',
  'System Design',
  'TypeScript',
];

const ENTRY_STAGE = { beginner: 0, intermediate: 2, advanced: 4 };

/** Map a catalog mission to a roadmap stage index (0–7) */
function inferMissionStage(task) {
  const d = task.difficulty || 'medium';
  const a = task.archetype || 'learning';
  if (a === 'recovery' || a === 'streak_saver') return 0;
  if (d === 'easy' && a === 'learning') return 1;
  if (d === 'easy') return 1;
  if (d === 'medium' && a === 'learning') return 2;
  if (d === 'medium' && (a === 'challenge' || a === 'debugging')) return 3;
  if (a === 'mini_project') return 4;
  if (a === 'debugging') return 5;
  if (a === 'interview_prep') return 6;
  if (d === 'hard') return 7;
  return 3;
}

module.exports = {
  ROADMAP_STAGES,
  MASTER_TECHNOLOGIES,
  ENTRY_STAGE,
  inferMissionStage,
};
