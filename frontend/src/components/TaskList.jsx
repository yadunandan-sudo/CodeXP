import { Timer, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

const questIcons = ["⚔", "🧠", "📚", "◆", "✦"];

function TaskList({ tasks, onStartMission, onDelete }) {
  return (
    <section className="pixel-panel p-5">
      <div className="relative flex items-center justify-between gap-3">
        <h2 className="font-pixel text-sm font-black uppercase text-white">
          Quest Log
        </h2>
        <p className="font-pixel text-[10px] text-arcade-blue">
          {tasks.length} active
        </p>
      </div>

      <div className="relative mt-5 grid gap-3">
        {tasks.length === 0 ? (
          <div className="border border-dashed border-arcade-purple/50 bg-ink/60 p-6 text-sm text-slate-400">
            No active quests.
          </div>
        ) : (
          tasks.map((task, index) => (
            <motion.article
              key={task._id}
              layout
              whileHover={{ x: 6, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="group border border-arcade-purple/40 bg-ink/80 p-4 shadow-[0_0_18px_rgba(155,92,255,0.08)] transition hover:border-arcade-pink/70 hover:shadow-[0_0_26px_rgba(255,79,216,0.18)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-arcade-blue/50 bg-arcade-blue/10 text-xl shadow-[0_0_16px_rgba(56,248,255,0.14)]">
                    {questIcons[index % questIcons.length]}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-pixel text-sm font-black uppercase text-white">
                      {task.title}
                    </h3>
                    {task.description ? (
                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {task.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartMission(task)}
                    className="inline-flex h-9 w-9 items-center justify-center border border-arcade-blue/50 text-arcade-blue transition hover:bg-arcade-blue/10 hover:shadow-[0_0_18px_rgba(56,248,255,0.25)]"
                    aria-label={`Enter ${task.title}`}
                    title="Enter mission"
                  >
                    <Timer className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(task._id)}
                    className="inline-flex h-9 w-9 items-center justify-center border border-arcade-red/50 text-arcade-red transition hover:bg-arcade-red/10 hover:shadow-[0_0_18px_rgba(255,92,138,0.25)]"
                    aria-label={`Delete ${task.title}`}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 font-pixel text-[10px] text-slate-200">
                <span className="border border-arcade-purple/40 bg-arcade-purple/10 px-2 py-1 capitalize">
                  {task.difficulty}
                </span>
                <span className="border border-arcade-pink/40 bg-arcade-pink/10 px-2 py-1">
                  {task.xpReward} XP
                </span>
                <span className="border border-arcade-blue/40 bg-arcade-blue/10 px-2 py-1">
                  {task.estimatedMinutes}m
                </span>
                <span className="border border-arcade-green/40 bg-arcade-green/10 px-2 py-1 capitalize">
                  {task.energyRequired} energy
                </span>
              </div>
            </motion.article>
          ))
        )}
      </div>
    </section>
  );
}

export default TaskList;
