-- Fix: policies that subquery auth.users caused "permission denied for table users"
-- for the authenticated role. Recreate policies using auth.jwt() ->> 'email'.

DROP POLICY IF EXISTS "user_select" ON public."User";
DROP POLICY IF EXISTS "user_insert" ON public."User";
DROP POLICY IF EXISTS "user_update" ON public."User";
DROP POLICY IF EXISTS "user_delete" ON public."User";
DROP POLICY IF EXISTS "pet_all" ON public."Pet";
DROP POLICY IF EXISTS "med_all" ON public."Medication";
DROP POLICY IF EXISTS "log_all" ON public."DailyLog";
DROP POLICY IF EXISTS "account_deny" ON public."Account";
DROP POLICY IF EXISTS "session_deny" ON public."Session";
DROP POLICY IF EXISTS "verification_deny" ON public."VerificationToken";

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

CREATE POLICY "account_deny" ON public."Account" FOR ALL TO authenticated
  USING (false) WITH CHECK (false);

CREATE POLICY "session_deny" ON public."Session" FOR ALL TO authenticated
  USING (false) WITH CHECK (false);

CREATE POLICY "verification_deny" ON public."VerificationToken" FOR ALL TO authenticated
  USING (false) WITH CHECK (false);
