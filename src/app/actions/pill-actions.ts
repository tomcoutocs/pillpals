"use server";

import { requireUserId } from "@/lib/app-user";
import { ensureDailyLogsForDate, isDayFullyComplete } from "@/lib/daily";
import { mapDailyLog, mapMedication, mapPet } from "@/lib/db-mappers";
import { isFedForCalendarDay } from "@/lib/feed";
import { formatISODate, localTodayDate } from "@/lib/dates";
import {
  applyDoseTakenMoodBoost,
  applyDoseUndoneMoodPenalty,
  applyFeedToPet,
  applyPillCheckXp,
  applyStreakDayHealthBonus,
} from "@/lib/pet-logic";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleDailyLog(logId: string, taken: boolean) {
  const userId = await requireUserId();
  const supabase = await createClient();

  const { data: logRow, error: logFindErr } = await supabase
    .from("DailyLog")
    .select("*")
    .eq("id", logId)
    .eq("userId", userId)
    .maybeSingle();
  if (logFindErr) throw logFindErr;
  if (!logRow) throw new Error("Log not found");

  const log = mapDailyLog(logRow);

  const { data: petRow, error: petFindErr } = await supabase
    .from("Pet")
    .select("*")
    .eq("userId", userId)
    .maybeSingle();
  if (petFindErr) throw petFindErr;
  if (!petRow) throw new Error("Pet not found");

  const pet = mapPet(petRow);

  const { data: medRows, error: medErr } = await supabase
    .from("Medication")
    .select("*")
    .eq("userId", userId);
  if (medErr) throw medErr;
  const meds = (medRows ?? []).map(mapMedication);

  const logDate = log.date;
  const dayKey = formatISODate(logDate);
  const { data: dayLogRows, error: dayLogErr } = await supabase
    .from("DailyLog")
    .select("*")
    .eq("userId", userId)
    .eq("date", dayKey);
  if (dayLogErr) throw dayLogErr;
  const dayLogs = (dayLogRows ?? []).map(mapDailyLog);

  const completeBefore = isDayFullyComplete(meds, dayLogs, logDate);
  const dayLogsAfter = dayLogs.map((l) =>
    l.id === log.id ? { ...l, taken } : l,
  );
  const completeAfter = isDayFullyComplete(meds, dayLogsAfter, logDate);

  const today = localTodayDate();
  const isToday =
    logDate.toISOString().slice(0, 10) === today.toISOString().slice(0, 10);

  let level = pet.level;
  let xp = pet.xp;
  let health = pet.health;
  let hunger = pet.hunger;
  let happiness = pet.happiness;

  if (taken && !log.taken) {
    const next = applyPillCheckXp(pet);
    level = next.level;
    xp = next.xp;
    const mood = applyDoseTakenMoodBoost({ hunger, happiness });
    hunger = mood.hunger;
    happiness = mood.happiness;
  } else if (!taken && log.taken) {
    const mood = applyDoseUndoneMoodPenalty({ hunger, happiness });
    hunger = mood.hunger;
    happiness = mood.happiness;
  }

  if (taken && completeAfter && !completeBefore && isToday) {
    health = applyStreakDayHealthBonus({ health: pet.health }).health;
  }

  const { error: logUpErr } = await supabase
    .from("DailyLog")
    .update({
      taken,
      takenAt: taken ? new Date().toISOString() : null,
    })
    .eq("id", logId);
  if (logUpErr) throw logUpErr;

  const { error: petUpErr } = await supabase
    .from("Pet")
    .update({ level, xp, health, hunger, happiness })
    .eq("userId", userId);
  if (petUpErr) throw petUpErr;

  revalidatePath("/");
  revalidatePath("/progress");
  return { ok: true as const };
}

export async function feedPetAction() {
  const userId = await requireUserId();
  const supabase = await createClient();

  const today = localTodayDate();
  await ensureDailyLogsForDate(userId, today);

  const { data: medRows, error: medErr } = await supabase
    .from("Medication")
    .select("*")
    .eq("userId", userId);
  if (medErr) throw medErr;
  const meds = (medRows ?? []).map(mapMedication);

  const todayStr = formatISODate(today);
  const { data: logRows, error: logErr } = await supabase
    .from("DailyLog")
    .select("*")
    .eq("userId", userId)
    .eq("date", todayStr);
  if (logErr) throw logErr;
  const logs = (logRows ?? []).map(mapDailyLog);

  if (!isDayFullyComplete(meds, logs, today)) {
    throw new Error("Complete every pill today before feeding your pal.");
  }

  const { data: petRow, error: petErr } = await supabase
    .from("Pet")
    .select("*")
    .eq("userId", userId)
    .maybeSingle();
  if (petErr) throw petErr;
  if (!petRow) throw new Error("Pet not found");

  const pet = mapPet(petRow);

  if (isFedForCalendarDay(pet.lastFedAt, today)) {
    throw new Error("You already fed your pal today.");
  }

  const fed = applyFeedToPet(pet);

  const { error: upErr } = await supabase
    .from("Pet")
    .update({
      ...fed,
      lastFedAt: new Date().toISOString(),
    })
    .eq("userId", userId);
  if (upErr) throw upErr;

  revalidatePath("/");
  revalidatePath("/progress");
  return { ok: true as const };
}
