import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR =
  "button, a, input, select, textarea, [role='button'], .cursor-interactive";

function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const position = useRef({ x: 0, y: 0 });
  const dotPosition = useRef({ x: 0, y: 0 });
  const ringPosition = useRef({ x: 0, y: 0 });
  const rafId = useRef(null);
  const pressedRef = useRef(false);
  const interactiveRef = useRef(false);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");
    const updateEnabled = () => setEnabled(mediaQuery.matches);

    updateEnabled();
    mediaQuery.addEventListener("change", updateEnabled);

    return () => mediaQuery.removeEventListener("change", updateEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const animate = () => {
      const dotScale = pressedRef.current ? 0.78 : interactiveRef.current ? 1.45 : 1;
      const ringScale = pressedRef.current ? 0.72 : interactiveRef.current ? 1.18 : 1;

      dotPosition.current.x += (position.current.x - dotPosition.current.x) * 0.55;
      dotPosition.current.y += (position.current.y - dotPosition.current.y) * 0.55;
      ringPosition.current.x +=
        (position.current.x - ringPosition.current.x) * 0.18;
      ringPosition.current.y +=
        (position.current.y - ringPosition.current.y) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPosition.current.x}px, ${dotPosition.current.y}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPosition.current.x}px, ${ringPosition.current.y}px, 0) translate(-50%, -50%) scale(${ringScale})`;
      }

      rafId.current = requestAnimationFrame(animate);
    };

    const handlePointerMove = (event) => {
      position.current = { x: event.clientX, y: event.clientY };
      setVisible(true);
      interactiveRef.current = Boolean(event.target.closest(INTERACTIVE_SELECTOR));
      setInteractive(interactiveRef.current);
    };

    const handlePointerOver = (event) => {
      interactiveRef.current = Boolean(event.target.closest(INTERACTIVE_SELECTOR));
      setInteractive(interactiveRef.current);
    };

    const handlePointerLeave = () => setVisible(false);
    const handlePointerDown = () => {
      pressedRef.current = true;
      setPressed(true);
    };
    const handlePointerUp = () => {
      pressedRef.current = false;
      setPressed(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerover", handlePointerOver);
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    rafId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      cancelAnimationFrame(rafId.current);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <>
      <div
        ref={ringRef}
        className={`pointer-events-none fixed left-0 top-0 z-[9999] h-8 w-8 border transition-[width,height,border-color,opacity] duration-150 ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          interactive
            ? "h-11 w-11 border-arcade-pink shadow-[0_0_24px_rgba(255,79,216,0.45)]"
            : "border-arcade-blue shadow-[0_0_18px_rgba(56,248,255,0.35)]"
        } ${pressed ? "opacity-90" : ""}`}
      />
      <div
        ref={dotRef}
        className={`pointer-events-none fixed left-0 top-0 z-[10000] h-2 w-2 bg-arcade-blue shadow-[0_0_16px_rgba(56,248,255,0.9)] transition-[opacity,background-color] duration-150 ${
          visible ? "opacity-100" : "opacity-0"
        } ${interactive ? "bg-arcade-pink" : "bg-arcade-blue"}`}
      />
    </>
  );
}

export default CustomCursor;
