import { z } from "zod";

/** 0 = Sunday … 6 = Saturday (JavaScript `Date#getDay`). */
export const medicationScheduleSchema = z.object({
  timeOfDay: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm"),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1),
});

export type MedicationSchedule = z.infer<typeof medicationScheduleSchema>;

export function parseSchedule(raw: unknown): MedicationSchedule {
  return medicationScheduleSchema.parse(raw);
}

export function isScheduledOnDay(schedule: MedicationSchedule, jsDay: number): boolean {
  return schedule.daysOfWeek.includes(jsDay);
}
