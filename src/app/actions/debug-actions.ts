"use server";

import { requireUserId } from "@/lib/app-user";
import { mapPet } from "@/lib/db-mappers";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/** Local testing only — increments pet level by 1. */
export async function bumpPetLevelTestAction() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Level bump is only available in development.");
  }
  const userId = await requireUserId();
  const supabase = await createClient();

  const { data: petRow, error } = await supabase
    .from("Pet")
    .select("*")
    .eq("userId", userId)
    .maybeSingle();
  if (error) throw error;
  if (!petRow) throw new Error("Pet not found");

  const pet = mapPet(petRow);
  const nextLevel = pet.level + 1;

  const { error: upErr } = await supabase
    .from("Pet")
    .update({ level: nextLevel })
    .eq("userId", userId);
  if (upErr) throw upErr;

  revalidatePath("/");
  revalidatePath("/progress");
  return { ok: true as const, level: nextLevel };
}
