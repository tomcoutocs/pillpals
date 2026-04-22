import { processMissedDayCatchup } from "@/lib/daily";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Simulated “daily job” endpoint for production schedulers (Vercel Cron, GitHub Actions, etc.).
 * Uses the service role to iterate all users (RLS-safe). Protect with CRON_SECRET.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "CRON_SECRET is not configured" },
      { status: 500 },
    );
  }

  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let supabase;
  try {
    supabase = createAdminClient();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "SUPABASE_SERVICE_ROLE_KEY is not configured (required to list users for cron)",
      },
      { status: 500 },
    );
  }

  const { data: users, error } = await supabase.from("User").select("id");
  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 },
    );
  }

  let penalties = 0;
  for (const u of users ?? []) {
    const r = await processMissedDayCatchup(u.id, supabase);
    penalties += r.penaltiesApplied;
  }

  return NextResponse.json({
    ok: true,
    users: users?.length ?? 0,
    penaltiesApplied: penalties,
  });
}
