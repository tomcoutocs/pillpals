"use client";

import { bumpPetLevelTestAction } from "@/app/actions/debug-actions";
import type { HomePageData } from "@/lib/queries";
import { PetAvatar } from "@/components/pillpal/pet-avatar";
import { PetStats } from "@/components/pillpal/pet-stats";
import { WeeklyTracker } from "@/components/pillpal/weekly-tracker";
import { FeedButton } from "@/components/pillpal/feed-button";
import { StreakCounter } from "@/components/pillpal/streak-counter";
import { ReminderStub } from "@/components/pillpal/reminder-stub";
import { XpPopupsLayer } from "@/components/pillpal/xp-popups";
import { Button } from "@/components/ui/button";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

const isDev = process.env.NODE_ENV === "development";

function DevLevelBump() {
  const router = useRouter();
  const [pending, start] = useTransition();
  if (!isDev) return null;
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="w-full rounded-full border-dashed text-xs text-muted-foreground"
      disabled={pending}
      onClick={() => {
        start(async () => {
          try {
            await bumpPetLevelTestAction();
            router.refresh();
            toast.success("Level +1 (dev)");
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Could not bump level");
          }
        });
      }}
    >
      Dev: +1 level
    </Button>
  );
}

export function HomeShell({ data }: { data: HomePageData }) {
  const feedingBurst = usePillPalUiStore((s) => s.feedingBurst);

  const greeting = data.user?.name?.split(" ")[0] ?? "friend";

  return (
    <div className="relative mx-auto max-w-5xl space-y-8 px-4 pb-28 pt-6">
      <XpPopupsLayer />

      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Hello {greeting}
        </p>
        <h1 className="text-4xl font-bold tracking-[-0.02em] text-foreground">
          Today’s care,{" "}
          <span className="text-primary">playfully</span> done.
        </h1>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Check doses, earn XP, and keep your pal glowing — soft surfaces, no
          clinic vibes.
        </p>
      </div>

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-surface-low to-surface px-4 pb-6 pt-6 shadow-[0_30px_120px_-60px_rgba(24,20,10,0.55)]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-stretch">
          <div className="relative min-h-0 min-w-0 shrink-0 md:w-[min(100%,20rem)] lg:w-[22rem] xl:w-[24rem]">
            <div className="relative h-full overflow-hidden rounded-[1.75rem] bg-card/85 px-5 pb-5 pt-9 shadow-[0_24px_80px_-40px_rgba(24,20,10,0.35)] backdrop-blur-xl sm:pt-11">
              <div className="pointer-events-auto absolute right-4 top-4 z-20 sm:right-5 sm:top-5">
                <StreakCounter streak={data.streak} />
              </div>
              <div className="flex min-h-0 flex-col items-stretch gap-8 sm:gap-10">
                <PetAvatar
                  stage={data.stage}
                  mood={data.mood}
                  feedingBurst={feedingBurst}
                  streakGlow={data.streak > 0}
                />
                <PetStats
                  variant="plain"
                  hunger={data.pet.hunger}
                  happiness={data.pet.happiness}
                  health={data.pet.health}
                  level={data.pet.level}
                  xp={data.pet.xp}
                />
                <DevLevelBump />
              </div>
            </div>
          </div>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5 rounded-[1.75rem] bg-card/85 p-5 shadow-[0_24px_80px_-40px_rgba(24,20,10,0.35)] backdrop-blur-xl">
            <WeeklyTracker week={data.week} todayIso={data.todayIso} />

            <div className="border-t border-border/30 pt-5">
              <p className="mb-3 text-center text-xs text-muted-foreground">
                When every dose today is fed, treat your pal to a big meal.
              </p>
              <FeedButton
                canFeed={data.canFeed}
                disabledReason={
                  data.allTodayComplete && !data.canFeed
                    ? "You already fed your pal today — come back tomorrow."
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      </section>

      <ReminderStub />

      <p className="text-center text-xs text-muted-foreground">
        Streak freezes:{" "}
        <span className="font-semibold text-foreground">
          {data.pet.streakFreezes}
        </span>{" "}
        — auto-used on missed days in this MVP (see Progress for the story).
      </p>
    </div>
  );
}
