"use client";

import {
  createMedicationAction,
  deleteMedicationAction,
  updateMedicationAction,
} from "@/app/actions/med-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePillPalUiStore } from "@/stores/pillpal-ui-store";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createPortal, flushSync } from "react-dom";
import { useCallback, useEffect, useRef, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

type MedVM = {
  id: string;
  name: string;
  dosage: string;
  timeOfDay: string;
  daysOfWeek: number[];
};

type PillFlight = {
  id: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
};

const DAY_META = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
] as const;

function emptyForm(): Omit<MedVM, "id"> {
  return {
    name: "",
    dosage: "",
    timeOfDay: "09:00",
    daysOfWeek: [1, 2, 3, 4, 5],
  };
}

function FlyingPill({ flight, onDone }: { flight: PillFlight; onDone: () => void }) {
  const midX = (flight.x0 + flight.x1) / 2;
  const midY =
    Math.min(flight.y0, flight.y1) -
    Math.max(96, Math.abs(flight.y0 - flight.y1) * 0.35);

  useEffect(() => {
    const t = window.setTimeout(onDone, 820);
    return () => window.clearTimeout(t);
  }, [flight.id, onDone]);

  return (
    <motion.div
      className="pointer-events-none fixed flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-b from-primary to-primary/80 text-3xl shadow-[0_16px_40px_-12px_rgba(120,90,20,0.55)]"
      style={{ zIndex: 99999 }}
      initial={{
        left: flight.x0,
        top: flight.y0,
        scale: 0.72,
        opacity: 0.95,
        rotate: 0,
      }}
      animate={{
        left: [flight.x0, midX, flight.x1],
        top: [flight.y0, midY, flight.y1],
        scale: [0.72, 1.15, 1],
        rotate: [0, 25, 0],
        opacity: [0.95, 1, 1],
      }}
      exit={{ opacity: 0, scale: 0.45, transition: { duration: 0.2 } }}
      transition={{
        type: "tween",
        duration: 0.78,
        times: [0, 0.48, 1],
        ease: ["easeOut", "easeInOut"],
      }}
    >
      💊
    </motion.div>
  );
}

