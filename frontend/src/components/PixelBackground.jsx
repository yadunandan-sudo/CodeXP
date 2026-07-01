const pixels = [
  { left: "8%", top: "18%", color: "#38f8ff", delay: "0s" },
  { left: "18%", top: "74%", color: "#ff4fd8", delay: "1.2s" },
  { left: "36%", top: "12%", color: "#9b5cff", delay: "0.4s" },
  { left: "58%", top: "82%", color: "#38f8ff", delay: "1.8s" },
  { left: "74%", top: "20%", color: "#ff4fd8", delay: "0.9s" },
  { left: "88%", top: "66%", color: "#3dff9f", delay: "1.5s" },
  { left: "44%", top: "52%", color: "#ffd166", delay: "2.1s" },
];

function PixelBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(56,248,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(155,92,255,0.12) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          animation: "grid-drift 18s linear infinite",
          maskImage:
            "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
        }}
      />

      <div className="absolute inset-x-0 bottom-0 h-36 opacity-70">
        <div className="absolute bottom-0 left-0 h-16 w-full bg-[#101032]" />
        <div className="absolute bottom-16 left-[6%] h-8 w-16 bg-[#1b1b4d]" />
        <div className="absolute bottom-16 left-[18%] h-12 w-24 bg-[#161648]" />
        <div className="absolute bottom-16 left-[42%] h-10 w-20 bg-[#1d1d55]" />
        <div className="absolute bottom-16 right-[14%] h-14 w-28 bg-[#161648]" />
        <div className="absolute bottom-0 h-1 w-full bg-arcade-blue/70 shadow-[0_0_22px_rgba(56,248,255,0.8)]" />
      </div>

      {pixels.map((pixel) => (
        <span
          key={`${pixel.left}-${pixel.top}`}
          className="absolute h-2 w-2 shadow-[0_0_16px_currentColor]"
          style={{
            left: pixel.left,
            top: pixel.top,
            color: pixel.color,
            backgroundColor: pixel.color,
            animation: `float-pixel 3.5s ease-in-out infinite ${pixel.delay}`,
          }}
        />
      ))}
    </div>
  );
}

export default PixelBackground;
