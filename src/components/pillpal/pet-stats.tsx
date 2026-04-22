"use client";

import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function StatBubbleRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "gold" | "azure" | "mint";
}) {
  const filled = Math.max(0, Math.min(10, Math.round(value / 10)));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-foreground/80">{label}</p>
        <p className="text-xs font-medium tabular-nums text-muted-foreground">
          {value}%
        </p>
      </div>
      <div className="flex items-center gap-1">
        {Array.from({ length: 10 }).map((_, i) => (
          <motion.span
            key={i}
            className={
              i < filled
                ? tone === "gold"
                  ? "h-3 w-3 rounded-full bg-primary"
                  : tone === "azure"
                    ? "h-3 w-3 rounded-full bg-secondary"
                    : "h-3 w-3 rounded-full bg-tertiary"
                : "h-3 w-3 rounded-full bg-muted"
            }
            initial={false}
            animate={{ scale: i < filled ? [1, 1.15, 1] : 1 }}
            transition={{
              delay: i * 0.03,
              type: "tween",
              duration: 0.45,
              times: [0, 0.42, 1],
              ease: ["easeOut", "easeInOut"],
            }}
          />
        ))}
      </div>
      {/* Linear bar for quick scanning (product spec), styled softly per DESIGN.md */}
      <Progress
        value={value}
        className="h-2 rounded-full bg-muted [&>div]:rounded-full"
      />
    </div>
  );
}

export function PetStats({
  hunger,
  happiness,
  health,
  level,
  xp,
  variant = "card",
}: {
  hunger: number;
  happiness: number;
  health: number;
  level: number;
  xp: number;
  /** `plain`: no outer panel — use inside a parent card with the pet. */
  variant?: "card" | "plain";
}) {
  return (
    <div
      className={cn(
        "grid min-w-0 gap-5",
        variant === "card" &&
          "rounded-3xl bg-card/80 p-5 shadow-[0_24px_80px_-40px_rgba(24,20,10,0.35)] backdrop-blur-xl",
        variant === "plain" && "pt-1",
      )}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Level
          </p>
          <p className="text-4xl font-bold tracking-tight text-foreground">
            {level}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            XP to next
          </p>
          <p className="text-lg font-semibold tabular-nums text-foreground">
            {xp}
            <span className="text-sm font-medium text-muted-foreground"> / 100</span>
          </p>
        </div>
      </div>
      <StatBubbleRow label="Hunger" value={hunger} tone="gold" />
      <StatBubbleRow label="Happiness" value={happiness} tone="azure" />
      <StatBubbleRow label="Health" value={health} tone="mint" />
    </div>
  );
}
