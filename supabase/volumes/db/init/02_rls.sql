-- =============================================================================
-- SnapBox: 02_rls.sql
-- Row Level Security (RLS) Policies
--
-- RLS controls WHICH ROWS each user can read/write/delete.
-- Without RLS, any authenticated user could access everyone's data.
--
-- Policy logic:
--   - filters:  Anyone can READ; only admins can WRITE
--   - sessions: Owner + admins can READ/UPDATE; only admins can DELETE
--   - photos:   Session owner + admins can READ/WRITE/DELETE
--   - strips:   PUBLIC can READ (gallery); session owner can INSERT; admins can DELETE
-- =============================================================================

-- =============================================================================
-- Enable RLS on all application tables
-- (Once enabled, NO rows are returned unless a matching policy allows it)
-- =============================================================================
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photos   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strips   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.filters  ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- FILTERS TABLE policies
-- =============================================================================

-- Anyone (even unauthenticated) can read active filters for the booth UI
CREATE POLICY "filters_select_active"
    ON public.filters
    FOR SELECT
    USING (is_active = TRUE);

-- Only admins can create, update, or delete filters
CREATE POLICY "filters_all_admin"
    ON public.filters
    FOR ALL
    TO authenticated
    USING (public.get_user_role() = 'admin')
    WITH CHECK (public.get_user_role() = 'admin');

-- =============================================================================
-- SESSIONS TABLE policies
-- =============================================================================

-- Authenticated users can create their own sessions
CREATE POLICY "sessions_insert_own"
    ON public.sessions
    FOR INSERT
    TO authenticated
    WITH CHECK (created_by = auth.uid());

-- Users see their own sessions; admins see everything
CREATE POLICY "sessions_select_owner_or_admin"
    ON public.sessions
    FOR SELECT
    TO authenticated
    USING (
        created_by = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- Users can update (e.g., complete) their own sessions; admins can update any
CREATE POLICY "sessions_update_owner_or_admin"
    ON public.sessions
    FOR UPDATE
    TO authenticated
    USING (
        created_by = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- Only admins can hard-delete sessions
CREATE POLICY "sessions_delete_admin_only"
    ON public.sessions
    FOR DELETE
    TO authenticated
    USING (public.get_user_role() = 'admin');

-- =============================================================================
-- PHOTOS TABLE policies
-- =============================================================================

-- Users can insert photos into sessions they own
CREATE POLICY "photos_insert_own_session"
    ON public.photos
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Users can read photos in their own sessions; admins read all
CREATE POLICY "photos_select_owner_or_admin"
    ON public.photos
    FOR SELECT
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Users can delete their own photos; admins can delete any
CREATE POLICY "photos_delete_owner_or_admin"
    ON public.photos
    FOR DELETE
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- =============================================================================
-- STRIPS TABLE policies
-- Gallery is PUBLIC — no login required to view the strip gallery
-- =============================================================================

-- Anyone can view strips (the public gallery)
CREATE POLICY "strips_select_public"
    ON public.strips
    FOR SELECT
    USING (TRUE);

-- Authenticated users can create strips for their own sessions
CREATE POLICY "strips_insert_own_session"
    ON public.strips
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Users can update their own strips (e.g., increment download_count); admins update any
CREATE POLICY "strips_update_owner_or_admin"
    ON public.strips
    FOR UPDATE
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = session_id
              AND s.created_by = auth.uid()
        )
    );

-- Only admins can delete strips from the gallery
CREATE POLICY "strips_delete_admin_only"
    ON public.strips
    FOR DELETE
    TO authenticated
    USING (public.get_user_role() = 'admin');

