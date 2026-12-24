-- Migration: table access for signed-in and signed-out visitors
-- Run this migration in your Supabase SQL editor. Safe to run again.

-- Signed-out visitors can only read featured markets
REVOKE ALL ON public.users FROM anon;
REVOKE ALL ON public.analysis_sessions FROM anon;
REVOKE ALL ON public.featured_markets FROM anon;
GRANT SELECT ON public.featured_markets TO anon;

-- Users can only see their own data. Only the server writes to this table.
REVOKE INSERT, UPDATE, DELETE ON public.users FROM authenticated;

DROP POLICY IF EXISTS "Users can view own data" ON public.users;
CREATE POLICY "Users can view own data" ON public.users
    FOR SELECT TO authenticated USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update own data" ON public.users;
