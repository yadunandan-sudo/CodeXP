import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import {
  TIER_CFG,
  DEFAULT_AVATAR_LOADOUT,
  AVATAR_OPTIONS,
  LEARNING_TECH_CHIPS,
  LEARNING_GOAL_CHIPS,
  LEARNING_TRACK_TECHS,
} from '../utils/constants';
import Avatar from '../components/Avatar';

const GENDERS = [
  { val: 'male', label: 'Male', icon: '♂️' },
  { val: 'female', label: 'Female', icon: '♀️' },
  { val: 'other', label: 'Other', icon: '⚧️' },
  { val: 'prefer_not', label: 'Classified', icon: '🤐' },
];

function normalizeLoadout(raw) {
  return { ...DEFAULT_AVATAR_LOADOUT, ...(raw || {}) };
}

export default function Profile() {
  const { state, dispatch, showToast, logout } = useApp();
  const { user } = state;
  const [name, setName] = useState(user?.name || '');
  const [gender, setGender] = useState(user?.gender || 'prefer_not');
  const [loadout, setLoadout] = useState(() => normalizeLoadout(user?.avatarLoadout));
  const [preferredTechs, setPreferredTechs] = useState(user?.learningProfile?.preferredTechs || []);
  const [learningGoals, setLearningGoals] = useState(user?.learningProfile?.learningGoals || []);
  const [tracks, setTracks] = useState(user?.learningTracks || []);
  const [savingTracks, setSavingTracks] = useState(false);
  const [trackFeedback, setTrackFeedback] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setGender(user.gender || 'prefer_not');
    setLoadout(normalizeLoadout(user.avatarLoadout));
    setPreferredTechs(user.learningProfile?.preferredTechs || []);
    setLearningGoals(user.learningProfile?.learningGoals || []);
    setTracks(user.learningTracks || []);
  }, [user]);

  if (!user) return null;
  const { avatarTier, xp, level } = user;
  const tier = TIER_CFG[avatarTier] || TIER_CFG.bronze;
  const previewUser = { ...user, gender, avatarLoadout: loadout };

  function setAccessory(key, val) {
    setLoadout((prev) => ({ ...prev, [key]: val }));
  }

  function toggleTech(tech) {
    setPreferredTechs((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech].slice(0, 12),
    );
  }

  function toggleGoal(goal) {
    setLearningGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal].slice(0, 8),
    );
  }

  function addLearningTrack() {
    setTracks((prev) => {
      if (prev.length >= 8) return prev;
      return [...prev, { tech: 'React', entryLevel: 'beginner', active: true }];
    });
  }

  function updateTrack(i, patch) {
    setTracks((prev) => prev.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  }

  function removeTrack(i) {
    setTracks((prev) => prev.filter((_, j) => j !== i));
  }

  async function saveLearningTracks() {
    setSavingTracks(true);
    setTrackFeedback(null);
    try {
      const updated = await api('PUT', `/api/users/${user._id}/learning-tracks`, { tracks });
      dispatch({ type: 'SET_USER', payload: updated });
      setTrackFeedback({ ok: true, msg: 'Tracks saved — Learn hub & tactician updated.' });
      showToast('Learning tracks saved', 'success');
    } catch {
      setTrackFeedback({ ok: false, msg: 'Could not save tracks.' });
    } finally {
      setSavingTracks(false);
    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await api('PUT', `/api/users/${user._id}/profile`, {
        name: name.trim() || 'Coder',
        gender,
        avatarLoadout: loadout,
        learningProfile: { preferredTechs, learningGoals },
      });
      dispatch({ type: 'SET_USER', payload: updated });
      setFeedback({ ok: true, msg: '✓ Dossier updated!' });
      showToast('Profile saved!', 'success');
      setTimeout(() => setFeedback(null), 3000);
    } catch {
      setFeedback({ ok: false, msg: 'Save failed. Try again.' });
    } finally {
      setSaving(false);
    }
  }

  const shields = [
    { id: 'bronze', label: 'Bronze', req: 0 },
    { id: 'silver', label: 'Silver', req: 1000 },
    { id: 'gold', label: 'Gold', req: 5000 },
    { id: 'diamond', label: 'Diamond', req: 15000 },
    { id: 'legendary', label: 'Legendary', req: 50000 },
  ];

  const tierLabelClass =
    avatarTier === 'silver'
      ? ' silver'
      : avatarTier === 'gold'
        ? ' gold'
        : avatarTier === 'diamond'
          ? ' diamond'
          : avatarTier === 'legendary'
            ? ' legendary'
            : '';

  return (
    <section className="page active">
      <div className="page-header">
        <div className="page-title-row">
          <h1>Agent Profile</h1>
          <div className="page-title-badge">DOSSIER</div>
        </div>
        <p className="page-subtitle">Customize your operative identity</p>
      </div>

      <div className="profile-layout">
        <div className="glass-card profile-avatar-card">
          <div className="profile-avatar-display">
            <div className={`profile-avatar-ring ${avatarTier}-ring`}>
              <div className="profile-avatar-inner">
                <Avatar user={previewUser} size="lg" />
              </div>
              <div className="profile-avatar-glow"></div>
            </div>
            <div className={`profile-tier-label${tierLabelClass}`}>{tier.label} Shield</div>
            <div className="profile-xp-display">{xp.toLocaleString()} XP · Level {level}</div>
          </div>
          <div className="tier-shields">
            {shields.map((s) => (
              <div
                key={s.id}
                className={`tier-shield-item${s.id === avatarTier ? ' current' : ''}${xp >= s.req ? ' unlocked' : ''}`}
              >
                <span className="shield-icon">🛡️</span>
                <div>
                  <span>{s.label}</span>
                  <br />
                  <span className="shield-req">{s.req === 0 ? '0 XP' : `${s.req.toLocaleString()} XP`}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card profile-form-card">
          <h2 className="card-title">Edit Operative</h2>
          <form onSubmit={saveProfile}>
            <div className="form-group">
              <label className="form-label">Operative Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter callsign"
                maxLength={30}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Identity</label>
              <div className="gender-options">
                {GENDERS.map((g) => (
                  <label key={g.val} className="gender-option">
                    <input
                      type="radio"
                      name="gender"
                      value={g.val}
                      checked={gender === g.val}
                      onChange={() => setGender(g.val)}
                    />
                    <span className="gender-btn">
                      <span>{g.icon}</span>
                      {g.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <h3 className="card-subtitle">Avatar loadout</h3>
            <p className="form-hint">Changes preview instantly; save to persist.</p>
            {Object.entries(AVATAR_OPTIONS).map(([slot, options]) => (
              <div key={slot} className="form-group avatar-slot-row">
                <label className="form-label">{slot.charAt(0).toUpperCase() + slot.slice(1)}</label>
                <div className="chip-group flex-wrap">
                  {options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip${loadout[slot] === opt.id ? ' active' : ''}`}
                      onClick={() => setAccessory(slot, opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <h3 className="card-subtitle">Mission DNA</h3>
            <p className="form-hint">Feeds the AI tactician — tech match, goals, and weak-area boosts.</p>
            <div className="form-group">
              <label className="form-label">Preferred technologies</label>
              <div className="chip-group flex-wrap">
                {LEARNING_TECH_CHIPS.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    className={`chip${preferredTechs.includes(tech) ? ' active' : ''}`}
                    onClick={() => toggleTech(tech)}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Learning goals</label>
              <div className="chip-group flex-wrap">
                {LEARNING_GOAL_CHIPS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    className={`chip${learningGoals.includes(goal) ? ' active' : ''}`}
                    onClick={() => toggleGoal(goal)}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            <h3 className="card-subtitle">Learning tracks</h3>
            <p className="form-hint">
              Choose stacks to master (beginner / intermediate / advanced entry). Multiple tracks run in parallel — XP
              and levels accrue per technology.
            </p>
            {tracks.map((tr, i) => (
              <div key={i} className="learning-track-row">
                <select
                  className="form-input learning-track-select"
                  value={tr.tech}
                  onChange={(e) => updateTrack(i, { tech: e.target.value })}
                >
                  {LEARNING_TRACK_TECHS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  className="form-input learning-track-select"
                  value={tr.entryLevel}
                  onChange={(e) => updateTrack(i, { entryLevel: e.target.value })}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <label className="learning-track-active">
                  <input
                    type="checkbox"
                    checked={tr.active !== false}
                    onChange={(e) => updateTrack(i, { active: e.target.checked })}
                  />
                  Active
                </label>
                <button type="button" className="btn-skip-mission" onClick={() => removeTrack(i)}>
                  Remove
                </button>
              </div>
            ))}
            <div className="learning-track-actions">
              <button type="button" className="btn-primary ripple" onClick={addLearningTrack} disabled={tracks.length >= 8}>
                + Add track
              </button>
              <button type="button" className="btn-primary ripple" onClick={saveLearningTracks} disabled={savingTracks}>
                {savingTracks ? 'Saving…' : 'Save learning tracks'}
              </button>
            </div>
            {trackFeedback && (
              <div
                className="save-feedback"
                style={{ color: trackFeedback.ok ? 'var(--green)' : 'var(--danger)', marginBottom: 12 }}
              >
                {trackFeedback.msg}
              </div>
            )}

            <button type="submit" className="btn-primary ripple" disabled={saving}>
              {saving ? 'Saving…' : 'Save Dossier'}
            </button>
            {feedback && (
              <div
                className="save-feedback"
                style={{ color: feedback.ok ? 'var(--green)' : 'var(--danger)' }}
              >
                {feedback.msg}
              </div>
            )}
          </form>

          <button className="btn-logout" onClick={logout}>
            ⏻ LOGOUT
          </button>
        </div>
      </div>
    </section>
  );
}
