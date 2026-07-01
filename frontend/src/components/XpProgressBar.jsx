import { motion } from "framer-motion";

function XpProgressBar({ value, max }) {
  const percent = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  return (
    <div className="relative h-5 overflow-hidden border border-arcade-blue/60 bg-ink shadow-[0_0_18px_rgba(56,248,255,0.15)]">
      <div className="absolute inset-0 scanlines opacity-40" />
      <motion.div
        className="relative h-full bg-gradient-to-r from-arcade-blue via-arcade-purple to-arcade-pink shadow-[0_0_22px_rgba(255,79,216,0.65)]"
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ type: "spring", stiffness: 90, damping: 18 }}
      />
      <div className="absolute inset-0 flex items-center justify-center font-pixel text-[10px] font-bold text-white drop-shadow">
        {value}/{max} XP
      </div>
    </div>
  );
}

export default XpProgressBar;
