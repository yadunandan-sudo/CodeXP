import { Plus, ScrollText } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

const initialForm = {
  title: "",
  description: "",
  difficulty: "medium",
  xpReward: 50,
  estimatedMinutes: 30,
  energyRequired: "medium",
};

const difficultyDefaults = {
  easy: {
    xpReward: 25,
    estimatedMinutes: 15,
    energyRequired: "low",
  },
  medium: {
    xpReward: 50,
    estimatedMinutes: 30,
    energyRequired: "medium",
  },
  hard: {
    xpReward: 100,
    estimatedMinutes: 60,
    energyRequired: "high",
  },
};

function TaskForm({ onCreate, isSubmitting }) {
  const [form, setForm] = useState(initialForm);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      ...(field === "difficulty" ? difficultyDefaults[value] : {}),
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    await onCreate({
      ...form,
      xpReward: Number(form.xpReward),
      estimatedMinutes: Number(form.estimatedMinutes),
    });

    setForm(initialForm);
  };

  return (
    <section className="pixel-panel p-5">
      <div className="relative flex items-center gap-2">
        <ScrollText className="h-4 w-4 text-arcade-pink" aria-hidden="true" />
        <h2 className="font-pixel text-sm font-black uppercase text-white">
          Create Task
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="relative mt-5 grid gap-4">
        <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
          Task Name
          <input
            required
            minLength="2"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            className="game-input h-11 px-3 text-sm normal-case"
          />
        </label>

        <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
          Notes
          <textarea
            rows="3"
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            className="game-input resize-none px-3 py-2 text-sm normal-case"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
            Difficulty
            <select
              value={form.difficulty}
              onChange={(event) => updateField("difficulty", event.target.value)}
              className="game-input h-11 px-3 text-sm capitalize"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>

          <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
            XP
            <input
              type="number"
              min="1"
              max="1000"
              value={form.xpReward}
              onChange={(event) => updateField("xpReward", event.target.value)}
              className="game-input h-11 px-3 text-sm"
            />
          </label>

          <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
            Minutes
            <input
              type="number"
              min="5"
              max="480"
              value={form.estimatedMinutes}
              onChange={(event) =>
                updateField("estimatedMinutes", event.target.value)
              }
              className="game-input h-11 px-3 text-sm"
            />
          </label>
        </div>

        <label className="grid gap-2 font-pixel text-[10px] uppercase text-slate-300">
          Energy Required
          <select
            value={form.energyRequired}
            onChange={(event) =>
              updateField("energyRequired", event.target.value)
            }
            className="game-input h-11 px-3 text-sm capitalize"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          className="game-button inline-flex h-11 items-center justify-center gap-2 px-4 font-pixel text-[11px] font-black uppercase disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Task
        </motion.button>
      </form>
    </section>
  );
}

export default TaskForm;
