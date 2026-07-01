import { createContext, useCallback, useContext, useMemo } from "react";

import { createGameAudioEngine } from "../utils/sound.js";

const GameAudioContext = createContext(null);

export function GameAudioProvider({ children }) {
  const engine = useMemo(() => createGameAudioEngine(), []);

  const playSound = useCallback(
    (soundName) => {
      engine.play(soundName);
    },
    [engine],
  );

  const primeAudio = useCallback(() => {
    engine.prime();
  }, [engine]);

  const value = useMemo(() => ({ playSound, primeAudio }), [playSound, primeAudio]);

  return <GameAudioContext.Provider value={value}>{children}</GameAudioContext.Provider>;
}

export const useGameAudio = () => {
  const context = useContext(GameAudioContext);

  if (!context) {
    throw new Error("useGameAudio must be used inside GameAudioProvider");
  }

  return context;
};
