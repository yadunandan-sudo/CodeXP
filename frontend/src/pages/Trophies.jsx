import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS_LIST } from '../utils/constants';
import { formatDate } from '../utils/helpers';

export default function Trophies() {
  const { state } = useApp();
  const { user } = state;
  if (!user) return null;

  const unlockedMap = {};
  (user.achievements || []).forEach(a => { unlockedMap[a.id] = a; });
  const unlocked = ACHIEVEMENTS_LIST.filter(a => unlockedMap[a.id]);
  const locked = ACHIEVEMENTS_LIST.filter(a => !unlockedMap[a.id]);
  const all = [...ACHIEVEMENTS_LIST].sort((a, b) => (unlockedMap[b.id] ? 1 : 0) - (unlockedMap[a.id] ? 1 : 0));

  return (
    <section className="page active">
      <div className="page-header">
        <div className="page-title-row">
          <h1>Trophy Room</h1>
          <div className="page-title-badge">HALL</div>
        </div>
        <p className="page-subtitle">Milestones earned in battle</p>
      </div>

      <div className="ach-summary">
        <div className="ach-stat"><span className="ach-stat-num">{unlocked.length}</span><span className="ach-stat-label">Unlocked</span></div>
        <div className="ach-stat"><span className="ach-stat-num">{locked.length}</span><span className="ach-stat-label">Locked</span></div>
        <div className="ach-stat"><span className="ach-stat-num">{Math.round((unlocked.length / ACHIEVEMENTS_LIST.length) * 100)}%</span><span className="ach-stat-label">Complete</span></div>
      </div>

      <div className="ach-grid">
        {all.map((a, i) => {
          const ua = unlockedMap[a.id];
          return (
            <div key={a.id} className={`ach-card${ua ? ' unlocked' : ' locked'}`} style={{ animationDelay: `${i * 0.05}s` }}>
              <span className="ach-icon">{a.icon}</span>
              <span className="ach-title">{a.title}</span>
              <span className="ach-desc">{a.description}</span>
              {ua
                ? <span className="ach-date">Unlocked {formatDate(ua.unlockedAt)}</span>
                : <span className="ach-locked-label">🔒 Locked</span>
              }
            </div>
          );
        })}
      </div>
    </section>
  );
}
