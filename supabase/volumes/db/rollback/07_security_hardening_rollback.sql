-- =============================================================================
-- SnapBox: 07_security_hardening_rollback.sql
-- Phase 02 (SB-P2-003): Rollback script restoring pre-migration privileges & RLS
-- =============================================================================

BEGIN;

-- ─── 1. Restore Strips RLS Policy ─────────────────────────────────────────────
DROP POLICY IF EXISTS "strips_select_owner_or_admin" ON public.strips;
DROP POLICY IF EXISTS "strips_select_public" ON public.strips;

CREATE POLICY "strips_select_public"
    ON public.strips
    FOR SELECT
    USING (TRUE);

-- ─── 2. Restore Function EXECUTE Privileges ───────────────────────────────────
GRANT EXECUTE ON FUNCTION public.set_user_role(TEXT, public.app_role) TO PUBLIC, anon, authenticated, postgres, service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO PUBLIC, anon, authenticated, postgres, service_role;
GRANT EXECUTE ON FUNCTION public.sync_profile_role() TO PUBLIC, anon, authenticated, postgres, service_role;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO PUBLIC, anon, authenticated, postgres, service_role;

REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin, postgres, service_role;

-- ─── 3. Restore Public Table & Sequence Privileges ────────────────────────────
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE
    public.profiles,
    public.user_roles,
    public.sessions,
    public.photos,
    public.strips,
    public.filters
TO anon, authenticated;

GRANT USAGE, SELECT, UPDATE ON SEQUENCE public.user_roles_id_seq TO anon, authenticated;

COMMIT;
