"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { PetMood } from "@/lib/pet-logic";
import { PetStageSprite } from "@/components/pillpal/pet-stage-sprite";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";
import { cn } from "@/lib/utils";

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
  const reduceMotion = useReducedMotion();
  const anchorRef = useRef<HTMLDivElement>(null);
  const setXpPopupAnchorEl = usePillPalUiStore((s) => s.setXpPopupAnchorEl);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    setXpPopupAnchorEl(el);
    return () => setXpPopupAnchorEl(null);
  }, [setXpPopupAnchorEl]);

  useEffect(() => {
    setMotionReady(true);
  }, []);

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
      <motion.div
        key={`${feedingBurst}-${stage}-${mood}`}
        className="relative z-10 h-full w-full"
        animate={
          !motionReady || reduceMotion === true
            ? {}
            : {
                y: [0, -6, 0],
                rotate: mood === "happy" ? [0, -2, 2, 0] : [0, 1, -1, 0],
                scale: feedingBurst ? [1, 1.06, 1.02, 1] : [1, 1.01, 1],
              }
        }
        transition={{
          type: "tween",
          duration: feedingBurst ? 0.9 : 4.5,
          repeat: feedingBurst ? 0 : Infinity,
          ease: "easeInOut",
        }}
      >
        <PetStageSprite
          stage={stage}
          mood={mood}
          label={`Pet evolution stage ${stage}`}
          className="h-full w-full"
        />
      </motion.div>
    </div>
  );
}
