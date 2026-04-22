"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { PetMood } from "@/lib/pet-logic";
import { PetStageSprite } from "@/components/pillpal/pet-stage-sprite";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";
import { cn } from "@/lib/utils";

const FEED_ANIMATION_NAME = "pillpal-pet-feed";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );
}

export function PetAvatar({
  stage,
  mood,
  feedingBurst,
  streakGlow,
}: {
  stage: number;
  mood: PetMood;
  feedingBurst: number;
  streakGlow: boolean;
}) {
  const reduceMotion = usePrefersReducedMotion();
  const anchorRef = useRef<HTMLDivElement>(null);
  const setXpPopupAnchorEl = usePillPalUiStore((s) => s.setXpPopupAnchorEl);
  const feeding = feedingBurst > 0;

  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    setXpPopupAnchorEl(el);
    return () => setXpPopupAnchorEl(null);
  }, [setXpPopupAnchorEl]);

  useEffect(() => {
    if (reduceMotion && feedingBurst > 0) {
      usePillPalUiStore.getState().resetFeedingBurst();
    }
  }, [reduceMotion, feedingBurst]);

  useEffect(() => {
    if (!feeding) return;
    const t = window.setTimeout(() => {
      if (usePillPalUiStore.getState().feedingBurst > 0) {
        usePillPalUiStore.getState().resetFeedingBurst();
      }
    }, 1300);
    return () => window.clearTimeout(t);
  }, [feeding, feedingBurst]);

  /** Fixed 4:5 frame so tall art never overflows into stats below. */
  const frameClass =
    "mx-auto h-[min(200px,42vw)] w-[min(160px,34vw)] sm:h-[220px] sm:w-[176px]";

  return (
    <div
      ref={anchorRef}
      className={cn("relative mx-auto flex w-full shrink-0 justify-center", frameClass)}
    >
      {streakGlow ? (
        <div
          className={cn(
            "pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,215,120,0.5)_0%,rgba(255,230,180,0.2)_42%,transparent_68%)]",
            "h-[min(260px,85vw)] w-[min(260px,85vw)] motion-safe:animate-pulse",
          )}
          aria-hidden
        />
      ) : null}
      <div
        className={cn(
          "pillpal-pet-motion relative z-10 h-full w-full",
          feeding && "pillpal-pet-motion--feed",
        )}
        onAnimationEnd={(e) => {
          if (
            e.animationName === FEED_ANIMATION_NAME &&
            e.target === e.currentTarget &&
            feedingBurst > 0
          ) {
            usePillPalUiStore.getState().resetFeedingBurst();
          }
        }}
      >
        <PetStageSprite
          stage={stage}
          mood={mood}
          label={`Pet evolution stage ${stage}`}
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
