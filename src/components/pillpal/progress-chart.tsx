"use client";

import type { HeatmapDay } from "@/lib/queries";
import type { DayCompletionStatus } from "@/lib/daily";
import { cn } from "@/lib/utils";

function cellColor(status: DayCompletionStatus) {
  if (status === "completed") return "bg-tertiary/85";
  if (status === "missed") return "bg-destructive/70";
  if (status === "empty") return "bg-muted/35";
  return "bg-muted/60";
}

export function ProgressChart({
  days,
  todayIso,
}: {
  days: HeatmapDay[];
  todayIso: string;
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Last 28 days
        </p>
        <p className="text-lg font-bold tracking-tight text-foreground">
          Adherence heatmap
        </p>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => (
          <div
            key={d.date}
            title={`${d.date} · ${d.status}`}
            className={cn(
              "aspect-square rounded-2xl transition-transform hover:scale-[1.03]",
              cellColor(d.status),
              d.date === todayIso &&
                "ring-2 ring-primary/40 ring-offset-2 ring-offset-background",
            )}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-tertiary/85" /> Complete
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-muted/60" /> Pending
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-destructive/70" /> Missed
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-muted/35" /> Rest day
        </span>
      </div>
    </div>
  );
}
