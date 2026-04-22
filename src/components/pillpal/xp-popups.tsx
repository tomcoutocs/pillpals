"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";

export function XpPopupsLayer() {
  const popups = usePillPalUiStore((s) => s.xpPopups);

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <AnimatePresence>
        {popups.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 8, scale: 0.92, x: "-50%" }}
            animate={{ opacity: 1, y: -18, scale: 1, x: "-50%" }}
            exit={{ opacity: 0, y: -36, scale: 0.95, x: "-50%" }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="absolute rounded-2xl border border-white/20 bg-neutral-700/50 px-6 py-3 text-3xl font-extrabold tracking-tight text-primary shadow-[0_14px_44px_-10px_rgba(0,0,0,0.4)] backdrop-blur-md supports-[backdrop-filter]:bg-neutral-700/40 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)]"
            style={{
              left: `${p.x * 100}%`,
              top: `${p.y * 100}%`,
            }}
          >
            +{p.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
