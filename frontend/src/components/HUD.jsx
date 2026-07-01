import { useApp } from '../context/AppContext';
import { getTierXpProgress } from '../utils/helpers';
import { TIER_CFG } from '../utils/constants';
import Avatar from './Avatar';

export default function HUD() {
  const { state, dispatch, showToast } = useApp();
  const { user, hackerMode } = state;

  const xp = user?.xp || 0;
  const level = user?.level || 1;
  const streak = user?.streak || 0;
  const tier = TIER_CFG[user?.avatarTier] || TIER_CFG.bronze;
  const prog = getTierXpProgress(xp);

  function toggleHacker() {
    const next = !hackerMode;
    dispatch({ type: 'SET_HACKER', payload: next });
    showToast(next ? '> HACKER MODE ACTIVATED_' : 'Normal mode restored', 'info');
  }

  return (
    <div id="hud">
      <div className="hud-left">
        <div className="hud-logo">
          <svg width="28" height="28" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="hg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7"/>
                <stop offset="100%" stopColor="#6366f1"/>
              </linearGradient>
            </defs>
            <path d="M32 4 L56 14 L56 34 C56 48 44 58 32 62 C20 58 8 48 8 34 L8 14 Z" fill="url(#hg)"/>
            <text x="32" y="40" fontFamily="monospace" fontSize="20" fontWeight="bold" fill="white" textAnchor="middle">XP</text>
          </svg>
          <span className="hud-logo-text">XPCode</span>
        </div>
        <div className="hud-xp-section">
          <div className="hud-level-badge">LV.{level}</div>
          <div className="hud-xp-bar-outer">
            <div className="hud-xp-bar-inner" style={{ width: `${Math.min(prog.pct, 100)}%` }}></div>
            <div className="hud-xp-glow" style={{ left: `${Math.min(prog.pct, 100)}%` }}></div>
          </div>
          <span className="hud-xp-text">{xp.toLocaleString()} XP</span>
        </div>
      </div>

      <div className="hud-center">
        <div className="hud-avatar-wrap">
          <Avatar user={user} size="sm" />
          <div className="hud-avatar-glow"></div>
        </div>
        <div className="hud-player-info">
          <span className="hud-username">{user?.name || 'Coder'}</span>
          <span className="hud-tier-label">{tier.icon} {tier.label}</span>
        </div>
      </div>

      <div className="hud-right">
        <div className="hud-streak-badge">
          <span className="hud-streak-fire">🔥</span>
          <span>{streak}</span>
          <span className="hud-streak-sub">streak</span>
        </div>
        <button className="hud-icon-btn" onClick={toggleHacker} title="Hacker Mode">
          {hackerMode ? '🟢' : '💻'}
        </button>
      </div>
    </div>
  );
}
