import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS_LIST } from '../utils/constants';

export default function AchievementPopup() {
  const { state, dispatch, showToast } = useApp();
  const { achQueue } = state;

  useEffect(() => {
    if (achQueue.length === 0) return;
    const ach = achQueue[0];
    const fullAch = ACHIEVEMENTS_LIST.find(a => a.id === ach.id) || ach;
    showToast(`🏅 Achievement: ${fullAch.title}!`, 'info');
    const timer = setTimeout(() => {
      dispatch({ type: 'SHIFT_ACH_QUEUE' });
    }, 3500);
    return () => clearTimeout(timer);
  }, [achQueue]);

  if (achQueue.length === 0) return <div id="achPopup" className="ach-popup" style={{ display: 'none' }}></div>;
  const ach = achQueue[0];
  const fullAch = ACHIEVEMENTS_LIST.find(a => a.id === ach.id) || ach;

  return (
    <div id="achPopup" className="ach-popup" style={{ display: 'flex' }}>
      <div className="ach-popup-icon">{fullAch.icon}</div>
      <div className="ach-popup-text">
        <div className="ach-popup-label">Achievement Unlocked!</div>
        <div className="ach-popup-title">{fullAch.title}</div>
      </div>
    </div>
  );
}
