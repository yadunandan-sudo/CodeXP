import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import { LEARNING_TRACK_TECHS, ROADMAP_STAGE_META } from '../utils/constants';

const TABS = [
  { id: 'journey', label: 'Journey' },
  { id: 'mentor', label: 'Mentor' },
  { id: 'insights', label: 'Insights' },
];

export default function Learning() {
  const { state, dispatch, showToast } = useApp();
  const { user } = state;
  const [tab, setTab] = useState('journey');
  const [journeyTech, setJourneyTech] = useState('React');
  const [journey, setJourney] = useState(null);
  const [loadingJourney, setLoadingJourney] = useState(false);
  const [mentor, setMentor] = useState(null);
  const [insightPack, setInsightPack] = useState(null);

  useEffect(() => {
    const active = (user?.learningTracks || []).find((t) => t.active !== false);
    if (active?.tech) setJourneyTech(active.tech);
    else if (user?.learningProfile?.preferredTechs?.[0]) setJourneyTech(user.learningProfile.preferredTechs[0]);
  }, [user]);

  const loadJourney = useCallback(async () => {
    if (!user?._id || !journeyTech) return;
    setLoadingJourney(true);
    try {
      const data = await api('GET', `/api/learning/journey/${user._id}/${encodeURIComponent(journeyTech)}`);
      setJourney(data);
    } catch {
      showToast('Could not load journey', 'error');
    } finally {
      setLoadingJourney(false);
    }
  }, [user, journeyTech, showToast]);

  useEffect(() => {
    if (tab === 'journey') loadJourney();
  }, [tab, loadJourney]);

  async function loadMentor() {
    if (!user?._id) return;
    try {
      const data = await api('GET', `/api/learning/mentor/${user._id}`);
      setMentor(data);
    } catch {
      showToast('Mentor link unavailable', 'error');
    }
  }

  async function loadInsights() {
    if (!user?._id) return;
    try {
      const data = await api('GET', `/api/learning/insights/${user._id}`);
      setInsightPack(data);
    } catch {
      showToast('Insights unavailable', 'error');
    }
  }

  useEffect(() => {
    if (tab === 'mentor') loadMentor();
    else if (tab === 'insights') loadInsights();
  }, [tab, user?._id]);

  if (!user) return null;

  const summary = journey?.summary;
  const tm = user.techMastery?.[journeyTech];

  return (
    <section className="page active learning-page">
      <div className="page-header">
        <div className="page-title-row">
          <h1>Learn</h1>
          <div className="page-title-badge">PATH</div>
        </div>
        <p className="page-subtitle">Adaptive roadmaps, missions, and your AI mentor — mastery per technology</p>
      </div>

      <div className="learning-tech-bar glass-card">
        <span className="learning-tech-label">Focus technology</span>
        <div className="chip-group flex-wrap">
          {LEARNING_TRACK_TECHS.map((t) => (
            <button
              key={t}
              type="button"
              className={`chip${journeyTech === t ? ' active' : ''}`}
              onClick={() => setJourneyTech(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {tm ? (
          <div className="learning-mastery-strip">
            <span>
              <strong>{journeyTech}</strong> Lv.{tm.level || 1}
            </span>
            <span>{(tm.xp || 0).toLocaleString()} track XP</span>
          </div>
        ) : null}
      </div>

      <div className="learning-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`learning-tab${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'journey' && (
        <div className="learning-journey glass-card">
          {loadingJourney ? (
            <p className="empty-state">Loading journey…</p>
          ) : journey ? (
            <>
              <div className="learning-progress-head">
                <div>
                  <h2 className="card-title">Roadmap · {journeyTech}</h2>
                  <p className="form-hint">
                    {summary?.masteryLabel || 'Novice'} · {summary?.completedMissions || 0}/{summary?.totalMissions || 0}{' '}
                    missions · {summary?.progressPct || 0}% path
                  </p>
                </div>
                <div className="learning-xp-orbs">
                  <div className="xp-orb">
                    <span>Track XP</span>
                    <strong>{(summary?.techXp ?? 0).toLocaleString()}</strong>
                  </div>
                  <div className="xp-orb">
                    <span>Stage focus</span>
                    <strong>#{((summary?.focusStageIndex ?? 0) + 1).toString()}</strong>
                  </div>
                </div>
              </div>
              <div className="roadmap-stages">
                {journey.stages.map((st) => (
                  <div
                    key={st.id}
                    className={`roadmap-stage${st.locked ? ' locked' : ''}${st.boss ? ' boss' : ''}`}
                  >
                    <div className="roadmap-stage-head">
                      <span className="roadmap-stage-idx">{st.boss ? '⚔️' : st.short}</span>
                      <div>
                        <div className="roadmap-stage-title">{st.label}</div>
                        <div className="roadmap-stage-meta">
                          {st.doneCount}/{st.totalCount} done
                          {st.locked ? ' · Locked' : ''}
                        </div>
                      </div>
                    </div>
                    <ul className="roadmap-mission-list">
                      {(st.missions || []).slice(0, 6).map((m) => (
                        <li key={m._id} className={m.completed ? 'done' : ''}>
                          <button
                            type="button"
                            className="roadmap-mission-link"
                            onClick={() => dispatch({ type: 'SET_DETAIL_TASK', payload: m._id })}
                          >
                            {m.title}
                          </button>
                          <span className="roadmap-mission-meta">
                            {m.difficulty} · {m.timeMin}m
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="form-hint" style={{ marginTop: 14 }}>
                Stages lock ahead of your focus index — complete missions to unlock boss checkpoints (interview prep &
                expert).
              </p>
            </>
          ) : (
            <p className="empty-state">Select a technology to view the journey.</p>
          )}
        </div>
      )}

      {tab === 'mentor' && (
        <div className="learning-mentor glass-card">
          <h2 className="card-title">AI Mentor</h2>
          {!mentor ? (
            <p className="empty-state">Loading…</p>
          ) : (
            <>
              <p className="mentor-lead">{mentor.message}</p>
              <h3 className="card-subtitle">Tips</h3>
              <ul className="insights-list">
                {(mentor.tips || []).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <h3 className="card-subtitle">Next steps</h3>
              <ul className="insights-list">
                {(mentor.nextSteps || []).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {tab === 'insights' && (
        <div className="learning-insights glass-card">
          <h2 className="card-title">Smart learning insights</h2>
          {!insightPack ? (
            <p className="empty-state">Loading…</p>
          ) : (
            <>
              <ul className="insights-list">
                {(insightPack.insights || []).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <h3 className="card-subtitle">Per-tech mastery</h3>
              <div className="mastery-grid">
                {Object.entries(insightPack.byTech || {}).map(([tech, v]) => (
                  <div key={tech} className="mastery-card">
                    <strong>{tech}</strong>
                    <div>Lv.{v.level}</div>
                    <div>{v.xp} XP</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div className="learning-legend glass-card">
        <h3 className="card-subtitle">Stage map (all stacks)</h3>
        <div className="legend-stages">
          {ROADMAP_STAGE_META.map((s, i) => (
            <span key={s.id} className={`legend-chip${s.boss ? ' boss' : ''}`}>
              {i + 1}. {s.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
