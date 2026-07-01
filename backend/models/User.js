const mongoose = require('mongoose');

const completedTaskSchema = new mongoose.Schema({
  taskId: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, default: 'General' },
  xpEarned: { type: Number, default: 0 },
  isDaily: { type: Boolean, default: false },
  completedAt: { type: Date, default: Date.now },
});

const achievementSchema = new mongoose.Schema({
  id: String,
  title: String,
  icon: String,
  description: String,
  unlockedAt: { type: Date, default: Date.now },
});

const avatarLoadoutSchema = new mongoose.Schema(
  {
    hair: { type: String, default: 'default' },
    hoodie: { type: String, default: 'none' },
    glasses: { type: String, default: 'none' },
    mask: { type: String, default: 'none' },
    headphones: { type: String, default: 'none' },
    keyboard: { type: String, default: 'none' },
    pet: { type: String, default: 'none' },
    badge: { type: String, default: 'none' },
    aura: { type: String, default: 'none' },
  },
  { _id: false },
);

const learningProfileSchema = new mongoose.Schema(
  {
    preferredTechs: { type: [String], default: [] },
    learningGoals: { type: [String], default: [] },
  },
  { _id: false },
);

const learningTrackSchema = new mongoose.Schema(
  {
    tech: { type: String, required: true },
    entryLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    active: { type: Boolean, default: true },
    stageIndex: { type: Number, default: 0 },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  password: { type: String },
  name: { type: String, default: 'Coder' },
  gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not'], default: 'prefer_not' },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  avatarTier: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'diamond', 'legendary'],
    default: 'bronze',
  },
  avatarLoadout: { type: avatarLoadoutSchema, default: () => ({}) },
  learningProfile: { type: learningProfileSchema, default: () => ({}) },
  learningTracks: { type: [learningTrackSchema], default: [] },
  techMastery: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  learningAdaptive: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  skippedMissions: { type: [{ taskId: String, skippedAt: { type: Date, default: Date.now } }], default: [] },
  completedTasks: [completedTaskSchema],
  achievements: [achievementSchema],
  streak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastActiveDate: { type: String, default: null },
  dailyChallengeDate: { type: String, default: null },
  dailyChallengeCompleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

userSchema.methods.recalcTier = function () {
  if (this.xp >= 50000) this.avatarTier = 'legendary';
  else if (this.xp >= 15000) this.avatarTier = 'diamond';
  else if (this.xp >= 5000) this.avatarTier = 'gold';
  else if (this.xp >= 1000) this.avatarTier = 'silver';
  else this.avatarTier = 'bronze';
  this.level = Math.floor(this.xp / 200) + 1;
};

userSchema.methods.updateStreak = function () {
  const today = new Date().toISOString().slice(0, 10);
  if (this.lastActiveDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (this.lastActiveDate === yesterday) {
    this.streak += 1;
  } else {
    this.streak = 1;
  }
  if (this.streak > this.longestStreak) this.longestStreak = this.streak;
  this.lastActiveDate = today;
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
