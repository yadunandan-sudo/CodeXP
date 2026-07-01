import { Gauge, Sparkles, Timer as TimerIcon, Zap } from "lucide-react";
import { motion } from "framer-motion";

import Timer from "./Timer.jsx";

function NextMissionCard({ mission, context, isLoading, onComplete }) {
  const task = mission?.task;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className="pixel-panel overflow-hidden p-5"
    >
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-pixel text-[10px] font-black uppercase text-arcade-pink">
            Recommended Mission
          </p>
          <h2 className="neon-text mt-3 font-pixel text-2xl font-black uppercase leading-tight">
            {isLoading ? "Scanning..." : task?.title || "Quest Slot Empty"}
          </h2>
        </div>

        <div className="border border-arcade-blue/50 bg-arcade-blue/10 px-3 py-2 font-pixel text-[10px] uppercase text-arcade-blue">
          Target: {context.targetDifficulty || "medium"}
        </div>
      </div>

      {context.difficultyReason ? (
        <p className="relative mt-4 max-w-2xl text-sm leading-6 text-slate-300">
          {context.difficultyReason}
        </p>
      ) : null}

      {task ? (
        <>
          <div className="relative mt-5 border-l-4 border-arcade-pink bg-ink/70 p-4 shadow-[0_0_22px_rgba(255,79,216,0.12)]">
            <div className="mb-2 flex items-center gap-2 font-pixel text-[10px] uppercase text-arcade-pink">
              <Zap className="h-4 w-4" aria-hidden="true" />
              Why this mission
            </div>
            <p className="text-sm leading-6 text-slate-200">{mission.reason}</p>
          </div>

          <div className="relative mt-5 grid gap-3 sm:grid-cols-3">
            <div className="border border-arcade-pink/40 bg-ink/80 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
                XP
              </div>
              <p className="mt-2 font-pixel text-lg font-black text-white">
                {task.xpReward}
              </p>
            </div>
            <div className="border border-arcade-blue/40 bg-ink/80 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <TimerIcon
                  className="h-4 w-4 text-arcade-blue"
                  aria-hidden="true"
                />
                Time
              </div>
              <p className="mt-2 font-pixel text-lg font-black text-white">
                {task.estimatedMinutes}m
              </p>
            </div>
            <div className="border border-arcade-purple/40 bg-ink/80 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Gauge
                  className="h-4 w-4 text-arcade-purple"
                  aria-hidden="true"
                />
                Difficulty
              </div>
              <p className="mt-2 font-pixel text-lg font-black capitalize text-white">
                {task.difficulty}
              </p>
            </div>
          </div>

          <Timer task={task} onCompleteMission={onComplete} />
        </>
      ) : (
        <div className="relative mt-6 border border-dashed border-arcade-purple/50 bg-ink/60 p-6 text-sm text-slate-400">
          Quest log awaiting entries.
        </div>
      )}
    </motion.section>
  );
}

export default NextMissionCard;
