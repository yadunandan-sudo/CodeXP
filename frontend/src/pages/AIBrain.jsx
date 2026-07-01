import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

const MOODS = [
  { val: 'low', label: '😴 Low' },
  { val: 'good', label: '🙂 Good' },
  { val: 'great', label: '🔥 Great' },
];
const ENERGIES = [
  { val: 'low', label: '🪫 Low' },
  { val: 'medium', label: '🔋 Medium' },
  { val: 'high', label: '⚡ High' },
];
const TIMES = [
  { val: '20', label: '20 min' },
  { val: '40', label: '40 min' },
  { val: '60', label: '1 hour' },
  { val: '120', label: '2+ hrs' },
];

const SCORE_LABELS = {
  techMatch: 'Tech match',
  difficultyMatch: 'Difficulty match',
  energyCompatibility: 'Energy fit',
  completionHistory: 'Completion history',
  xpPriority: 'XP priority',
  personalization: 'Roadmap & weak-topic fit',
};

export default function AIBrain() {
  const { state, dispatch, showToast } = useApp();
  const { user, recInputs } = state;
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [insights, setInsights] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recStats, setRecStats] = useState(null);
  const [gmMsg, setGmMsg] = useState('');
  const [typing, setTyping] = useState(false);
  const typeTimerRef = useRef(null);

  function setChip(type, val) {
    dispatch({ type: 'SET_REC_INPUTS', payload: { [type]: val } });
  }

  function typewriter(text) {
    setGmMsg('');
    setTyping(true);
    let i = 0;
    const speed = Math.max(18, Math.min(40, 3000 / Math.max(text.length, 1)));
    clearInterval(typeTimerRef.current);
    typeTimerRef.current = setInterval(() => {
      if (i < text.length) {
        setGmMsg((prev) => prev + text[i++]);
      } else {
        clearInterval(typeTimerRef.current);
        setTyping(false);
      }
    }, speed);
  }

  async function fetchRecs() {
    setLoading(true);
    try {
      const data = await api('POST', `/api/recommendations/${user._id}`, {
        mood: recInputs.mood,
        energy: recInputs.energy,
        timeAvailable: parseInt(recInputs.time, 10),
      });
      setResults(data.recommendations);
      setInsights(data.behavioralInsights || []);
      setTrending(data.trendingTechs || []);
      setRecStats(data.stats || null);
      setTimeout(() => typewriter(data.gameMasterMessage || ''), 100);
    } catch {
      showToast('Failed to get intel. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function skipMission(taskId) {
    try {
      const res = await api('POST', `/api/users/${user._id}/skip-mission`, { taskId });
      dispatch({ type: 'SET_USER', payload: res.user });
      setResults((prev) => (prev ? prev.filter((t) => t._id !== taskId) : prev));
      showToast('Skipped — future rankings will penalize repeats of this contract.', 'info');
    } catch {
      showToast('Could not record skip.', 'error');
    }
  }

  function enterMission(task) {
    dispatch({ type: 'SET_DETAIL_TASK', payload: task._id });
    showToast('Mission loaded. Start the timer before completing it.', 'info');
  }

  const completedIds = new Set(user?.completedTasks?.map((t) => t.taskId) || []);

  useEffect(
    () => () => {
      clearInterval(typeTimerRef.current);
    },
    [],
  );

  return (
    <section className="page active">
      <div className="page-header">
        <div className="page-title-row">
          <h1>AI Tactician</h1>
          <div className="page-title-badge">INTEL</div>
        </div>
        <p className="page-subtitle">Adaptive scoring, behavioral intel, and personalized reasoning</p>
      </div>

      <div className="rec-controls glass-card">
        <h2 className="card-title">🤖 Tactical Briefing</h2>
        <p style={{ color: 'var(--text2)', fontSize: '13px', marginBottom: '18px' }}>
          Calibrate energy and time. Mission DNA from your profile (preferred techs and goals) is merged server-side.
        </p>
        <div className="rec-inputs">
          <div className="rec-input-group">
            <label className="rec-label">😄 Mood</label>
            <div className="chip-group">
              {MOODS.map((m) => (
                <button
                  key={m.val}
                  type="button"
                  className={`chip${recInputs.mood === m.val ? ' active' : ''}`}
                  onClick={() => setChip('mood', m.val)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rec-input-group">
            <label className="rec-label">⚡ Energy</label>
            <div className="chip-group">
              {ENERGIES.map((e) => (
                <button
                  key={e.val}
                  type="button"
                  className={`chip${recInputs.energy === e.val ? ' active' : ''}`}
                  onClick={() => setChip('energy', e.val)}
                >
                  {e.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rec-input-group">
            <label className="rec-label">⏱ Time Available</label>
            <div className="chip-group">
              {TIMES.map((t) => (
                <button
                  key={t.val}
                  type="button"
                  className={`chip${recInputs.time === t.val ? ' active' : ''}`}
                  onClick={() => setChip('time', t.val)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button type="button" className="btn-primary rec-btn ripple" onClick={fetchRecs} disabled={loading}>
          {loading ? '🤖 Analyzing intel…' : '⚡ Deploy AI Tactician'}
        </button>
      </div>

      {results && (
        <div>
          <div className="gm-panel glass-card">
            <div className="gm-header">
              <div className="gm-avatar-wrap">
                <span className="gm-avatar-emoji">🤖</span>
                <div className="gm-avatar-pulse"></div>
              </div>
              <div className="gm-header-info">
                <span className="gm-name">GAME MASTER</span>
                <span className="gm-status">● ONLINE</span>
              </div>
            </div>
            <div className="gm-bubble">
              {typing && (
                <div className="gm-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              )}
              <p className="gm-text">{gmMsg}</p>
            </div>
          </div>

          {recStats && (
            <div className="glass-card rec-stats-bar">
              <span>
                Target difficulty: <strong>{recStats.targetDifficulty || '—'}</strong>
              </span>
              {recStats.preferredTechs?.length ? (
                <span>
                  Profile techs: <strong>{recStats.preferredTechs.join(', ')}</strong>
                </span>
              ) : null}
              {trending.length ? (
                <span>
                  Trending: <strong>{trending.join(', ')}</strong>
                </span>
              ) : null}
            </div>
          )}

          {insights.length > 0 && (
            <div className="glass-card insights-panel">
              <h3 className="card-subtitle">Behavioral insights</h3>
              <ul className="insights-list">
                {insights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="missions-section">
            <div className="missions-label">RANKED MISSION QUEUE</div>
            <div className="rec-cards">
              {results.length === 0 ? (
                <div className="glass-card">
                  <div className="empty-state">All missions completed — you are a legend! 🏆</div>
                </div>
              ) : (
                results.map((t, i) => {
                  const done = completedIds.has(t._id) || t._done;
                  const isMain = i === 0;
                  const breakdown = t.scoreBreakdown || {};
                  return (
                    <div
                      key={t._id}
                      className={`rec-card${isMain ? ' main-mission' : ''}`}
                      style={{ animationDelay: `${i * 0.06}s` }}
                    >
                      <div className="rec-card-top">
                        <div className={`mission-tag${isMain ? ' tag-main' : ' tag-side'}`}>
                          {isMain ? '🎯 TOP PICK' : `⚡ RANK #${i + 1}`}
                        </div>
                        <div className="rec-match-pill">{t.matchPercent ?? '—'}% match</div>
                      </div>
                      <div className="rec-category-pill">{t.archetypeLabel || 'Mission'}</div>
                      <div className="task-card-header">
                        <span className="task-title" style={{ fontSize: isMain ? '16px' : '14px' }}>
                          {t.title}
                        </span>
                        <span className={`difficulty-badge diff-${t.difficulty}`}>{t.difficulty}</span>
                      </div>
                      <p className="task-desc">{t.description}</p>
                      {t.aiReason ? <p className="rec-ai-reason">{t.aiReason}</p> : null}
                      <div className="rec-score-grid">
                        {Object.entries(SCORE_LABELS).map(([key, label]) => (
                          <div key={key} className="rec-score-row">
                            <span>{label}</span>
                            <span className="rec-score-val">{breakdown[key] ?? '—'}</span>
                          </div>
                        ))}
                      </div>
                      <div className="rec-reasons">
                        {(t.reasons || []).map((r) => (
                          <span key={r} className="rec-reason-tag">
                            {r}
                          </span>
                        ))}
                        <span className="rec-reason-tag">⏱ ~{t.timeMin} min</span>
                      </div>
                      <div className="task-card-footer">
                        <span className="task-category">{t.category}</span>
                        <span className="task-xp" style={{ fontSize: isMain ? '20px' : '16px' }}>
                          +{t.xpReward} XP
                        </span>
                      </div>
                      <div className="task-btn-row rec-actions">
                        <button
                          type="button"
                          className={`complete-btn ripple${done ? ' done' : ''}`}
                          onClick={() => enterMission(t)}
                          disabled={done}
                        >
                          {done ? 'Done' : isMain ? 'Enter Top Mission' : 'Enter Mission'}
                        </button>
                        {!done ? (
                          <button type="button" className="btn-skip-mission" onClick={() => skipMission(t._id)}>
                            Pass
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
