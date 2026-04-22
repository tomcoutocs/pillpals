import { randomUUID } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { DailyLog, Medication, Pet } from "@/lib/database.types";
import { mapDailyLog, mapMedication, mapPet } from "@/lib/db-mappers";
import { createClient } from "@/lib/supabase/server";
import { addCalendarDays, formatISODate, localTodayDate, toLocalCalendarDate } from "@/lib/dates";
import {
  applyMissedDayPenalty,
  applyPassiveDailyMoodDecay,
  clampStat,
  starterPetProgress,
} from "@/lib/pet-logic";
import { isScheduledOnDay, parseSchedule } from "@/lib/schedule";

export type DayCompletionStatus = "pending" | "completed" | "missed" | "empty";

export function medicationsDueOnDate(meds: Medication[], date: Date): Medication[] {
  const jsDay = date.getUTCDay();
  return meds.filter((m) => {
    try {
      const s = parseSchedule(m.schedule);
      return isScheduledOnDay(s, jsDay);
    } catch {
      return false;
    }
  });
}

export function logsForDate(
  logs: DailyLog[],
  medicationIds: string[],
  date: Date,
): DailyLog[] {
  const key = date.toISOString().slice(0, 10);
  return logs.filter(
    (l) =>
      medicationIds.includes(l.medicationId) &&
      l.date.toISOString().slice(0, 10) === key,
  );
}

export function isDayFullyComplete(
  meds: Medication[],
  logs: DailyLog[],
  date: Date,
): boolean {
  const due = medicationsDueOnDate(meds, date);
  if (due.length === 0) return true;
  const dueIds = due.map((d) => d.id);
  const dayLogs = logsForDate(logs, dueIds, date);
  const byMed = new Map(dayLogs.map((l) => [l.medicationId, l]));
  return due.every((m) => byMed.get(m.id)?.taken === true);
}

export function dayStatus(
  meds: Medication[],
  logs: DailyLog[],
  date: Date,
  today: Date,
): DayCompletionStatus {
  const due = medicationsDueOnDate(meds, date);
  if (due.length === 0) return "empty";

  const tKey = today.toISOString().slice(0, 10);
  const dKey = date.toISOString().slice(0, 10);

  if (dKey > tKey) return "pending";

  const complete = isDayFullyComplete(meds, logs, date);
  if (complete) return "completed";
  if (dKey === tKey) return "pending";
  return "missed";
}

/**
 * Ensures `DailyLog` rows exist for every (date, medication) that is scheduled.
 * One medication fetch + one upsert; dedupes calendar days in `dates`.
 * Pass `db` to reuse the caller’s Supabase client (fewer auth round-trips).
 */
export async function ensureDailyLogsForDates(
  userId: string,
  dates: Date[],
  db: SupabaseClient | null = null,
) {
  if (dates.length === 0) return;

  const seenDay = new Set<string>();
  const uniqueDates: Date[] = [];
  for (const d of dates) {
    const key = formatISODate(d);
    if (seenDay.has(key)) continue;
    seenDay.add(key);
    uniqueDates.push(d);
  }

  const supabase = db ?? (await createClient());
  const { data: medRows, error: medErr } = await supabase
    .from("Medication")
    .select("*")
    .eq("userId", userId);
  if (medErr) throw medErr;

  const meds = (medRows ?? []).map(mapMedication);
  const rows: {
    id: string;
    userId: string;
    medicationId: string;
    date: string;
    taken: boolean;
  }[] = [];

  for (const date of uniqueDates) {
    const due = medicationsDueOnDate(meds, date);
    if (due.length === 0) continue;
    const dateStr = formatISODate(date);
    for (const m of due) {
      rows.push({
        id: randomUUID(),
        userId,
        medicationId: m.id,
        date: dateStr,
        taken: false,
      });
    }
  }

  if (rows.length === 0) return;

  const { error } = await supabase.from("DailyLog").upsert(rows, {
    onConflict: "userId,medicationId,date",
    ignoreDuplicates: true,
  });
  if (error) throw error;
}

/**
 * Ensures `DailyLog` rows exist for every medication scheduled on `date`.
 * Creates missing rows with `taken: false` so the UI can toggle them.
 */
export async function ensureDailyLogsForDate(userId: string, date: Date) {
  await ensureDailyLogsForDates(userId, [date]);
}

/**
 * Simulated “daily job”: walks each UTC calendar day after `lastProcessedDate`
 * up to **yesterday**. Each day applies passive hunger/happiness decay (random
 * 1–5 each), then missed-day penalties when due meds weren’t completed.
 * Idempotent per day thanks to `lastProcessedDate`.
 */
/**
 * @param db Optional client (e.g. service-role for cron). Defaults to cookie session client.
 */
