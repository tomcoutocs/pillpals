"use client";

import type { ProgressPageData } from "@/lib/queries";
import { ProgressChart } from "@/components/pillpal/progress-chart";
import { StreakCounter } from "@/components/pillpal/streak-counter";
import { Progress } from "@/components/ui/progress";
import { Sparkles } from "lucide-react";

export function ProgressShell({ data }: { data: ProgressPageData }) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Progress room
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.02em] text-foreground">
            Momentum you can feel.
          </h1>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            Streaks, weekly adherence, and a soft heatmap — no spreadsheets, just
            gentle accountability.
          </p>
        </div>
        <StreakCounter streak={data.streak} />
      </div>

      <section className="grid gap-4 rounded-[2rem] bg-surface-low/90 p-5 backdrop-blur-xl md:grid-cols-2">
        <div className="rounded-3xl bg-card/80 p-4 shadow-[0_18px_60px_-40px_rgba(24,20,10,0.35)]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Weekly adherence
          </p>
          <p className="mt-2 text-4xl font-bold tracking-tight text-foreground">
            {data.weekPct}
            <span className="text-xl font-semibold text-muted-foreground">%</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Mon–Sun window, based on every scheduled dose this week.
          </p>
        </div>
        <div className="rounded-3xl bg-card/80 p-4 shadow-[0_18px_60px_-40px_rgba(24,20,10,0.35)]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Pet vitality
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Health</span>
              <span className="tabular-nums text-muted-foreground">
                {data.pet.health}%
              </span>
            </div>
            <Progress value={data.pet.health} className="h-2" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Drops slightly after missed days — feed and complete streaks to
              recover.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] bg-card/80 p-5 shadow-[0_24px_90px_-50px_rgba(24,20,10,0.45)] backdrop-blur-xl">
        <ProgressChart days={data.heatmap} todayIso={data.todayIso} />
      </section>

      <section className="flex flex-col gap-3 rounded-[2rem] bg-secondary/15 p-5 text-secondary-foreground backdrop-blur-xl md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-secondary/30 p-2">
            <Sparkles className="size-5" aria-hidden />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Streak freezes</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              You have{" "}
              <span className="font-semibold text-foreground">
                {data.pet.streakFreezes}
              </span>{" "}
              freeze{data.pet.streakFreezes === 1 ? "" : "s"}. In this MVP we
              auto-spend one on a missed day to soften the sting — a manual
              toggle arrives next.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
