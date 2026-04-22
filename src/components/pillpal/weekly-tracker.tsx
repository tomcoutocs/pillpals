"use client";

import { toggleDailyLog } from "@/app/actions/pill-actions";
import { Button } from "@/components/ui/button";
import type { WeekDayVM, WeekPillVM } from "@/lib/queries";
import { PET_PILL_CHECK_XP } from "@/lib/pet-logic";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useOptimistic,
  useState,
  useTransition,
} from "react";
import { toast } from "sonner";

function tone(status: WeekDayVM["status"], isOpen: boolean) {
  if (status === "completed")
    return isOpen
      ? "bg-tertiary text-tertiary-foreground shadow-[0_12px_40px_-18px_rgba(34,120,90,0.55)]"
      : "bg-tertiary/85 text-tertiary-foreground";
  if (status === "missed")
    return isOpen
      ? "bg-destructive/90 text-destructive-foreground"
      : "bg-destructive/75 text-destructive-foreground";
  if (status === "empty") return "bg-muted text-muted-foreground";
  return isOpen
    ? "bg-muted text-foreground"
    : "bg-muted/70 text-muted-foreground";
}

function DoseFeedRow({
  dayIso,
  todayIso,
  pill,
}: {
  dayIso: string;
  todayIso: string;
  pill: WeekPillVM;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const pushXp = usePillPalUiStore((s) => s.pushXpPopup);
  const isFuture = dayIso > todayIso;
  const [optimisticTaken, setOptimisticTaken] = useOptimistic(
    pill.taken,
    (_current, next: boolean) => next,
  );

  const feed = (taken: boolean) => {
    if (!pill.logId) return;
    startTransition(() => {
      setOptimisticTaken(taken);
    });
    if (taken) {
      pushXp(PET_PILL_CHECK_XP);
      toast.success("Your pal got that dose.", { duration: 1600 });
    }
    start(async () => {
      try {
        await toggleDailyLog(pill.logId!, taken);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not update");
        router.refresh();
      }
    });
  };

  if (!pill.logId) {
    return (
      <div className="rounded-2xl bg-muted/40 px-3 py-3 text-sm text-muted-foreground">
        Preparing log for <span className="font-medium text-foreground">{pill.name}</span>…
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-card/80 px-3 py-3 shadow-[0_12px_40px_-32px_rgba(24,20,10,0.4)] sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{pill.name}</p>
        <p className="text-sm text-muted-foreground">
          {pill.dosage} · <span className="font-medium">{pill.time}</span>
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {isFuture ? (
          <Button type="button" variant="secondary" size="sm" className="rounded-full" disabled>
            Scheduled
          </Button>
        ) : optimisticTaken ? (
          <>
            <span className="rounded-full bg-tertiary/20 px-3 py-1.5 text-xs font-semibold text-tertiary-foreground">
              Fed ✓
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground"
              disabled={pending}
              onClick={() => feed(false)}
            >
              Undo
            </Button>
          </>
        ) : (
          <Button
            type="button"
            size="sm"
            className="rounded-full bg-gradient-to-b from-primary to-primary/80 font-semibold shadow-[0_14px_40px_-24px_rgba(120,90,20,0.7)]"
            disabled={pending}
            onClick={() => feed(true)}
          >
            Feed pal
          </Button>
        )}
      </div>
    </div>
  );
}

export function WeeklyTracker({
  week,
  todayIso,
}: {
  week: WeekDayVM[];
  todayIso: string;
}) {
  const [openIso, setOpenIso] = useState<string | null>(todayIso);

  const toggleDay = (iso: string) => {
    setOpenIso((cur) => (cur === iso ? null : iso));
  };

  const selected = openIso ? week.find((d) => d.date === openIso) : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            This week
          </p>
          <p className="text-lg font-bold tracking-tight text-foreground">
            Mon → Sun
          </p>
        </div>
        <p className="max-w-md text-xs leading-snug text-muted-foreground sm:text-right">
          Tap a day to open doses — each has a Feed pal button (XP per dose).
        </p>
      </div>

      <div className="flex flex-row items-stretch gap-3 sm:gap-4">
        <div
          className="flex w-[3.75rem] shrink-0 flex-col gap-2 sm:w-[4.25rem]"
          role="tablist"
          aria-label="Days this week"
        >
          {week.map((d) => {
            const isToday = d.date === todayIso;
            const isOpen = openIso === d.date;
            return (
              <button
                key={d.date}
                type="button"
                role="tab"
                aria-selected={isOpen}
                onClick={() => toggleDay(d.date)}
                className={cn(
                  "w-full rounded-2xl px-1 py-2.5 text-center transition-transform active:scale-[0.97] sm:py-3",
                  tone(d.status, isOpen),
                  isOpen
                    ? "ring-2 ring-foreground/30 ring-offset-2 ring-offset-background"
                    : isToday
                      ? "ring-2 ring-primary/35 ring-offset-2 ring-offset-background"
                      : undefined,
                )}
              >
                <div className="text-[0.6rem] font-semibold uppercase tracking-wide opacity-80 sm:text-[0.65rem]">
                  {d.shortLabel}
                </div>
                <div className="mt-0.5 text-xs font-bold tabular-nums sm:mt-1 sm:text-sm">
                  {d.date.slice(8)}
                </div>
              </button>
            );
          })}
        </div>

        <div className="min-w-0 flex-1">
          <AnimatePresence initial={false} mode="wait">
            {selected ? (
              <motion.div
                key={selected.date}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
              >
                <div className="space-y-3 rounded-[1.5rem] border border-border/40 bg-card/50 p-4 backdrop-blur-md">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {selected.shortLabel}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {selected.date}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selected.pills.length === 0
                        ? "No doses"
                        : `${selected.pills.length} dose${selected.pills.length === 1 ? "" : "s"}`}
                    </p>
                  </div>

                  {selected.pills.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nothing scheduled — enjoy the easy day.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {selected.pills.map((p) => (
                        <li key={`${selected.date}-${p.medicationId}`}>
                          <DoseFeedRow
                            dayIso={selected.date}
                            todayIso={todayIso}
                            pill={p}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[8rem] items-center justify-center rounded-[1.5rem] border border-dashed border-border/50 bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground"
              >
                Pick a day to see doses.
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
