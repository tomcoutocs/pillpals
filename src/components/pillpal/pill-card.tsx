"use client";

import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { toggleDailyLog } from "@/app/actions/pill-actions";
import { toast } from "sonner";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { PET_PILL_CHECK_XP } from "@/lib/pet-logic";

export function PillCard({
  name,
  dosage,
  time,
  logId,
  taken,
  readOnly = false,
  readOnlyHint,
}: {
  name: string;
  dosage: string;
  time: string;
  logId: string | null;
  taken: boolean;
  /** No checkbox — e.g. future days */
  readOnly?: boolean;
  readOnlyHint?: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const pushXp = usePillPalUiStore((s) => s.pushXpPopup);

  if (!logId) {
    return (
      <div className="rounded-3xl bg-muted/50 p-4 text-sm text-muted-foreground">
        Setting up the log for{" "}
        <span className="font-semibold text-foreground">{name}</span>
        … refresh in a moment.
      </div>
    );
  }

  if (readOnly) {
    return (
      <div
        className={cn(
          "flex items-center gap-4 rounded-3xl bg-card/60 p-4 backdrop-blur-xl",
          taken && "bg-tertiary/10",
        )}
      >
        <div
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
            taken
              ? "bg-tertiary/30 text-tertiary-foreground"
              : "bg-muted text-muted-foreground",
          )}
          aria-hidden
        >
          {taken ? "✓" : "·"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold tracking-tight text-foreground">
            {name}
          </p>
          <p className="text-sm text-muted-foreground">
            {dosage} · <span className="font-medium">{time}</span>
          </p>
          {readOnlyHint ? (
            <p className="mt-1 text-xs text-muted-foreground">{readOnlyHint}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
            taken
              ? "bg-tertiary/25 text-tertiary-foreground"
              : "bg-muted text-muted-foreground",
          )}
        >
          {taken ? "Done" : "Scheduled"}
        </span>
      </div>
    );
  }

  return (
    <motion.div
      layout
      className={cn(
        "flex items-center gap-4 rounded-3xl bg-card/85 p-4 shadow-[0_18px_60px_-40px_rgba(24,20,10,0.35)] backdrop-blur-xl transition-colors",
        taken && "bg-tertiary/10",
      )}
      whileTap={{ scale: 0.985 }}
    >
      <Checkbox
        checked={taken}
        disabled={pending}
        onCheckedChange={(v) => {
          const next = v === true;
          start(async () => {
            try {
              await toggleDailyLog(logId, next);
              router.refresh();
              if (next) {
                pushXp(PET_PILL_CHECK_XP);
                toast.success("Nice — your pal felt that.", { duration: 1600 });
              }
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Could not update");
            }
          });
        }}
        className="size-6 rounded-full border-none bg-muted data-[state=checked]:bg-tertiary data-[state=checked]:text-tertiary-foreground"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold tracking-tight text-foreground">
          {name}
        </p>
        <p className="text-sm text-muted-foreground">
          {dosage} · <span className="font-medium">{time}</span>
        </p>
      </div>
    </motion.div>
  );
}
