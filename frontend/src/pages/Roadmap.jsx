import { useApp } from '../context/AppContext';

const MAX_LEVELS = 20;
const LEVELS_PER_ROW = 5;

export default function Roadmap() {
  const { state } = useApp();
  const { user } = state;
  if (!user) return null;

  const { xp, level: currentLevel } = user;
  const rows = [];
  for (let i = 0; i < MAX_LEVELS; i += LEVELS_PER_ROW) {
    rows.push(Array.from({ length: LEVELS_PER_ROW }, (_, j) => i + j + 1).filter(l => l <= MAX_LEVELS));
  }

  return (
    <section className="page active">
      <div className="page-header">
        <div className="page-title-row">
          <h1>Level Roadmap</h1>
          <div className="page-title-badge">MAP</div>
        </div>
        <p className="page-subtitle">Conquer levels to unlock your full potential</p>
      </div>

      <div className="roadmap-grid">
        {rows.map((row, rowIdx) => {
          const isReverse = rowIdx % 2 === 1;
          const displayRow = isReverse ? [...row].reverse() : row;
          return (
            <div key={rowIdx}>
              <div className={`roadmap-row${isReverse ? ' reverse' : ''}`}>
                {displayRow.map((lvl, i) => {
                  const xpNeeded = (lvl - 1) * 200;
                  const isUnlocked = xp >= xpNeeded;
                  const isCurrent = lvl === currentLevel;
                  let cls = 'roadmap-node';
                  if (isCurrent) cls += ' current';
                  else if (isUnlocked) cls += ' unlocked';
                  else cls += ' locked';
                  const connLvl = isReverse ? displayRow[i + 1] : lvl;
                  const connUnlocked = xp >= connLvl * 200;
                  return (
                    <div key={lvl} style={{ display: 'contents' }}>
                      <div className="roadmap-node-wrap">
                        <div className={cls} title={`Level ${lvl} — ${xpNeeded} XP needed`}>
                          {isCurrent ? '★' : lvl}
                        </div>
                        <div className="roadmap-node-label">
                          {isCurrent ? '▶ YOU' : !isUnlocked ? '🔒' : `${xpNeeded} XP`}
                        </div>
                      </div>
                      {i < displayRow.length - 1 && (
                        <div className={`roadmap-connector${connUnlocked ? ' unlocked' : ''}`}></div>
                      )}
                    </div>
                  );
                })}
              </div>
              {rowIdx < rows.length - 1 && (() => {
                const cornerLvl = isReverse ? row[0] : row[row.length - 1];
                const connUnlocked = xp >= cornerLvl * 200;
                return (
                  <div style={{ display: 'flex', justifyContent: isReverse ? 'flex-start' : 'flex-end', padding: '0 45px' }}>
                    <div className={`roadmap-v-connector${connUnlocked ? ' unlocked' : ''}`}></div>
                  </div>
                );
              })()}
            </div>
          );
        })}
      </div>
    </section>
  );
}
