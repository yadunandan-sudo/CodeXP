import { useEffect, useRef } from "react";

import { useGameAudio } from "../context/GameAudioContext.jsx";

const INTERACTIVE_SELECTOR =
  "button, a, input, select, textarea, [role='button'], .cursor-interactive";

const isDisabled = (element) =>
  element?.disabled || element?.getAttribute("aria-disabled") === "true";

function InteractionAudioLayer() {
  const { playSound, primeAudio } = useGameAudio();
  const hoveredElement = useRef(null);

  useEffect(() => {
    const handlePointerOver = (event) => {
      const target = event.target.closest(INTERACTIVE_SELECTOR);

      if (!target || target === hoveredElement.current || isDisabled(target)) {
        return;
      }

      hoveredElement.current = target;
      playSound("hover");
    };

    const handlePointerOut = (event) => {
      if (!hoveredElement.current) {
        return;
      }

      if (!event.relatedTarget || !hoveredElement.current.contains(event.relatedTarget)) {
        hoveredElement.current = null;
      }
    };

    const handleClick = (event) => {
      const target = event.target.closest(INTERACTIVE_SELECTOR);

      if (!target || isDisabled(target)) {
        return;
      }

      primeAudio();
      playSound("click");
    };

    window.addEventListener("pointerover", handlePointerOver);
    window.addEventListener("pointerout", handlePointerOut);
    window.addEventListener("click", handleClick, true);

    return () => {
      window.removeEventListener("pointerover", handlePointerOver);
      window.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("click", handleClick, true);
    };
  }, [playSound, primeAudio]);

  return null;
}

export default InteractionAudioLayer;
