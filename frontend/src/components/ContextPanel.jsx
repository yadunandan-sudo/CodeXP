import { RefreshCw } from "lucide-react";

const energyOptions = ["low", "medium", "high"];

function ContextPanel({ context, onChange, onRecommend, isLoading }) {
  const signals = context.behaviorSignals;

  const updateContext = (field, value) => {
    onChange((current) => ({
      ...current,
      [field]: value,
    }));
  };

  return (
    <section className="pixel-panel p-5">
      <div className="relative flex items-center justify-between gap-3">
        <h2 className="font-pixel text-sm font-black uppercase text-white">
          Find Next Mission
        </h2>
        <button
          type="button"
          onClick={onRecommend}
          disabled={isLoading}
          className="game-button inline-flex h-9 items-center gap-2 px-3 font-pixel text-[10px] font-black transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Recommend
        </button>
      </div>

      <div className="relative mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
          Energy
          <select
            value={context.energyLevel}
            onChange={(event) => updateContext("energyLevel", event.target.value)}
            className="game-input h-11 px-3 text-sm capitalize"
          >
            {energyOptions.map((option) => (
              <option key={option} value={option}>
                {option[0].toUpperCase() + option.slice(1)}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
          Available Time
          <input
            type="number"
            min="5"
            max="480"
            value={context.timeAvailable}
            onChange={(event) =>
              updateContext("timeAvailable", Number(event.target.value))
            }
            className="game-input h-11 px-3 text-sm"
          />
        </label>
      </div>

      {signals ? (
        <div className="relative mt-5 grid grid-cols-2 gap-3 text-xs text-slate-400">
          <div className="border border-arcade-purple/40 bg-ink/80 p-3">
            <p>Recent</p>
            <p className="mt-1 font-pixel text-base font-black text-white">
              {signals.recentCompletions}
            </p>
          </div>
          <div className="border border-arcade-purple/40 bg-ink/80 p-3">
            <p>Streak</p>
            <p className="mt-1 font-pixel text-base font-black text-white">
              {signals.streak}d
            </p>
          </div>
          <div className="border border-arcade-purple/40 bg-ink/80 p-3">
            <p>Hard Done</p>
            <p className="mt-1 font-pixel text-base font-black text-white">
              {signals.hardCompletions}
            </p>
          </div>
          <div className="border border-arcade-purple/40 bg-ink/80 p-3">
            <p>Avg Diff</p>
            <p className="mt-1 font-pixel text-base font-black text-white">
              {signals.averageDifficulty}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default ContextPanel;
