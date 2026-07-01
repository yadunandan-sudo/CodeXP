import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getTierXpProgress } from '../utils/helpers';
import { TIER_CFG, TIPS, CAT_COLORS } from '../utils/constants';
import { api } from '../utils/api';

export default function Dashboard() {
  const { state, dispatch, showToast, showConfetti, showXpBurst } = useApp();
  const [mentorBrief, setMentorBrief] = useState(null);
  const { user, tasks, dailyChallenge, dailyDone } = state;

  useEffect(() => {
    if (!user?._id) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const data = await api('GET', `/api/learning/mentor/${user._id}`);
        if (!cancelled) setMentorBrief(data);
      } catch {
        if (!cancelled) setMentorBrief(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?._id]);

  if (!user) return null;

  const { xp, level, completedTasks, avatarTier } = user;
  const tier = TIER_CFG[avatarTier] || TIER_CFG.bronze;
  const prog = getTierXpProgress(xp);
  const tip = TIPS[new Date().getDate() % TIPS.length];

  const sorted = [...completedTasks].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 4);

  const cats = {}, maxC = {};
  tasks.forEach(t => { maxC[t.category] = (maxC[t.category] || 0) + 1; });
  completedTasks.forEach(t => { cats[t.category] = (cats[t.category] || 0) + 1; });
  const allCats = Object.keys(maxC).sort();

  function timeAgo(d) {
    const m = Math.floor((Date.now() - new Date(d)) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }

  async function completeDailyChallenge() {
    if (!dailyChallenge || dailyDone) return;
    try {
      const res = await api('POST', `/api/users/${user._id}/complete-task`, {
        taskId: dailyChallenge._id, title: dailyChallenge.title,
        category: dailyChallenge.category, xpEarned: dailyChallenge.xpReward, isDaily: true
      });
      dispatch({ type: 'SET_USER', payload: res.user });
      dispatch({ type: 'SET_DAILY_DONE' });
      showConfetti(); showXpBurst(dailyChallenge.xpReward);
      showToast(`👑 Daily Mission complete! +${dailyChallenge.xpReward} XP`, 'success');
      if (res.leveledUp) setTimeout(() => dispatch({ type: 'SHOW_LEVEL_UP', payload: res.newLevel }), 900);
      if (res.newAchievements?.length) setTimeout(() => dispatch({ type: 'ADD_ACH_QUEUE', payload: res.newAchievements }), 1400);
    } catch (err) {
      showToast(err.message === 'Task already completed' ? 'Already completed today!' : err.message, 'error');
    }
  }

  return (
    <section className="page active">
      <div className="page-header">
        <div className="page-title-row">
          <h1>Player HQ</h1>
          <div className="page-title-badge">LIVE</div>
        </div>
        <p className="page-subtitle">Your battlefield status at a glance</p>
      </div>

      {dailyChallenge && (
        <div className="daily-challenge-banner">
          <div className="dc-pulse"></div>
          <div className="dc-left">
            <span className="dc-crown">👑</span>
            <div>
              <div className="dc-label">DAILY MISSION</div>
              <div className="dc-title">{dailyChallenge.title}</div>
            </div>
          </div>
          <div className="dc-right">
            <span className="dc-xp">+{dailyChallenge.xpReward} XP</span>
            <button
              className={`dc-btn ripple${dailyDone ? ' done' : ''}`}
              disabled={dailyDone}
              onClick={completeDailyChallenge}
            >
              {dailyDone ? '✅ Done' : 'Accept'}
            </button>
          </div>
        </div>
      )}

      {mentorBrief && (
        <div className="glass-card mentor-brief-card">
          <div className="mentor-brief-head">
            <span className="mentor-brief-icon">🧠</span>
            <div>
              <div className="mentor-brief-title">AI Mentor</div>
              <p className="mentor-brief-text">{mentorBrief.message}</p>
            </div>
            <button type="button" className="btn-primary ripple mentor-brief-btn" onClick={() => dispatch({ type: 'NAVIGATE', payload: 'learning' })}>
              Open Learn
            </button>
          </div>
          {(mentorBrief.tips || []).slice(0, 2).map((t) => (
            <p key={t} className="mentor-brief-tip">
              · {t}
            </p>
          ))}
        </div>
      )}

      <div className="stats-grid">
        <div className="glass-card stat-card accent-purple">
          <div className="stat-icon-wrap purple-glow">⚡</div>
          <div className="stat-info"><span className="stat-value">{xp.toLocaleString()}</span><span className="stat-label">Total XP</span></div>
        </div>
        <div className="glass-card stat-card accent-blue">
          <div className="stat-icon-wrap blue-glow">🎯</div>
          <div className="stat-info"><span className="stat-value">{level}</span><span className="stat-label">Level</span></div>
        </div>
        <div className="glass-card stat-card accent-green">
          <div className="stat-icon-wrap green-glow">✅</div>
          <div className="stat-info"><span className="stat-value">{completedTasks.length}</span><span className="stat-label">Completed</span></div>
        </div>
        <div className="glass-card stat-card accent-gold">
          <div className="stat-icon-wrap gold-glow">{tier.icon}</div>
          <div className="stat-info"><span className="stat-value">{tier.label}</span><span className="stat-label">Tier</span></div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card tier-progress-card">
          <h2 className="card-title">⚔️ Tier Progress</h2>
          <div className="tier-milestones tier-milestones-extended">
            <div className="milestone done">
              <div className="ms-icon">🛡️</div>
              <span>Bronze</span>
              <small>0 XP</small>
            </div>
            <div className="milestone-line">
              <div className="milestone-line-fill" style={{ width: xp >= 1000 ? '100%' : `${(xp / 1000) * 100}%` }}></div>
            </div>
            <div className={`milestone${xp >= 1000 ? ' done' : ' active'}`}>
              <div className="ms-icon">🛡️</div>
              <span>Silver</span>
              <small>1k</small>
            </div>
            <div className="milestone-line">
              <div
                className="milestone-line-fill"
                style={{
                  width: xp >= 5000 ? '100%' : xp >= 1000 ? `${((xp - 1000) / 4000) * 100}%` : '0%',
                }}
              ></div>
            </div>
            <div className={`milestone${xp >= 5000 ? ' done' : xp >= 1000 ? ' active' : ''}`}>
              <div className="ms-icon">🛡️</div>
              <span>Gold</span>
              <small>5k</small>
            </div>
            <div className="milestone-line">
              <div
                className="milestone-line-fill"
                style={{
                  width: xp >= 15000 ? '100%' : xp >= 5000 ? `${((xp - 5000) / 10000) * 100}%` : '0%',
                }}
              ></div>
            </div>
            <div className={`milestone${xp >= 15000 ? ' done' : xp >= 5000 ? ' active' : ''}`}>
              <div className="ms-icon">💎</div>
              <span>Diamond</span>
              <small>15k</small>
            </div>
            <div className="milestone-line">
              <div
                className="milestone-line-fill"
                style={{
                  width: xp >= 50000 ? '100%' : xp >= 15000 ? `${((xp - 15000) / 35000) * 100}%` : '0%',
                }}
              ></div>
            </div>
            <div className={`milestone${xp >= 50000 ? ' done' : xp >= 15000 ? ' active' : ''}`}>
              <div className="ms-icon">✨</div>
              <span>Legend</span>
              <small>50k</small>
            </div>
          </div>
          <div className="tier-xp-detail">{prog.label}</div>
        </div>

        <div className="glass-card tip-card">
          <h2 className="card-title">💡 Intel Drop</h2>
          <p className="tip-text">{tip.text}</p>
          <span className="tip-tag">{tip.tag}</span>
        </div>

        <div className="glass-card category-card">
          <h2 className="card-title">📊 Skill Matrix</h2>
          <div className="category-bars">
            {Object.keys(cats).length === 0
              ? <div className="empty-state" style={{ padding: '10px 0' }}>Complete missions to reveal your skill matrix!</div>
              : allCats.map(cat => {
                  const done = cats[cat] || 0, max = maxC[cat] || 1;
                  return (
                    <div key={cat} className="cat-bar-row">
                      <div className="cat-bar-header">
                        <span className="cat-bar-name">{cat}</span>
                        <span className="cat-bar-val">{done}/{max}</span>
                      </div>
                      <div className="cat-bar-track">
                        <div className="cat-bar-fill" style={{ width: `${(done/max)*100}%`, background: CAT_COLORS[cat] || '#a855f7' }}></div>
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>

        <div className="glass-card recent-card">
          <h2 className="card-title">📜 Recent Ops</h2>
          <div className="activity-list">
            {sorted.length === 0
              ? <div className="empty-state">No ops logged. Deploy to the field!</div>
              : sorted.map((t, i) => (
                <div key={i} className="activity-item">
                  <span className="activity-icon">{t.isDaily ? '👑' : '⚡'}</span>
                  <div className="activity-info">
                    <div className="activity-title">{t.title}</div>
                    <div className="activity-meta">{t.category} · {timeAgo(t.completedAt)}</div>
                  </div>
                  <span className="activity-xp">+{t.xpEarned}</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </section>
  );
}
