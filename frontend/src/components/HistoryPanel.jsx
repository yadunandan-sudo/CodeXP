import { Clock3 } from "lucide-react";
import { motion } from "framer-motion";

const formatCompletedDate = (dateValue) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateValue));

function HistoryPanel({ tasks }) {
  return (
    <section className="pixel-panel p-5">
      <div className="relative flex items-center justify-between gap-3">
        <h2 className="font-pixel text-sm font-black uppercase text-white">
          Victory Archive
        </h2>
        <p className="font-pixel text-[10px] text-arcade-blue">
          {tasks.length} recent
        </p>
      </div>

      <div className="relative mt-5 grid gap-3">
        {tasks.length === 0 ? (
          <div className="border border-dashed border-arcade-purple/50 bg-ink/60 p-6 text-sm text-slate-400">
            Archive clear.
          </div>
        ) : (
          tasks.map((task) => (
            <motion.article
              key={task._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-arcade-green/30 bg-ink/80 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-pixel text-sm font-black uppercase text-white">
                    {task.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                    <Clock3 className="h-4 w-4" aria-hidden="true" />
                    {formatCompletedDate(task.completedAt)}
                  </div>
                </div>
                <div className="border border-arcade-green/40 bg-arcade-green/10 px-2 py-1 font-pixel text-[10px] font-black text-arcade-green">
                  +{task.xpReward + (task.bonusXp || 0)} XP
                </div>
              </div>
            </motion.article>
          ))
        )}
      </div>
    </section>
  );
}

export default HistoryPanel;
