import { Sparkles, Trophy } from "lucide-react";
import { motion } from "framer-motion";

function CompletionBanner({ reward }) {
  if (!reward) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="pixel-panel mt-5 border-arcade-green/60 p-4"
    >
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center bg-arcade-green text-ink shadow-[0_0_22px_rgba(61,255,159,0.5)]">
            {reward.leveledUp ? (
              <Trophy className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="font-pixel text-sm font-black uppercase text-white">
              {reward.leveledUp ? "Level up unlocked" : "Mission completed"}
            </p>
            <p className="mt-1 text-sm text-arcade-green">
              +{reward.earnedXp} XP / Level {reward.currentLevel}
            </p>
            {reward.bonusXp > 0 ? (
              <p className="mt-1 font-pixel text-[10px] uppercase text-arcade-blue">
                Timer bonus +{reward.bonusXp}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default CompletionBanner;
