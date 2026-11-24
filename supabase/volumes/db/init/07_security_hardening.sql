-- =============================================================================
-- SnapBox: 07_security_hardening.sql
-- Phase 02 (SB-P2-003): Database Privilege & RLS Security Hardening (SEC-01, SEC-02)
-- Idempotent migration for public schema functions, tables, sequences, and strips RLS
-- =============================================================================

BEGIN;

-- ─── 1. Function EXECUTE Privilege Hardening (SEC-01) ─────────────────────────
REVOKE ALL ON FUNCTION public.set_user_role(TEXT, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_user_role(TEXT, public.app_role) TO postgres, service_role;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO postgres, service_role;

REVOKE ALL ON FUNCTION public.sync_profile_role() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_profile_role() TO postgres, service_role;

REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin, postgres, service_role;

REVOKE ALL ON FUNCTION public.get_user_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated, postgres, service_role;

-- ─── 2. Public Table & Sequence Privilege Hardening ───────────────────────────
REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLE
    public.profiles,
    public.user_roles,
    public.sessions,
    public.photos,
    public.strips,
    public.filters
FROM anon, authenticated;

REVOKE INSERT, UPDATE, DELETE ON TABLE
    public.profiles,
    public.user_roles,
    public.sessions,
    public.photos,
    public.strips,
    public.filters
FROM anon;

REVOKE USAGE, UPDATE ON SEQUENCE public.user_roles_id_seq FROM anon;

-- ─── 3. Strips RLS Policy Hardening (SEC-02) ──────────────────────────────────
DROP POLICY IF EXISTS "strips_select_public" ON public.strips;
DROP POLICY IF EXISTS "strips_select_owner_or_admin" ON public.strips;

CREATE POLICY "strips_select_owner_or_admin"
    ON public.strips
    FOR SELECT
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1
            FROM public.sessions s
            WHERE s.id = strips.session_id
              AND (s.created_by = auth.uid() OR s.user_id = auth.uid())
        )
    );

COMMIT;
