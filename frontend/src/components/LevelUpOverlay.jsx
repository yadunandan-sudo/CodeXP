import { useApp } from '../context/AppContext';

export default function LevelUpOverlay() {
  const { state, dispatch } = useApp();
  const { levelUp } = state;
  if (!levelUp) return null;
  return (
    <div id="levelUpOverlay" className="levelup-overlay" style={{ display: 'flex' }}>
      <div className="levelup-box">
        <div className="levelup-rings"></div>
        <div className="levelup-burst">✨</div>
        <div className="levelup-label">LEVEL UP</div>
        <div className="levelup-num">{levelUp}</div>
        <div className="levelup-sub">You're growing stronger!</div>
        <div className="levelup-close" onClick={() => dispatch({ type: 'HIDE_LEVEL_UP' })}>CONTINUE →</div>
      </div>
    </div>
  );
}
