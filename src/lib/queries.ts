import { format } from "date-fns";
import {
  addCalendarDays,
  eachDayOfMondayWeek,
  formatISODate,
  localTodayDate,
} from "@/lib/dates";
import {
  computeStreak,
  computeWeekAdherencePercent,
  dayStatus,
  ensureDailyLogsForDates,
  isDayFullyComplete,
  medicationsDueOnDate,
  processMissedDayCatchup,
  type DayCompletionStatus,
} from "@/lib/daily";
import { mapDailyLog, mapMedication, mapPet } from "@/lib/db-mappers";
import { getPetStageFromLevel, moodFromPet } from "@/lib/pet-logic";
import { isFedForCalendarDay } from "@/lib/feed";
import { parseSchedule } from "@/lib/schedule";
import { createClient } from "@/lib/supabase/server";

export { requireUserId } from "@/lib/app-user";

export type WeekPillVM = {
  medicationId: string;
  name: string;
  dosage: string;
  time: string;
  logId: string | null;
  taken: boolean;
};

export type WeekDayVM = {
  date: string;
  shortLabel: string;
  status: DayCompletionStatus;
  pills: WeekPillVM[];
};

export type HeatmapDay = {
  date: string;
  status: DayCompletionStatus;
};

function sameCalendarKey(a: Date, b: Date) {
  return a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10);
}

export async function loadHomePageData(userId: string) {
  const supabase = await createClient();
  const today = localTodayDate();
  const weekDates = eachDayOfMondayWeek(today);

  await ensureDailyLogsForDates(userId, weekDates, supabase);
  await processMissedDayCatchup(userId, supabase);

  const logStart = addCalendarDays(today, -120);
  const logStartStr = formatISODate(logStart);
  const todayStr = formatISODate(today);

  const [{ data: userRow, error: userErr }, { data: medRows, error: medErr }, { data: petRow, error: petErr }, { data: logRows, error: logErr }] =
    await Promise.all([
      supabase.from("User").select("name, email").eq("id", userId).single(),
      supabase
        .from("Medication")
        .select("*")
        .eq("userId", userId)
        .order("createdAt", { ascending: true }),
      supabase.from("Pet").select("*").eq("userId", userId).maybeSingle(),
      supabase
        .from("DailyLog")
        .select("*")
        .eq("userId", userId)
        .gte("date", logStartStr)
        .lte("date", todayStr),
    ]);

  if (userErr) throw userErr;
  if (medErr) throw medErr;
  if (petErr) throw petErr;
  if (logErr) throw logErr;

  const user = userRow;
  const meds = (medRows ?? []).map(mapMedication);
  const pet = petRow ? mapPet(petRow) : null;
  const logs = (logRows ?? []).map(mapDailyLog);

  if (!pet) throw new Error("Missing pet record");

  const week: WeekDayVM[] = weekDates.map((d) => {
    const due = medicationsDueOnDate(meds, d);
    const status = dayStatus(meds, logs, d, today);
    const pills: WeekPillVM[] = due.map((m) => {
      const schedule = parseSchedule(m.schedule);
      const log = logs.find(
        (l) => l.medicationId === m.id && sameCalendarKey(l.date, d),
      );
      return {
        medicationId: m.id,
        name: m.name,
        dosage: m.dosage,
        time: schedule.timeOfDay,
        logId: log?.id ?? null,
        taken: log?.taken ?? false,
      };
    });
    return {
      date: formatISODate(d),
      shortLabel: format(d, "EEE"),
      status,
      pills,
    };
  });

  const todaysDue = medicationsDueOnDate(meds, today);
  const todayLogs = logs.filter((l) => sameCalendarKey(l.date, today));
  const todayPills = todaysDue.map((m) => {
    const schedule = parseSchedule(m.schedule);
    const log = todayLogs.find((l) => l.medicationId === m.id);
    return {
      medicationId: m.id,
      name: m.name,
      dosage: m.dosage,
      time: schedule.timeOfDay,
      logId: log?.id ?? null,
      taken: log?.taken ?? false,
    };
  });

  const allTodayComplete = isDayFullyComplete(meds, todayLogs, today);
  const canFeed = allTodayComplete && !isFedForCalendarDay(pet.lastFedAt, today);

  const streakEnd = allTodayComplete ? today : addCalendarDays(today, -1);
  const streak = computeStreak(meds, logs, streakEnd);

  return {
    user,
    pet: {
      level: pet.level,
      xp: pet.xp,
      hunger: pet.hunger,
      happiness: pet.happiness,
      health: pet.health,
      lastFedAt: pet.lastFedAt?.toISOString() ?? null,
      streakFreezes: pet.streakFreezes,
    },
    mood: moodFromPet(pet),
    stage: getPetStageFromLevel(pet.level),
    week,
    todayPills,
    todayIso: formatISODate(today),
    allTodayComplete,
    canFeed,
    streak,
  };
}

export async function loadProgressPageData(userId: string) {
  const supabase = await createClient();
  const today = localTodayDate();
  const weekDates = eachDayOfMondayWeek(today);
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];
  const heatmapStart = addCalendarDays(today, -27);
  const heatmapDates = Array.from({ length: 28 }, (_, i) =>
    addCalendarDays(heatmapStart, i),
  );

  await ensureDailyLogsForDates(userId, [...weekDates, ...heatmapDates], supabase);
  await processMissedDayCatchup(userId, supabase);

  const heatmapStartStr = formatISODate(heatmapStart);
  const todayStr = formatISODate(today);

  const [{ data: medRows, error: medErr }, { data: logRows, error: logErr }, { data: petRow, error: petErr }] =
    await Promise.all([
      supabase
        .from("Medication")
        .select("*")
        .eq("userId", userId)
        .order("createdAt", { ascending: true }),
      supabase
        .from("DailyLog")
        .select("*")
        .eq("userId", userId)
        .gte("date", heatmapStartStr)
        .lte("date", todayStr),
      supabase.from("Pet").select("*").eq("userId", userId).maybeSingle(),
    ]);

  if (medErr) throw medErr;
  if (logErr) throw logErr;
  if (petErr) throw petErr;

  const meds = (medRows ?? []).map(mapMedication);
  const logs = (logRows ?? []).map(mapDailyLog);
  const pet = petRow ? mapPet(petRow) : null;

  if (!pet) throw new Error("Missing pet record");

  const weekPct = computeWeekAdherencePercent(meds, logs, weekStart, weekEnd);

  const heatmap: HeatmapDay[] = [];
  for (let i = 0; i < 28; i++) {
    const d = addCalendarDays(heatmapStart, i);
    heatmap.push({
      date: formatISODate(d),
      status: dayStatus(meds, logs, d, today),
    });
  }

  const allTodayComplete = isDayFullyComplete(
    meds,
    logs.filter((l) => sameCalendarKey(l.date, today)),
    today,
  );
  const streakEnd = allTodayComplete ? today : addCalendarDays(today, -1);
  const streak = computeStreak(meds, logs, streakEnd);

  return {
    pet: {
      level: pet.level,
      xp: pet.xp,
      hunger: pet.hunger,
      happiness: pet.happiness,
      health: pet.health,
      streakFreezes: pet.streakFreezes,
    },
    streak,
    weekPct,
    heatmap,
    todayIso: formatISODate(today),
  };
}

export type HomePageData = Awaited<ReturnType<typeof loadHomePageData>>;
export type ProgressPageData = Awaited<ReturnType<typeof loadProgressPageData>>;
