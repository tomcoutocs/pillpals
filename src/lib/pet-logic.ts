import type { Pet } from "@/lib/database.types";

const MIN_STAT = 0;
const MAX_STAT = 100;

export const PET_FEED_XP = 10;
export const PET_PILL_CHECK_XP = 2;

/** Stage bands are 3 levels wide: 1–2 → stage 1, 3–5 → 2, …, 24–26 → 9; 27+ stays 10. */
export const PET_LEVELS_PER_STAGE = 3;
export const PET_STAGE_MAX = 10;

/** Health lost per missed scheduled day (10% on 0–100 scale). */
export const MISSED_DAY_HEALTH_LOSS = 10;
/** Health gained when you complete a streak-qualifying day (2%). */
export const STREAK_DAY_HEALTH_GAIN = 2;
/** Hunger and happiness each gain this much when a scheduled dose is marked taken. */
export const DOSE_MOOD_GAIN = 1;

export function clampStat(n: number): number {
  return Math.max(MIN_STAT, Math.min(MAX_STAT, Math.round(n)));
}

/**
 * Stage 1..10 from level: 1–2 → 1, 3–5 → 2, 6–8 → 3, …, 24–26 → 9; 27+ stays 10.
 */
export function getPetStageFromLevel(level: number): number {
  const safe = Math.max(1, level);
  const stage = Math.floor(safe / PET_LEVELS_PER_STAGE) + 1;
  return Math.min(PET_STAGE_MAX, stage);
}

/** Add XP; every 100 XP bumps level and keeps remainder in `xp`. */
export function addXp(pet: Pick<Pet, "level" | "xp">, amount: number) {
  let level = pet.level;
  let xp = pet.xp + amount;
  while (xp >= 100) {
    level += 1;
    xp -= 100;
  }
  return { level, xp };
}

export function applyFeedToPet(pet: Pet) {
  const { level, xp } = addXp(pet, PET_FEED_XP);
  return {
    level,
    xp,
    hunger: clampStat(pet.hunger + 22),
    happiness: clampStat(pet.happiness + 18),
    health: clampStat(pet.health + 4),
  };
}

export function applyPillCheckXp(pet: Pet) {
  return addXp(pet, PET_PILL_CHECK_XP);
}

export function applyStreakDayHealthBonus(pet: Pick<Pet, "health">) {
  return { health: clampStat(pet.health + STREAK_DAY_HEALTH_GAIN) };
}

/** Integer in [min, max] inclusive (used for daily mood decay). */
function randomInclusive(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Per calendar day: hunger and happiness each fall by a random 1–5. */
export function applyPassiveDailyMoodDecay(pet: Pick<Pet, "hunger" | "happiness">) {
  return {
    hunger: clampStat(pet.hunger - randomInclusive(1, 5)),
    happiness: clampStat(pet.happiness - randomInclusive(1, 5)),
  };
}

export function applyDoseTakenMoodBoost(pet: Pick<Pet, "hunger" | "happiness">) {
  return {
    hunger: clampStat(pet.hunger + DOSE_MOOD_GAIN),
    happiness: clampStat(pet.happiness + DOSE_MOOD_GAIN),
  };
}

export function applyDoseUndoneMoodPenalty(pet: Pick<Pet, "hunger" | "happiness">) {
  return {
    hunger: clampStat(pet.hunger - DOSE_MOOD_GAIN),
    happiness: clampStat(pet.happiness - DOSE_MOOD_GAIN),
  };
}

export function applyMissedDayPenalty(
  pet: Pick<Pet, "health" | "happiness" | "hunger">,
) {
  return {
    health: clampStat(pet.health - MISSED_DAY_HEALTH_LOSS),
    happiness: clampStat(pet.happiness - 10),
    hunger: clampStat(pet.hunger - 12),
  };
}

/** Full progress reset when health hits 0 (level/XP cleared; stats back to starter). */
export function starterPetProgress(): Pick<
  Pet,
  "level" | "xp" | "hunger" | "happiness" | "health"
> {
  return {
    level: 1,
    xp: 0,
    hunger: 55,
    happiness: 60,
    health: 100,
  };
}

export type PetMood = "happy" | "neutral" | "sad";

export function moodFromPet(pet: Pick<Pet, "happiness" | "health" | "hunger">): PetMood {
  const score = pet.happiness * 0.4 + pet.health * 0.35 + pet.hunger * 0.25;
  if (score >= 62) return "happy";
  if (score >= 40) return "neutral";
  return "sad";
}

/** Fallback emoji per stage (accessibility / celebration). Stage is 1..10. */
export function petEmoji(stage: number, mood: PetMood): string {
  const s = Math.max(1, Math.min(10, Math.round(stage)));
  if (mood === "sad") {
    const sad = ["🥚", "🌧️", "😿", "😿", "😾", "😾", "💔", "💔", "🍂", "🌑"];
    return sad[s - 1] ?? "🥚";
  }
  const happy = ["🥚", "🐣", "🌱", "🌿", "🌳", "✨", "💚", "🌟", "🦌", "👑"];
  return happy[s - 1] ?? "🥚";
}
