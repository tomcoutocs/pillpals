import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Ensures a `User` row exists for the signed-in Supabase user and returns its id.
 */
async function ensureAppUserId(user: SupabaseUser): Promise<string> {
  const supabase = await createClient();
  const email =
    user.email ?? `user-${user.id.replace(/-/g, "").slice(0, 12)}@users.invalid`;

  const { data: byAuth } = await supabase
    .from("User")
    .select("id")
    .eq("supabase_auth_id", user.id)
    .maybeSingle();
  if (byAuth?.id) return byAuth.id;

  if (user.email) {
    const { data: byEmail } = await supabase
      .from("User")
      .select("id")
      .eq("email", user.email)
      .maybeSingle();
    if (byEmail?.id) {
      const { error } = await supabase
        .from("User")
        .update({ supabase_auth_id: user.id })
        .eq("id", byEmail.id);
      if (error) throw error;
      return byEmail.id;
    }
  }

  const nameFromMeta =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : undefined;

  const id = randomUUID();
  const { error: userErr } = await supabase.from("User").insert({
    id,
    email,
    name: nameFromMeta ?? user.email?.split("@")[0] ?? "Friend",
    supabase_auth_id: user.id,
  });
  if (userErr) throw userErr;

  const { error: petErr } = await supabase.from("Pet").insert({ userId: id });
  if (petErr) throw petErr;

  return id;
}

/**
 * Ensures a `Pet` row exists (defaults from DB). Repairs accounts created without a pet.
 */
async function ensurePetForUser(userId: string) {
  const supabase = await createClient();
  const { data, error: selErr } = await supabase
    .from("Pet")
    .select("userId")
    .eq("userId", userId)
    .maybeSingle();
  if (selErr) throw selErr;
  if (data) return;

  const { error: insErr } = await supabase.from("Pet").upsert(
    { userId },
    { onConflict: "userId", ignoreDuplicates: true },
  );
  if (insErr) throw insErr;
}

/** Use in Server Components, server actions, and loaders. Redirects to `/login` if anonymous. */
export async function requireUserId(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const id = await ensureAppUserId(user);
  await ensurePetForUser(id);
  return id;
}
