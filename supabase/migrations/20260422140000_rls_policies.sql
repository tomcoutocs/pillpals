-- Row Level Security for PillPal public tables (Supabase Auth JWT).
-- Apply after 20260421160000_pillpal_initial_schema.sql
--
-- IMPORTANT: Do not SELECT from auth.users in policies — the `authenticated` role
-- cannot read that table. Use auth.jwt() ->> 'email' for email matching.

ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Pet" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Medication" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."DailyLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."VerificationToken" ENABLE ROW LEVEL SECURITY;

-- "User": own row by supabase_auth_id, or legacy link by JWT email before id is set
CREATE POLICY "user_select" ON public."User" FOR SELECT TO authenticated
  USING (
    supabase_auth_id = auth.uid()::text
    OR (
      supabase_auth_id IS NULL
      AND email IS NOT NULL
      AND (auth.jwt() ->> 'email') IS NOT NULL
      AND lower(trim(email)) = lower(trim((auth.jwt() ->> 'email')))
    )
  );

CREATE POLICY "user_insert" ON public."User" FOR INSERT TO authenticated
  WITH CHECK (supabase_auth_id = auth.uid()::text);

CREATE POLICY "user_update" ON public."User" FOR UPDATE TO authenticated
  USING (
    supabase_auth_id = auth.uid()::text
    OR (
      supabase_auth_id IS NULL
      AND email IS NOT NULL
      AND (auth.jwt() ->> 'email') IS NOT NULL
      AND lower(trim(email)) = lower(trim((auth.jwt() ->> 'email')))
    )
  )
  WITH CHECK (supabase_auth_id = auth.uid()::text);

CREATE POLICY "user_delete" ON public."User" FOR DELETE TO authenticated
  USING (supabase_auth_id = auth.uid()::text);

-- Pet / Medication / DailyLog: same user visibility as parent "User"
CREATE POLICY "pet_all" ON public."Pet" FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public."User" u
      WHERE u.id = "Pet"."userId"
      AND (
        u.supabase_auth_id = auth.uid()::text
        OR (
          u.supabase_auth_id IS NULL
          AND u.email IS NOT NULL
          AND (auth.jwt() ->> 'email') IS NOT NULL
          AND lower(trim(u.email)) = lower(trim((auth.jwt() ->> 'email')))
        )
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public."User" u
      WHERE u.id = "Pet"."userId"
      AND (
        u.supabase_auth_id = auth.uid()::text
        OR (
          u.supabase_auth_id IS NULL
          AND u.email IS NOT NULL
          AND (auth.jwt() ->> 'email') IS NOT NULL
          AND lower(trim(u.email)) = lower(trim((auth.jwt() ->> 'email')))
        )
      )
    )
  );

CREATE POLICY "med_all" ON public."Medication" FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public."User" u
      WHERE u.id = "Medication"."userId"
      AND (
        u.supabase_auth_id = auth.uid()::text
        OR (
          u.supabase_auth_id IS NULL
          AND u.email IS NOT NULL
          AND (auth.jwt() ->> 'email') IS NOT NULL
          AND lower(trim(u.email)) = lower(trim((auth.jwt() ->> 'email')))
        )
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public."User" u
      WHERE u.id = "Medication"."userId"
      AND (
        u.supabase_auth_id = auth.uid()::text
        OR (
          u.supabase_auth_id IS NULL
          AND u.email IS NOT NULL
          AND (auth.jwt() ->> 'email') IS NOT NULL
          AND lower(trim(u.email)) = lower(trim((auth.jwt() ->> 'email')))
        )
      )
    )
  );

CREATE POLICY "log_all" ON public."DailyLog" FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public."User" u
      WHERE u.id = "DailyLog"."userId"
      AND (
        u.supabase_auth_id = auth.uid()::text
        OR (
          u.supabase_auth_id IS NULL
          AND u.email IS NOT NULL
          AND (auth.jwt() ->> 'email') IS NOT NULL
          AND lower(trim(u.email)) = lower(trim((auth.jwt() ->> 'email')))
        )
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public."User" u
      WHERE u.id = "DailyLog"."userId"
      AND (
        u.supabase_auth_id = auth.uid()::text
        OR (
          u.supabase_auth_id IS NULL
          AND u.email IS NOT NULL
          AND (auth.jwt() ->> 'email') IS NOT NULL
          AND lower(trim(u.email)) = lower(trim((auth.jwt() ->> 'email')))
        )
      )
    )
  );

-- NextAuth-era tables: block authenticated role (service role still bypasses RLS)
CREATE POLICY "account_deny" ON public."Account" FOR ALL TO authenticated
  USING (false) WITH CHECK (false);

CREATE POLICY "session_deny" ON public."Session" FOR ALL TO authenticated
  USING (false) WITH CHECK (false);

CREATE POLICY "verification_deny" ON public."VerificationToken" FOR ALL TO authenticated
  USING (false) WITH CHECK (false);
