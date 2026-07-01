import { Shield, UserRound } from "lucide-react";
import { motion } from "framer-motion";

import XpProgressBar from "./XpProgressBar.jsx";

function PixelAvatar() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-20 w-20 shrink-0 pixelated drop-shadow-[0_0_18px_rgba(56,248,255,0.55)]"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Pixel avatar"
    >
      <rect width="64" height="64" fill="#161648" />
      <rect x="18" y="8" width="28" height="8" fill="#38f8ff" />
      <rect x="14" y="16" width="36" height="8" fill="#9b5cff" />
      <rect x="18" y="24" width="28" height="22" fill="#ffd166" />
      <rect x="22" y="30" width="6" height="6" fill="#080814" />
      <rect x="36" y="30" width="6" height="6" fill="#080814" />
      <rect x="28" y="40" width="10" height="4" fill="#ff4fd8" />
      <rect x="12" y="46" width="40" height="10" fill="#38f8ff" />
      <rect x="22" y="46" width="20" height="10" fill="#ff4fd8" />
    </svg>
  );
}

function PlayerProfile({ stats }) {
  return (
    <motion.section
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      className="pixel-panel p-5"
    >
      <div className="relative flex items-center gap-4">
        <PixelAvatar />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs uppercase text-arcade-blue">
            <UserRound className="h-4 w-4" aria-hidden="true" />
            Player Profile
          </div>
          <h2 className="mt-2 truncate font-pixel text-xl font-black uppercase text-white">
            Isha
          </h2>
          <div className="mt-2 inline-flex items-center gap-2 border border-arcade-pink/50 bg-arcade-pink/10 px-2 py-1 font-pixel text-xs text-arcade-pink">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Level {stats.level}
          </div>
        </div>
      </div>

      <div className="relative mt-5">
        <div className="mb-2 flex items-center justify-between font-pixel text-[10px] uppercase text-slate-300">
          <span>XP Core</span>
          <span>{stats.totalXp} total</span>
        </div>
        <XpProgressBar value={stats.levelProgress} max={stats.xpForNextLevel} />
      </div>
    </motion.section>
  );
}

export default PlayerProfile;
