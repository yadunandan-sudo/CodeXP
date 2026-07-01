import { BrainCircuit, Crosshair } from "lucide-react";
import { motion } from "framer-motion";

const breakdownMax = {
  energyFit: 30,
  timeFit: 30,
  difficultyFit: 20,
  xpEfficiency: 15,
  freshness: 7,
};

const getFactorPercent = (factor) => {
  const max = breakdownMax[factor.key] || 30;
  return Math.max(0, Math.min((factor.value / max) * 100, 100));
};

function RecommendationDeck({ deck, strategy, activeMissionId, onFocusMission }) {
  return (
    <section className="pixel-panel p-5">
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-pixel text-[10px] uppercase text-arcade-blue">
            <BrainCircuit className="h-4 w-4" aria-hidden="true" />
            Recommendation Engine
          </div>
          <h2 className="mt-2 font-pixel text-lg font-black uppercase text-white">
            Mission Oracle
          </h2>
        </div>
        {strategy ? (
          <div className="border border-arcade-pink/50 bg-arcade-pink/10 px-3 py-2 font-pixel text-[10px] uppercase text-arcade-pink">
            {strategy.label}
          </div>
        ) : null}
      </div>

      {strategy ? (
        <div className="relative mt-4 border-l-4 border-arcade-blue bg-ink/70 p-4">
          <p className="text-sm leading-6 text-slate-200">{strategy.summary}</p>
          <p className="mt-2 font-pixel text-[10px] uppercase text-arcade-blue">
            {strategy.nextAction}
          </p>
        </div>
      ) : null}

      <div className="relative mt-5 grid gap-3">
        {deck.length === 0 ? (
          <div className="border border-dashed border-arcade-purple/50 bg-ink/60 p-6 text-sm text-slate-400">
            Add active tasks to generate ranked recommendations.
          </div>
        ) : (
          deck.map((item, index) => {
            const isActive = item.task._id === activeMissionId;

            return (
              <motion.article
                key={item.task._id}
                layout
                whileHover={{ x: 4, scale: 1.01 }}
                className={`border bg-ink/80 p-4 ${
                  isActive
                    ? "border-arcade-pink shadow-[0_0_24px_rgba(255,79,216,0.2)]"
                    : "border-arcade-purple/40"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-pixel text-[10px] uppercase text-arcade-blue">
                      Rank #{index + 1}
                    </p>
                    <h3 className="mt-1 truncate font-pixel text-sm font-black uppercase text-white">
                      {item.task.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {item.reason}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-pixel text-2xl font-black text-arcade-pink">
                      {item.matchPercent}%
                    </p>
                    <p className="font-pixel text-[10px] uppercase text-slate-400">
                      match
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2">
                  {item.topFactors.map((factor) => (
                    <div key={factor.key}>
                      <div className="mb-1 flex justify-between font-pixel text-[10px] uppercase text-slate-400">
                        <span>{factor.label}</span>
                        <span>{factor.value}</span>
                      </div>
                      <div className="h-2 border border-arcade-blue/30 bg-ink">
                        <div
                          className="h-full bg-gradient-to-r from-arcade-blue to-arcade-pink"
                          style={{ width: `${getFactorPercent(factor)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {!isActive ? (
                  <button
                    type="button"
                    onClick={() => onFocusMission(item)}
                    className="mt-4 inline-flex h-9 items-center gap-2 border border-arcade-blue/50 bg-arcade-blue/10 px-3 font-pixel text-[10px] font-black uppercase text-arcade-blue transition hover:border-arcade-pink hover:text-arcade-pink"
                  >
                    <Crosshair className="h-4 w-4" aria-hidden="true" />
                    Focus This
                  </button>
                ) : (
                  <p className="mt-4 font-pixel text-[10px] uppercase text-arcade-pink">
                    Active recommendation
                  </p>
                )}
              </motion.article>
            );
          })
        )}
      </div>
    </section>
  );
}

export default RecommendationDeck;
