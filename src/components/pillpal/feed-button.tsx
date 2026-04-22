"use client";

import { motion, useReducedMotion } from "framer-motion";
import { feedPetAction } from "@/app/actions/pill-actions";
import { toast } from "sonner";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useOptimistic,
  useState,
  useTransition,
} from "react";
import { cn } from "@/lib/utils";
import { PET_FEED_XP } from "@/lib/pet-logic";

export function FeedButton({
  canFeed,
  disabledReason,
}: {
  canFeed: boolean;
  disabledReason?: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const triggerFeeding = usePillPalUiStore((s) => s.triggerFeeding);
  const pushXp = usePillPalUiStore((s) => s.pushXpPopup);
  const reduceMotion = useReducedMotion();

  const [optimisticCanFeed, setOptimisticFeeding] = useOptimistic(
    canFeed,
    (current, feeding: boolean) => (feeding ? false : current),
  );

  const effectiveCanFeed = optimisticCanFeed;
  const allowTap =
    mounted && effectiveCanFeed && !pending && !reduceMotion;

  return (
    <div className="space-y-2">
      <motion.button
        type="button"
        disabled={!effectiveCanFeed || pending}
        whileTap={allowTap ? { scale: 0.96 } : undefined}
        onClick={() => {
          startTransition(() => {
            setOptimisticFeeding(true);
          });
          triggerFeeding();
          pushXp(PET_FEED_XP);
          toast.success("Yum — hunger and happiness bumped!", {
            duration: 2000,
          });
          start(async () => {
            try {
              await feedPetAction();
              router.refresh();
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Could not feed");
              router.refresh();
            }
          });
        }}
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-gradient-to-b from-primary to-primary/75 px-6 py-4 text-base font-bold text-primary-foreground shadow-[0_22px_70px_-34px_rgba(120,90,20,0.65)] transition-[transform,opacity]",
          (!effectiveCanFeed || pending) && "cursor-not-allowed opacity-55",
        )}
      >
        <span className="relative z-10">
          {effectiveCanFeed ? "Feed your pal" : "Feed locked"}
        </span>
        <span
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/10 to-transparent"
          aria-hidden
        />
      </motion.button>
      {!effectiveCanFeed ? (
        <p className="text-center text-xs text-muted-foreground">
          {disabledReason ??
            "Check off today’s pills to unlock feeding — one tap each."}
        </p>
      ) : null}
    </div>
  );
}
