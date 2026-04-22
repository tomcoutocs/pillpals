import type {
  DailyLog,
  DbDailyLogRow,
  DbMedicationRow,
  DbPetRow,
  Medication,
  Pet,
} from "@/lib/database.types";

export function mapMedication(r: DbMedicationRow): Medication {
  return {
    id: r.id,
    userId: r.userId,
    name: r.name,
    dosage: r.dosage,
    schedule: r.schedule,
    createdAt: new Date(r.createdAt),
  };
}

export function mapDailyLog(r: DbDailyLogRow): DailyLog {
  return {
    id: r.id,
    userId: r.userId,
    medicationId: r.medicationId,
    date: new Date(`${r.date}T12:00:00.000Z`),
    taken: r.taken,
    takenAt: r.takenAt ? new Date(r.takenAt) : null,
  };
}

export function mapPet(r: DbPetRow): Pet {
  return {
    userId: r.userId,
    level: r.level,
    xp: r.xp,
    hunger: r.hunger,
    happiness: r.happiness,
    health: r.health,
    lastFedAt: r.lastFedAt ? new Date(r.lastFedAt) : null,
    lastProcessedDate: r.lastProcessedDate
      ? new Date(`${r.lastProcessedDate}T12:00:00.000Z`)
      : null,
    streakFreezes: r.streakFreezes,
  };
}
