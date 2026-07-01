import { Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

import { useGameAudio } from "../context/GameAudioContext.jsx";
import { useTimer } from "../hooks/useTimer.js";

const difficultyRanges = {
  easy: [10, 15],
  medium: [20, 30],
  hard: [40, 60],
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const getRecommendedMissionMinutes = (task) => {
  const [min, max] = difficultyRanges[task?.difficulty] || difficultyRanges.medium;
  const taskMinutes = Number(task?.estimatedMinutes || min);

  return clamp(taskMinutes, min, max);
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
};

function Timer({ task, onCompleteMission }) {
  const recommendedMinutes = useMemo(
    () => getRecommendedMissionMinutes(task),
    [task]
  );
  const [durationMinutes, setDurationMinutes] = useState(recommendedMinutes);
  const [missionStarted, setMissionStarted] = useState(false);
  const [missionExpired, setMissionExpired] = useState(false);
  const [missionCompleted, setMissionCompleted] = useState(false);
  const [rewardMessage, setRewardMessage] = useState("");
  const { playSound } = useGameAudio();
  const lastTickRef = useRef(null);

  const timer = useTimer({
    durationSeconds: durationMinutes * 60,
    onExpire: () => {
      setMissionExpired(true);
      setRewardMessage("Timer ended. Finish now for +5 bonus XP.");
      playSound("tick");
    },
  });

  const lowTime = timer.isRunning && timer.remainingSeconds <= 10;
  const timerComplete = timer.isExpired || missionExpired;

  useEffect(() => {
    setDurationMinutes(recommendedMinutes);
    setMissionStarted(false);
    setMissionExpired(false);
    setMissionCompleted(false);
    setRewardMessage("");
    lastTickRef.current = null;
  }, [recommendedMinutes, task?._id]);

  useEffect(() => {
    if (!lowTime || timer.remainingSeconds === lastTickRef.current) {
      return;
    }

    lastTickRef.current = timer.remainingSeconds;
    playSound("tick");
  }, [lowTime, playSound, timer.remainingSeconds]);

  const handleDurationChange = (event) => {
    const nextMinutes = clamp(Number(event.target.value || 1), 1, 180);
    setDurationMinutes(nextMinutes);
    timer.setDuration(nextMinutes * 60);
    setMissionExpired(false);
    setMissionCompleted(false);
    setRewardMessage("");
  };

  const handleStart = () => {
    if (missionCompleted) return;

    setMissionStarted(true);
    setRewardMessage("");
    timer.start();
  };

  const handlePause = () => {
    timer.pause();
  };

  const handleReset = () => {
    setMissionStarted(false);
    setMissionExpired(false);
    setMissionCompleted(false);
    setRewardMessage("");
    timer.reset(durationMinutes * 60);
  };

  const handleFinish = () => {
    if (!missionStarted || missionCompleted) return;

    const bonusXp = timerComplete ? 5 : 10;
    setRewardMessage(`Mission Complete! +${task.xpReward + bonusXp} XP`);
    timer.pause();
    setMissionCompleted(true);
    onCompleteMission(task._id, bonusXp);
  };

  const progress = clamp(timer.progress, 0, 100);

  return (
    <motion.div
      layout
      className={`relative mt-5 border p-4 ${
        missionStarted
          ? "border-arcade-pink/70 bg-arcade-pink/10 shadow-[0_0_28px_rgba(255,79,216,0.18)]"
          : "border-arcade-blue/40 bg-ink/70"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-pixel text-[10px] uppercase text-arcade-blue">
            Mission Timer
          </p>
          <motion.p
            animate={lowTime ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={lowTime ? { repeat: Infinity, duration: 0.6 } : {}}
            className={`mt-2 font-pixel text-4xl font-black ${
              lowTime ? "text-arcade-red" : "text-white"
            }`}
          >
            {formatTime(timer.remainingSeconds)}
          </motion.p>
        </div>

        <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
          Manual Time
          <input
            type="number"
            min="1"
            max="180"
            value={durationMinutes}
            disabled={timer.isRunning}
            onChange={handleDurationChange}
            className="game-input h-10 w-24 px-3 text-sm disabled:opacity-50"
          />
        </label>
      </div>

      <div className="mt-4 h-4 border border-arcade-blue/50 bg-ink">
        <motion.div
          className="h-full bg-gradient-to-r from-arcade-blue via-arcade-purple to-arcade-pink shadow-[0_0_22px_rgba(255,79,216,0.55)]"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <motion.button
          type="button"
          onClick={handleStart}
          disabled={timer.isRunning || missionCompleted}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="game-button inline-flex h-10 items-center gap-2 px-3 font-pixel text-[10px] font-black uppercase disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          Start Mission
        </motion.button>
        <motion.button
          type="button"
          onClick={handlePause}
          disabled={!timer.isRunning}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex h-10 items-center gap-2 border border-arcade-purple/50 bg-arcade-purple/10 px-3 font-pixel text-[10px] font-black uppercase text-arcade-purple disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Pause className="h-4 w-4" aria-hidden="true" />
          Pause
        </motion.button>
        <motion.button
          type="button"
          onClick={handleReset}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex h-10 items-center gap-2 border border-arcade-blue/50 bg-arcade-blue/10 px-3 font-pixel text-[10px] font-black uppercase text-arcade-blue"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </motion.button>
        <motion.button
          type="button"
          onClick={handleFinish}
          disabled={!missionStarted || missionCompleted}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex h-10 items-center gap-2 border border-arcade-green/60 bg-arcade-green/10 px-3 font-pixel text-[10px] font-black uppercase text-arcade-green disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trophy className="h-4 w-4" aria-hidden="true" />
          Complete Mission
        </motion.button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 font-pixel text-[10px] uppercase">
        <span className="border border-arcade-blue/40 bg-arcade-blue/10 px-2 py-1 text-arcade-blue">
          Recommended {recommendedMinutes}m
        </span>
        {missionStarted ? (
          <span className="border border-arcade-pink/40 bg-arcade-pink/10 px-2 py-1 text-arcade-pink">
            Mission in Progress
          </span>
        ) : null}
        <span className="border border-arcade-green/40 bg-arcade-green/10 px-2 py-1 text-arcade-green">
          +10 on time / +5 late
        </span>
      </div>

      {rewardMessage ? (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 font-pixel text-xs font-black uppercase text-arcade-green"
        >
          {rewardMessage}
        </motion.p>
      ) : null}
    </motion.div>
  );
}

export default Timer;
