import { useId } from 'react';
import { DEFAULT_AVATAR_LOADOUT } from '../utils/constants';

const TIER_COLORS = {
  bronze: { primary: '#8b5a2b', secondary: '#5c3d1e', accent: '#d4a574', glow: 'rgba(139,90,43,0.42)' },
  silver: { primary: '#94a3b8', secondary: '#475569', accent: '#e0f2fe', glow: 'rgba(148,200,255,0.55)' },
  gold: { primary: '#f472b6', secondary: '#7c3aed', accent: '#fde68a', glow: 'rgba(244,114,182,0.55)' },
  diamond: { primary: '#38bdf8', secondary: '#6366f1', accent: '#e0f2fe', glow: 'rgba(56,189,248,0.6)' },
  legendary: { primary: '#fbbf24', secondary: '#a855f7', accent: '#fef9c3', glow: 'rgba(251,191,36,0.65)' },
};

const SKIN = { male: '#c98552', female: '#d99a6c', other: '#cfa177', prefer_not: '#cfa177' };
const HAIR = { male: '#151827', female: '#2b1238', other: '#1b2338', prefer_not: '#1b2338' };

function mergeLoadout(raw) {
  return { ...DEFAULT_AVATAR_LOADOUT, ...(raw || {}) };
}

export default function Avatar({ user, size = 'md', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const gender = user?.gender || 'prefer_not';
  const tier = user?.avatarTier || 'bronze';
  const cfg = TIER_COLORS[tier] || TIER_COLORS.bronze;
  const skin = SKIN[gender] || SKIN.prefer_not;
  const hairBase = HAIR[gender] || HAIR.prefer_not;
  const isFemale = gender === 'female';
  const dim = size === 'sm' ? 44 : size === 'lg' ? 128 : 64;
  const L = mergeLoadout(user?.avatarLoadout);
  const wizardHat = L.hair === 'python_wizard';
  const nodeHoodie = L.hoodie === 'node_hoodie';
  const hackerCloak = L.hoodie === 'hacker_cloak';
  const showHair = !wizardHat;
  const jacketPrimary = nodeHoodie ? '#14532d' : cfg.primary;
  const jacketSecondary = nodeHoodie ? '#166534' : cfg.secondary;
  const bgId = `avbg-${uid}`;
  const clipId = `avclip-${uid}`;
  const visorGrad = `visor-${uid}`;

  return (
    <svg
      className={`real-avatar real-avatar-${size} tier-${tier} ${className}`}
      width={dim}
      height={dim}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${tier} avatar`}
      style={{ '--avatar-glow': cfg.glow }}
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor={cfg.primary} stopOpacity={tier === 'bronze' ? '0.22' : '0.34'} />
          <stop offset="58%" stopColor="#121637" />
          <stop offset="100%" stopColor="#070817" />
        </radialGradient>
        <clipPath id={clipId}>
          <rect x="7" y="7" width="106" height="106" rx="16" />
        </clipPath>
        <linearGradient id={visorGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
        </linearGradient>
        {tier === 'diamond' && (
          <filter id={`glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      <rect x="7" y="7" width="106" height="106" rx="16" fill={`url(#${bgId})`} />
      <rect x="8.5" y="8.5" width="103" height="103" rx="14" fill="none" stroke={cfg.primary} strokeWidth="3" opacity="0.65" />

      <g clipPath={`url(#${clipId})`}>
        {/* —— Aura (back) —— */}
        {L.aura === 'ml_aura' && (
          <g className="avatar-aura-ml" opacity="0.85">
            <ellipse cx="60" cy="62" rx="48" ry="52" fill="none" stroke="#a855f7" strokeWidth="1.2" opacity="0.35" />
            <ellipse cx="60" cy="62" rx="40" ry="44" fill="none" stroke="#6366f1" strokeWidth="1" opacity="0.45" />
            <ellipse cx="60" cy="62" rx="32" ry="36" fill="none" stroke="#22d3ee" strokeWidth="0.8" opacity="0.5" />
          </g>
        )}

        {/* —— Diamond / Legendary ambient rings —— */}
        {tier === 'diamond' && (
          <ellipse cx="60" cy="112" rx="40" ry="12" fill="#38bdf8" opacity="0.08" filter={`url(#glow-${uid})`} />
        )}
        {tier === 'legendary' && (
          <g className="avatar-tier-particles">
            <circle cx="24" cy="28" r="2" fill="#fbbf24" opacity="0.7" />
            <circle cx="96" cy="22" r="1.5" fill="#a855f7" opacity="0.8" />
            <circle cx="88" cy="96" r="2" fill="#38bdf8" opacity="0.6" />
            <circle cx="32" cy="88" r="1.2" fill="#f472b6" opacity="0.75" />
          </g>
        )}

        {/* —— Hacker cloak (behind body) —— */}
        {hackerCloak && (
          <path
            d="M18 70 Q10 95 14 118 L106 118 Q110 95 102 70 L94 68 L26 68 Z"
            fill="#0f172a"
            opacity="0.92"
            stroke="#312e81"
            strokeWidth="1.5"
          />
        )}

        <ellipse cx="60" cy="112" rx="34" ry="10" fill="#050611" opacity="0.45" />

        {/* —— Torso / hoodie —— */}
        <path d="M30 98 C34 78 43 67 60 67 C77 67 86 78 90 98 L90 116 L30 116 Z" fill={jacketSecondary} />
        <path d="M38 96 C41 81 48 74 60 74 C72 74 79 81 82 96 L82 116 L38 116 Z" fill={jacketPrimary} opacity="0.82" />
        {nodeHoodie && (
          <g>
            <text x="60" y="108" textAnchor="middle" fontSize="10" fill="#bbf7d0" fontFamily="monospace" fontWeight="bold">
              JS
            </text>
          </g>
        )}
        <path d="M50 75 L60 91 L70 75 L73 116 L47 116 Z" fill="#11152c" opacity="0.78" />

        {/* —— Head + hair —— */}
        <g className="avatar-head">
          {showHair && (
            <>
              <path
                d={isFemale
                  ? 'M35 42 C35 24 45 14 60 14 C75 14 85 24 85 42 L82 72 C76 79 44 79 38 72 Z'
                  : 'M37 39 C37 24 47 16 60 16 C73 16 83 24 83 39 L80 66 C73 74 47 74 40 66 Z'}
                fill={hairBase}
              />
              {isFemale && (
                <>
                  <path d="M32 43 C28 58 32 73 44 81 L45 50 Z" fill={hairBase} />
                  <path d="M88 43 C92 58 88 73 76 81 L75 50 Z" fill={hairBase} />
                </>
              )}
            </>
          )}
          <rect x="41" y="34" width="38" height="36" rx="15" fill={skin} />
          {showHair && <path d="M39 39 C49 27 69 27 81 41 L80 31 C68 20 48 20 39 32 Z" fill={hairBase} />}
          {wizardHat && (
            <g>
              <path d="M38 36 L60 4 L82 36 Z" fill="#6b21a8" stroke="#c084fc" strokeWidth="1.2" />
              <ellipse cx="60" cy="36" rx="24" ry="6" fill="#7e22ce" />
              <text x="60" y="30" textAnchor="middle" fontSize="9" fill="#fef08a" fontFamily="monospace">
                Py
              </text>
            </g>
          )}
          <rect x="37" y="48" width="6" height="13" rx="3" fill={skin} opacity="0.9" />
          <rect x="77" y="48" width="6" height="13" rx="3" fill={skin} opacity="0.9" />
          <g className="avatar-eyes">
            <rect x="49" y="49" width="7" height="4" rx="2" fill="#070817" />
            <rect x="65" y="49" width="7" height="4" rx="2" fill="#070817" />
            <rect x="51" y="49" width="2" height="2" rx="1" fill={cfg.accent} />
            <rect x="67" y="49" width="2" height="2" rx="1" fill={cfg.accent} />
          </g>
          <path d="M54 62 C58 65 63 65 67 62" fill="none" stroke="#5b2c2c" strokeWidth="2" strokeLinecap="round" />
          <path d="M56 70 L64 70 L67 78 L53 78 Z" fill={skin} />
        </g>

        {L.glasses === 'ai_visor' && (
          <rect x="46" y="47" width="28" height="8" rx="2" fill={`url(#${visorGrad})`} opacity="0.92" />
        )}

        {/* —— Glasses (on top of face) —— */}
        {L.glasses === 'round' && (
          <g fill="none" stroke="#1e293b" strokeWidth="1.8">
            <circle cx="52.5" cy="51" r="5" fill="rgba(148,163,184,0.25)" />
            <circle cx="67.5" cy="51" r="5" fill="rgba(148,163,184,0.25)" />
            <path d="M57.5 51 H62.5" />
          </g>
        )}

        {/* —— Mask —— */}
        {L.mask === 'hacker_mask' && (
          <path d="M44 54 H76 V62 C76 68 44 68 44 62 Z" fill="#020617" opacity="0.88" stroke="#334155" />
        )}

        {L.headphones === 'react_headset' && (
          <g>
            <path d="M36 52 Q34 38 60 32 Q86 38 84 52" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" />
            <rect x="32" y="48" width="10" height="18" rx="3" fill="#0369a1" stroke="#38bdf8" strokeWidth="1" />
            <rect x="78" y="48" width="10" height="18" rx="3" fill="#0369a1" stroke="#38bdf8" strokeWidth="1" />
            <circle cx="37" cy="52" r="3" fill="#67e8f9" opacity="0.9" />
            <circle cx="83" cy="52" r="3" fill="#67e8f9" opacity="0.9" />
          </g>
        )}

        {L.badge === 'devops_arm' ? (
          <>
            <path className="avatar-arm avatar-arm-left" d="M22 66 C14 80 16 94 29 101" fill="none" stroke={cfg.primary} strokeWidth="5" strokeLinecap="round" />
            <path
              className="avatar-arm avatar-arm-right"
              d="M98 66 C106 80 104 94 91 101"
              fill="none"
              stroke="#64748b"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <rect x="86" y="88" width="10" height="14" rx="2" fill="#475569" stroke="#94a3b8" strokeWidth="0.8" />
          </>
        ) : (
          <>
            <path className="avatar-arm avatar-arm-left" d="M22 66 C14 80 16 94 29 101" fill="none" stroke={cfg.primary} strokeWidth="5" strokeLinecap="round" />
            <path className="avatar-arm avatar-arm-right" d="M98 66 C106 80 104 94 91 101" fill="none" stroke={cfg.primary} strokeWidth="5" strokeLinecap="round" />
          </>
        )}

        {/* —— Keyboard —— */}
        {L.keyboard === 'cyber_keyboard' && (
          <g transform="translate(38,102)">
            <rect x="0" y="0" width="44" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.8" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={3 + i * 6.2} y="3" width="5" height="6" rx="1" fill="#0ea5e9" opacity="0.5" />
            ))}
          </g>
        )}

        {/* —— Pet —— */}
        {L.pet === 'robot_pet' && (
          <g transform="translate(78,96)">
            <rect x="0" y="4" width="18" height="14" rx="3" fill="#475569" stroke="#94a3b8" />
            <circle cx="9" cy="8" r="4" fill="#64748b" />
            <rect x="6" y="0" width="6" height="4" rx="1" fill="#38bdf8" />
          </g>
        )}

        {/* —— Badge (chest) —— */}
        {L.badge === 'devops_badge' && (
          <g transform="translate(52,84)">
            <rect x="0" y="0" width="16" height="16" rx="3" fill="#0f172a" stroke="#10b981" strokeWidth="1" />
            <path d="M3 8 L7 12 L13 4" fill="none" stroke="#10b981" strokeWidth="1.5" />
          </g>
        )}

        {/* —— Sparks —— */}
        <circle className="avatar-spark avatar-spark-a" cx="91" cy="25" r="3" fill={cfg.accent} />
        <circle className="avatar-spark avatar-spark-b" cx="27" cy="30" r="2" fill={cfg.primary} />
      </g>
    </svg>
  );
}
