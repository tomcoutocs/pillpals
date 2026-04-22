"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";

export function StreakCounter({ streak }: { streak: number }) {
  return (
    <motion.div
      layout
      className="inline-flex items-center gap-2 rounded-full bg-secondary/25 px-4 py-2 text-secondary-foreground shadow-[0_14px_50px_-30px_rgba(40,90,160,0.45)]"
    >
      <Flame className="size-5 text-primary" aria-hidden />
      <div className="leading-tight">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Streak
        </p>
        <p className="text-lg font-bold tabular-nums tracking-tight">
          {streak} day{streak === 1 ? "" : "s"}
        </p>
      </div>
    </motion.div>
  );
}
