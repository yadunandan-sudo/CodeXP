import { useCallback, useEffect, useRef, useState } from "react";

export const useTimer = ({ durationSeconds, onExpire } = {}) => {
  const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds || 0);
  const [status, setStatus] = useState("idle");
  const endAtRef = useRef(null);
  const intervalRef = useRef(null);
  const onExpireRef = useRef(onExpire);
  const durationRef = useRef(durationSeconds || 0);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    const nextRemaining = Math.max(
      0,
      Math.ceil((endAtRef.current - Date.now()) / 1000)
    );

    setRemainingSeconds(nextRemaining);

    if (nextRemaining <= 0) {
      clearTimer();
      setStatus("expired");
      onExpireRef.current?.();
    }
  }, [clearTimer]);

  const start = useCallback(() => {
    clearTimer();
    setStatus("running");
    endAtRef.current = Date.now() + Math.max(remainingSeconds, 1) * 1000;
    intervalRef.current = setInterval(tick, 250);
  }, [clearTimer, remainingSeconds, tick]);

  const pause = useCallback(() => {
    if (status !== "running") {
      return;
    }

    tick();
    clearTimer();
    setStatus("paused");
  }, [clearTimer, status, tick]);

  const reset = useCallback(
    (nextDurationSeconds = durationRef.current) => {
      clearTimer();
      durationRef.current = nextDurationSeconds;
      setRemainingSeconds(nextDurationSeconds);
      setStatus("idle");
      endAtRef.current = null;
    },
    [clearTimer]
  );

  const setDuration = useCallback(
    (nextDurationSeconds) => {
      if (status === "running") {
        return;
      }

      reset(nextDurationSeconds);
    },
    [reset, status]
  );

  useEffect(() => {
    reset(durationSeconds || 0);
  }, [durationSeconds, reset]);

  useEffect(() => clearTimer, [clearTimer]);

  return {
    remainingSeconds,
    status,
    isRunning: status === "running",
    isPaused: status === "paused",
    isExpired: status === "expired",
    progress:
      durationRef.current > 0
        ? ((durationRef.current - remainingSeconds) / durationRef.current) * 100
        : 0,
    start,
    pause,
    reset,
    setDuration,
  };
};