export function MedicationsManager({ initial }: { initial: MedVM[] }) {
  const router = useRouter();
  const triggerMedSnack = usePillPalUiStore((s) => s.triggerMedSnack);
  const petAnchorRef = useRef<HTMLDivElement>(null);
  const saveAnchorRef = useRef<HTMLSpanElement>(null);

  const [items, setItems] = useState<MedVM[]>(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MedVM | null>(null);
  const [form, setForm] = useState<Omit<MedVM, "id">>(emptyForm());
  const [pending, start] = useTransition();
  const [savingMed, setSavingMed] = useState(false);
  const [pillFlight, setPillFlight] = useState<PillFlight | null>(null);
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);

  const clearPillFlight = useCallback(() => setPillFlight(null), []);

  useEffect(() => {
    setPortalEl(document.body);
  }, []);

  const title = useMemo(
    () => (editing ? "Edit medication" : "Add medication"),
    [editing],
  );

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setOpen(true);
  }

  function openEdit(m: MedVM) {
    setEditing(m);
    setForm({
      name: m.name,
      dosage: m.dosage,
      timeOfDay: m.timeOfDay,
      daysOfWeek: [...m.daysOfWeek].sort((a, b) => a - b),
    });
    setOpen(true);
  }

  function toggleDay(day: number) {
    setForm((f) => {
      const has = f.daysOfWeek.includes(day);
      const days = has
        ? f.daysOfWeek.filter((d) => d !== day)
        : [...f.daysOfWeek, day].sort((a, b) => a - b);
      return { ...f, daysOfWeek: days };
    });
  }

  function startPillFlight() {
    const rSave = saveAnchorRef.current?.getBoundingClientRect();
    const rPet = petAnchorRef.current?.getBoundingClientRect();
    const x0 = rSave
      ? rSave.left + rSave.width / 2
      : window.innerWidth / 2;
    const y0 = rSave
      ? rSave.top + rSave.height / 2
      : window.innerHeight * 0.72;
    const x1 = rPet
      ? rPet.left + rPet.width / 2
      : window.innerWidth / 2;
    const y1 = rPet
      ? rPet.top + rPet.height / 2
      : 160;
    flushSync(() => {
      setPillFlight({ id: Date.now(), x0, y0, x1, y1 });
    });
    triggerMedSnack();
  }

  return (
    <div className="relative space-y-5">
      <div
        ref={petAnchorRef}
        className="pointer-events-none absolute left-1/2 top-0 z-0 h-1 w-1 -translate-x-1/2 opacity-0"
        aria-hidden
      />

      {portalEl
        ? createPortal(
            <AnimatePresence>
              {pillFlight ? (
                <FlyingPill
                  key={pillFlight.id}
                  flight={pillFlight}
                  onDone={clearPillFlight}
                />
              ) : null}
            </AnimatePresence>,
            portalEl,
          )
        : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {items.length} medication{items.length === 1 ? "" : "s"} on your roster
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <Button
            type="button"
            className="rounded-full bg-gradient-to-b from-primary to-primary/75 px-5 text-sm font-semibold shadow-[0_18px_60px_-40px_rgba(120,90,20,0.65)]"
            onClick={openCreate}
          >
            Add medication
          </Button>
          <DialogContent className="max-w-lg rounded-[2rem] border-none bg-card/95 shadow-[0_30px_120px_-60px_rgba(24,20,10,0.55)] backdrop-blur-xl sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight">
                {title}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="med-name">Name</Label>
                <Input
                  id="med-name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="rounded-2xl border-none bg-muted/60"
                  placeholder="e.g. Vitamin D"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="med-dose">Dosage</Label>
                <Input
                  id="med-dose"
                  value={form.dosage}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, dosage: e.target.value }))
                  }
                  className="rounded-2xl border-none bg-muted/60"
                  placeholder="e.g. 1000 IU"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="med-time">Time</Label>
                <Input
                  id="med-time"
                  type="time"
                  value={form.timeOfDay}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, timeOfDay: e.target.value }))
                  }
                  className="rounded-2xl border-none bg-muted/60"
                />
              </div>
              <div className="space-y-2">
                <Label>Days</Label>
                <div className="flex flex-wrap gap-2">
                  {DAY_META.map((d) => {
                    const active = form.daysOfWeek.includes(d.value);
                    return (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => toggleDay(d.value)}
                        className={cn(
                          "rounded-full px-3 py-1.5 text-xs font-semibold transition-transform active:scale-[0.97]",
                          active
                            ? "bg-tertiary text-tertiary-foreground shadow-[0_10px_40px_-24px_rgba(34,120,90,0.55)]"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="secondary"
                className="rounded-full"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <span ref={saveAnchorRef} className="inline-flex">
                <Button
                  type="button"
                  disabled={
                    pending || savingMed || form.daysOfWeek.length === 0
                  }
                  className="rounded-full bg-gradient-to-b from-primary to-primary/75 font-semibold"
                  onClick={() => {
                    void (async () => {
                      if (!form.name.trim() || !form.dosage.trim()) {
                        toast.error("Name and dosage are required.");
                        return;
                      }
                      const hhmm =
                        form.timeOfDay.length === 5
                          ? form.timeOfDay
                          : `${form.timeOfDay}:00`.slice(0, 5);
                      setSavingMed(true);
                      try {
                        if (editing) {
                          await updateMedicationAction(editing.id, {
                            name: form.name.trim(),
                            dosage: form.dosage.trim(),
                            timeOfDay: hhmm,
                            daysOfWeek: form.daysOfWeek,
                          });
                          setItems((cur) =>
                            cur.map((x) =>
                              x.id === editing.id
                                ? {
                                    ...x,
                                    name: form.name.trim(),
                                    dosage: form.dosage.trim(),
                                    timeOfDay: hhmm,
                                    daysOfWeek: [...form.daysOfWeek].sort(
                                      (a, b) => a - b,
                                    ),
                                  }
                                : x,
                            ),
                          );
                          toast.success("Updated — trackers will follow along.");
                          setOpen(false);
                          router.refresh();
                        } else {
                          const created = await createMedicationAction({
                            name: form.name.trim(),
                            dosage: form.dosage.trim(),
                            timeOfDay: hhmm,
                            daysOfWeek: form.daysOfWeek,
                          });
                          startPillFlight();
                          setItems((cur) => [
                            ...cur,
                            {
                              id: created.id,
                              name: form.name.trim(),
                              dosage: form.dosage.trim(),
                              timeOfDay: hhmm,
                              daysOfWeek: [...form.daysOfWeek].sort(
                                (a, b) => a - b,
                              ),
                            },
                          ]);
                          toast.success("Added to your schedule.");
                          window.setTimeout(() => setOpen(false), 140);
                          window.setTimeout(() => router.refresh(), 880);
                        }
                      } catch (e) {
                        toast.error(
                          e instanceof Error ? e.message : "Something went wrong",
                        );
                      } finally {
                        setSavingMed(false);
                      }
                    })();
                  }}
                >
                  {savingMed ? "Saving…" : "Save"}
                </Button>
              </span>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="rounded-[2rem] bg-muted/40 p-8 text-center text-sm text-muted-foreground">
            No medications yet — add your first playful routine.
          </div>
        ) : (
          items.map((m, idx) => (
            <div
              key={m.id}
              className={cn(
                "flex flex-col gap-4 rounded-[2rem] p-4 shadow-[0_18px_60px_-40px_rgba(24,20,10,0.35)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between",
                idx % 2 === 0 ? "bg-surface-low/90" : "bg-card/85",
              )}
            >
              <div>
                <p className="text-lg font-semibold tracking-tight text-foreground">
                  {m.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {m.dosage} · {m.timeOfDay} ·{" "}
                  {m.daysOfWeek
                    .slice()
                    .sort((a, b) => a - b)
                    .map((d) => DAY_META.find((x) => x.value === d)?.label)
                    .join(", ")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-full"
                  onClick={() => openEdit(m)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="rounded-full"
                  onClick={() => {
                    if (!window.confirm(`Delete ${m.name}?`)) return;
                    start(async () => {
                      try {
                        await deleteMedicationAction(m.id);
                        setItems((cur) => cur.filter((x) => x.id !== m.id));
                        toast.success("Removed from your schedule.");
                        router.refresh();
                      } catch (e) {
                        toast.error(
                          e instanceof Error ? e.message : "Could not delete",
                        );
                      }
                    });
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
