import { useApp } from '../context/AppContext';

export default function XpBurst() {
  const { state } = useApp();
  const { xpBurst } = state;
  if (!xpBurst) return null;
  return (
    <div
      id="xpBurst"
      className="xp-burst"
      style={{
        display: 'block',
        top: `${Math.random() * 30 + 35}%`,
        left: `${Math.random() * 30 + 35}%`,
        animation: 'xpFloat 1.2s ease forwards',
      }}
    >
      +{xpBurst} XP
    </div>
  );
}
