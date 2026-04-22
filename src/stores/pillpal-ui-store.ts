"use client";

import { create } from "zustand";

type XpPopup = { id: string; amount: number; x: number; y: number };

type PillPalUiState = {
  feedingBurst: number;
  /** Bumped when a new medication is saved — meds page pet mascot shakes. */
  medSnackBurst: number;
  xpPopups: XpPopup[];
  /** Pet image bounds; XP popups default to this element’s center (viewport-normalized). */
  xpPopupAnchorEl: HTMLElement | null;
  triggerFeeding: () => void;
  /** Clears feed animation so idle motion resumes after the bounce finishes. */
  resetFeedingBurst: () => void;
  triggerMedSnack: () => void;
  setXpPopupAnchorEl: (el: HTMLElement | null) => void;
  /** Pass `x` and `y` (0–1 viewport) together to override anchor; omit both to use pet anchor. */
  pushXpPopup: (amount: number, x?: number, y?: number) => void;
  dismissXp: (id: string) => void;
};

export const usePillPalUiStore = create<PillPalUiState>((set, get) => ({
  feedingBurst: 0,
  medSnackBurst: 0,
  xpPopups: [],
  xpPopupAnchorEl: null,
  triggerFeeding: () =>
    set((s) => ({ feedingBurst: s.feedingBurst + 1 })),
  resetFeedingBurst: () => set({ feedingBurst: 0 }),
  triggerMedSnack: () =>
    set((s) => ({ medSnackBurst: s.medSnackBurst + 1 })),
  setXpPopupAnchorEl: (el) => set({ xpPopupAnchorEl: el }),
  pushXpPopup: (amount, x, y) => {
    let nx: number;
    let ny: number;
    if (x !== undefined && y !== undefined) {
      nx = x;
      ny = y;
    } else if (typeof window !== "undefined") {
      const el = get().xpPopupAnchorEl;
      if (el) {
        const r = el.getBoundingClientRect();
        nx = (r.left + r.width / 2) / window.innerWidth;
        ny = (r.top + r.height / 2) / window.innerHeight;
      } else {
        nx = 0.5;
        ny = 0.35;
      }
    } else {
      nx = 0.5;
      ny = 0.35;
    }
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
    const popup: XpPopup = { id, amount, x: nx, y: ny };
    set({ xpPopups: [...get().xpPopups, popup] });
    window.setTimeout(() => {
      get().dismissXp(id);
    }, 1200);
  },
  dismissXp: (id) =>
    set((s) => ({ xpPopups: s.xpPopups.filter((p) => p.id !== id) })),
}));
