import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Missions() {
  const { state, dispatch } = useApp();
  const { tasks, user, dailyChallenge } = state;
  const [filter, setFilter] = useState('all');

  const completedIds = new Set(user?.completedTasks?.map(t => t.taskId) || []);
  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.difficulty === filter);

  function openDetail(taskId) {
    dispatch({ type: 'SET_DETAIL_TASK', payload: taskId });
  }

  const diffLabel = (d) => d === 'easy' ? '⬜ RECON' : d === 'medium' ? '🟧 ASSAULT' : '🟥 ELITE';

  const FILTERS = [
    { key: 'all', label: 'All Ops' },
    { key: 'easy', label: '⬜ Recon' },
    { key: 'medium', label: '🟧 Assault' },
    { key: 'hard', label: '🟥 Elite' },
  ];

  return (
    <section className="page active">
      <div className="page-header">
        <div className="page-title-row">
          <h1>Mission Board</h1>
          <div className="page-title-badge">CONTRACT</div>
        </div>
        <p className="page-subtitle">Accept missions to earn XP and rank up your tier</p>
      </div>

      <div className="filter-bar">
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={`filter-btn${filter === f.key ? ' active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0
        ? <div className="empty-state">No missions found.</div>
        : <div className="tasks-grid">
            {filtered.map((t, i) => {
              const done = completedIds.has(t._id);
              const isDaily = dailyChallenge?._id === t._id;
              return (
                <div
                  key={t._id}
                  className={`task-card${done ? ' completed' : ''}`}
                  style={{ animationDelay: `${i * 0.04}s` }}
                  onClick={() => openDetail(t._id)}
                >
                  {isDaily && <div className="daily-ribbon">👑 Daily Mission</div>}
                  <div className="task-card-header">
                    <span className="task-title">{t.title}</span>
                    <span className={`difficulty-badge diff-${t.difficulty}`}>{diffLabel(t.difficulty)}</span>
                  </div>
                  <p className="task-desc">{t.description}</p>
                  <div className="task-tags">
                    {(t.tags || []).map(tag => <span key={tag} className="task-tag">{tag}</span>)}
                  </div>
                  <div className="task-card-footer">
                    <span className="task-category">{t.category}</span>
                    <span className="task-xp">+{t.xpReward} XP</span>
                  </div>
                  <div className="task-enter-row">
                    <span className="task-enter-status">{done ? '✅ COMPLETED' : '🟢 AVAILABLE'}</span>
                    <button
                      className={`task-enter-btn${done ? ' done' : ''}`}
                      onClick={e => { e.stopPropagation(); openDetail(t._id); }}
                    >
                      {done ? 'VIEW MISSION' : 'ENTER MISSION ▶'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
      }
    </section>
  );
}
