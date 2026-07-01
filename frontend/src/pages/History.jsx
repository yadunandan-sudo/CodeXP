import { useApp } from '../context/AppContext';
import { formatDate, timeAgo } from '../utils/helpers';

export default function History() {
  const { state } = useApp();
  const { user } = state;
  if (!user) return null;

  const sorted = [...user.completedTasks].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  return (
    <section className="page active">
      <div className="page-header">
        <div className="page-title-row">
          <h1>Operations Log</h1>
          <div className="page-title-badge">ARCHIVE</div>
        </div>
        <p className="page-subtitle">All completed missions on record</p>
      </div>

      <div className="history-list">
        {sorted.length === 0
          ? <div className="glass-card"><div className="empty-state">No ops on record. Accept a mission!</div></div>
          : sorted.map((t, i) => (
            <div key={i} className="history-item" style={{ animationDelay: `${i * 0.04}s` }}>
              <span className="history-num">#{String(i + 1).padStart(2, '0')}</span>
              <div className="history-info">
                <div className="history-title">{t.title}</div>
                <div className="history-meta">
                  {t.category} · {formatDate(t.completedAt)}
                  {t.isDaily && <span className="history-daily-badge"> 👑 Daily</span>}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="history-xp">+{t.xpEarned} XP</div>
                <div className="history-date">{timeAgo(t.completedAt)}</div>
              </div>
            </div>
          ))
        }
      </div>
    </section>
  );
}