export async function processMissedDayCatchup(
  userId: string,
  db: SupabaseClient | null = null,
) {
  const supabase = db ?? (await createClient());
  const today = localTodayDate();
  const yesterday = addCalendarDays(today, -1);

  const { data: petRow, error: petErr } = await supabase
    .from("Pet")
    .select("*")
    .eq("userId", userId)
    .maybeSingle();
  if (petErr) throw petErr;

  const pet = petRow ? mapPet(petRow) : null;
  if (!pet) return { pet: null as Pet | null, penaltiesApplied: 0 };

  if (!pet.lastProcessedDate) {
    const { data: updatedRow, error: uErr } = await supabase
      .from("Pet")
      .update({ lastProcessedDate: formatISODate(yesterday) })
      .eq("userId", userId)
      .select("*")
      .single();
    if (uErr) throw uErr;
    return { pet: mapPet(updatedRow), penaltiesApplied: 0 };
  }

  let last = toLocalCalendarDate(pet.lastProcessedDate);
  if (last >= yesterday) {
    return { pet, penaltiesApplied: 0 };
  }

  const { data: medRows, error: mErr } = await supabase
    .from("Medication")
    .select("*")
    .eq("userId", userId);
  if (mErr) throw mErr;
  const meds = (medRows ?? []).map(mapMedication);

  const lastStr = formatISODate(last);
  const yStr = formatISODate(yesterday);
  const { data: logRows, error: lErr } = await supabase
    .from("DailyLog")
    .select("*")
    .eq("userId", userId)
    .gt("date", lastStr)
    .lte("date", yStr);
  if (lErr) throw lErr;
  const logs = (logRows ?? []).map(mapDailyLog);

  let penaltiesApplied = 0;
  let health = pet.health;
  let happiness = pet.happiness;
  let hunger = pet.hunger;
  let streakFreezes = pet.streakFreezes;

  let cursor = addCalendarDays(last, 1);
  while (cursor <= yesterday) {
    const passive = applyPassiveDailyMoodDecay({ hunger, happiness });
    hunger = passive.hunger;
    happiness = passive.happiness;

    const status = dayStatus(meds, logs, cursor, today);
    if (status === "missed") {
      if (streakFreezes > 0) {
        streakFreezes -= 1;
      } else {
        const p = applyMissedDayPenalty({ health, happiness, hunger });
        health = p.health;
        happiness = p.happiness;
        hunger = p.hunger;
        penaltiesApplied += 1;
      }
    }
    cursor = addCalendarDays(cursor, 1);
  }

  const wiped = health <= 0;
  const nextCore = wiped
    ? starterPetProgress()
    : {
        health: clampStat(health),
        happiness: clampStat(happiness),
        hunger: clampStat(hunger),
      };

  const { data: updatedRow, error: upErr } = await supabase
    .from("Pet")
    .update({
      ...nextCore,
      streakFreezes,
      lastProcessedDate: yStr,
    })
    .eq("userId", userId)
    .select("*")
    .single();
  if (upErr) throw upErr;

  return { pet: mapPet(updatedRow), penaltiesApplied };
}

/**
 * Consecutive fully-complete days ending at `end` (inclusive), walking backward.
 */
export function computeStreak(
  meds: Medication[],
  logs: DailyLog[],
  end: Date,
  maxDays = 120,
): number {
  let streak = 0;
  let d = end;
  for (let i = 0; i < maxDays; i++) {
    const due = medicationsDueOnDate(meds, d);
    if (due.length === 0) {
      d = addCalendarDays(d, -1);
      continue;
    }
    if (!isDayFullyComplete(meds, logs, d)) break;
    streak += 1;
    d = addCalendarDays(d, -1);
  }
  return streak;
}

/** Mon–Sun adherence from already-loaded meds + logs (same window as heatmap is fine). */
export function computeWeekAdherencePercent(
  meds: Medication[],
  logs: DailyLog[],
  weekStart: Date,
  weekEnd: Date,
): number {
  let dueCount = 0;
  let doneCount = 0;
  let d = weekStart;
  while (d <= weekEnd) {
    const due = medicationsDueOnDate(meds, d);
    dueCount += due.length;
    const dKey = d.toISOString().slice(0, 10);
    for (const m of due) {
      const log = logs.find(
        (l) =>
          l.medicationId === m.id &&
          l.date.toISOString().slice(0, 10) === dKey,
      );
      if (log?.taken) doneCount += 1;
    }
    d = addCalendarDays(d, 1);
  }
  if (dueCount === 0) return 100;
  return Math.round((doneCount / dueCount) * 100);
}

export async function weekAdherencePercent(
  userId: string,
  weekStart: Date,
  weekEnd: Date,
): Promise<number> {
  const supabase = await createClient();
  const { data: medRows, error: mErr } = await supabase
    .from("Medication")
    .select("*")
    .eq("userId", userId);
  if (mErr) throw mErr;
  const meds = (medRows ?? []).map(mapMedication);

  const ws = formatISODate(weekStart);
  const we = formatISODate(weekEnd);
  const { data: logRows, error: lErr } = await supabase
    .from("DailyLog")
    .select("*")
    .eq("userId", userId)
    .gte("date", ws)
    .lte("date", we);
  if (lErr) throw lErr;
  const logs = (logRows ?? []).map(mapDailyLog);

  return computeWeekAdherencePercent(meds, logs, weekStart, weekEnd);
}
