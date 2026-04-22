"use server";

import { randomUUID } from "crypto";
import { requireUserId } from "@/lib/app-user";
import { medicationScheduleSchema } from "@/lib/schedule";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const medPayload = z.object({
  name: z.string().min(1).max(120),
  dosage: z.string().min(1).max(120),
  timeOfDay: z.string().regex(/^\d{2}:\d{2}$/),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1),
});

export async function createMedicationAction(raw: z.infer<typeof medPayload>) {
  const userId = await requireUserId();
  const supabase = await createClient();

  const data = medPayload.parse(raw);
  const schedule = medicationScheduleSchema.parse({
    timeOfDay: data.timeOfDay,
    daysOfWeek: data.daysOfWeek,
  });

  const id = randomUUID();
  const { error } = await supabase.from("Medication").insert({
    id,
    userId,
    name: data.name,
    dosage: data.dosage,
    schedule,
  });
  if (error) throw error;

  revalidatePath("/");
  revalidatePath("/medications");
  revalidatePath("/progress");
  return { ok: true as const, id };
}

export async function updateMedicationAction(
  id: string,
  raw: z.infer<typeof medPayload>,
) {
  const userId = await requireUserId();
  const supabase = await createClient();

  const data = medPayload.parse(raw);
  const schedule = medicationScheduleSchema.parse({
    timeOfDay: data.timeOfDay,
    daysOfWeek: data.daysOfWeek,
  });

  const { data: existing, error: findErr } = await supabase
    .from("Medication")
    .select("id")
    .eq("id", id)
    .eq("userId", userId)
    .maybeSingle();
  if (findErr) throw findErr;
  if (!existing) throw new Error("Not found");

  const { error } = await supabase
    .from("Medication")
    .update({
      name: data.name,
      dosage: data.dosage,
      schedule,
    })
    .eq("id", id);
  if (error) throw error;

  revalidatePath("/");
  revalidatePath("/medications");
  revalidatePath("/progress");
  return { ok: true as const };
}

export async function deleteMedicationAction(id: string) {
  const userId = await requireUserId();
  const supabase = await createClient();

  const { data: existing, error: findErr } = await supabase
    .from("Medication")
    .select("id")
    .eq("id", id)
    .eq("userId", userId)
    .maybeSingle();
  if (findErr) throw findErr;
  if (!existing) throw new Error("Not found");

  const { error } = await supabase.from("Medication").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/");
  revalidatePath("/medications");
  revalidatePath("/progress");
  return { ok: true as const };
}
