"use client";

import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/**
 * MVP stub: demonstrates where push / local reminders will plug in.
 * No backend scheduling yet — just a friendly, non-blocking affordance.
 */
export function ReminderStub() {
  return (
    <div className="flex items-center justify-between gap-3 rounded-3xl bg-card/70 p-4 backdrop-blur-xl">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-2xl bg-secondary/25 p-2 text-secondary-foreground">
          <Bell className="size-5" aria-hidden />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Reminders</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            We&apos;ll nudge you before doses — wiring to real notifications comes
            next. For now, this is a gentle placeholder.
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="secondary"
        className="rounded-full"
        onClick={() =>
          toast.message("Reminder stub", {
            description: "Hooks for push/local alerts will land here.",
          })
        }
      >
        Preview
      </Button>
    </div>
  );
}
