import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const INTERACTIVE_SELECTOR =
  "button, a, [role='button'], .cursor-interactive";

const particleOffsets = [
  [-18, -18],
  [0, -24],
  [18, -18],
  [22, 4],
  [-22, 4],
  [0, 22],
];

function ClickParticles() {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    const handleClick = (event) => {
      const target = event.target.closest(INTERACTIVE_SELECTOR);

      if (!target || target.disabled) {
        return;
      }

      const id = crypto.randomUUID();
      setBursts((current) => [
        ...current,
        {
          id,
          x: event.clientX,
          y: event.clientY,
        },
      ]);

      window.setTimeout(() => {
        setBursts((current) => current.filter((burst) => burst.id !== id));
      }, 650);
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9998]">
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            className="absolute left-0 top-0"
            style={{ transform: `translate(${burst.x}px, ${burst.y}px)` }}
          >
            {particleOffsets.map(([x, y], index) => (
              <motion.span
                key={`${burst.id}-${x}-${y}`}
                className="absolute h-1.5 w-1.5 bg-arcade-blue shadow-[0_0_12px_currentColor]"
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x,
                  y,
                  opacity: 0,
                  scale: index % 2 === 0 ? 1.5 : 1,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                style={{
                  color: index % 2 === 0 ? "#38f8ff" : "#ff4fd8",
                  backgroundColor: index % 2 === 0 ? "#38f8ff" : "#ff4fd8",
                }}
              />
            ))}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default ClickParticles;
