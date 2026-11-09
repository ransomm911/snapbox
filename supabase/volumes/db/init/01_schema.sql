-- =============================================================================
-- SnapBox: 01_schema.sql
-- Application table definitions
-- 
-- Runs AFTER the supabase/postgres image has set up:
--   auth.users, auth.sessions, etc.  (baked into the image)
-- 
-- We only create tables in the PUBLIC schema.
-- =============================================================================

-- ─── Enable required extension ───────────────────────────────────────────────
-- gen_random_uuid() is built-in since PostgreSQL 13+, but pgcrypto is loaded
-- by the supabase/postgres image anyway.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================================
-- HELPER FUNCTION
-- Reads the user's role from the JWT claim embedded by GoTrue.
-- Used by RLS policies to determine admin vs. regular user access.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', TRUE)::JSONB->>'user_role',
    'user'
  );
$$;

COMMENT ON FUNCTION public.get_user_role() IS
  'Reads the custom user_role claim from the Supabase JWT token. '
  'Returns "admin" or "user". Used by RLS policies.';

-- =============================================================================
-- TABLE: sessions
-- A single photobooth session.
-- max_photos is configurable (default = 4, range = 1-8).
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.sessions (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by      UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
    session_code    VARCHAR(8)  UNIQUE NOT NULL,
    max_photos      INT         NOT NULL DEFAULT 4
                                CHECK (max_photos BETWEEN 1 AND 8),
    photo_count     INT         NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'active'
                                CHECK (status IN ('active', 'completed', 'expired')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ
);

COMMENT ON TABLE public.sessions IS
  'A single photobooth session. max_photos configures how many photos '
  'are taken per session (default 4, configurable 1–8).';
COMMENT ON COLUMN public.sessions.session_code IS
  'Short human-readable code shown in the URL, e.g. "AB3X7K".';
COMMENT ON COLUMN public.sessions.max_photos IS
  'Configurable per session. Default = 4. Range = 1–8.';

-- =============================================================================
-- TABLE: photos
-- Individual frames captured during a session.
-- filter_params stores DIP algorithm parameters as JSON.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.photos (
    id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id       UUID         NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    filename         VARCHAR(255) NOT NULL,
    filepath         VARCHAR(500) NOT NULL,
    filter_name      VARCHAR(100) NOT NULL DEFAULT 'none',
    filter_params    JSONB        NOT NULL DEFAULT '{}',
    sequence_number  INT          NOT NULL DEFAULT 1
                                  CHECK (sequence_number BETWEEN 1 AND 8),
    width            INT,
    height           INT,
    file_size_bytes  INT,
    captured_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.photos IS
  'Individual captured photo frames within a session.';
COMMENT ON COLUMN public.photos.filter_params IS
  'DIP algorithm parameters, e.g. '
  '{"threshold": 128, "brightness": 0, "contrast": 1.0, "edge_threshold": 50}';
COMMENT ON COLUMN public.photos.filepath IS
  'Relative path inside the uploads volume, e.g. "photos/abc123.jpg".';

-- =============================================================================
-- TABLE: strips
-- Composed photo strip output images.
-- Templates: classic-4 | wide-2 | grid-2x2 | single
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.strips (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id      UUID         NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    filename        VARCHAR(255) NOT NULL,
    filepath        VARCHAR(500) NOT NULL,
    template_name   VARCHAR(100) NOT NULL
                    CHECK (template_name IN ('classic-4', 'wide-2', 'grid-2x2', 'single')),
    photo_count     INT          NOT NULL,
    width           INT,
    height          INT,
    download_count  INT          NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.strips IS
  'Composed photo strip output images. '
  'Templates: classic-4 (vertical), wide-2 (landscape), grid-2x2, single.';

-- =============================================================================
-- TABLE: filters
-- Registry of all available image filters.
-- category = "style"  → CSS-based (browser applies via CSS filter property)
-- category = "dip"    → Algorithm-based (custom Canvas ImageData processing)
-- params_schema stores the JSON schema for configurable slider parameters.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.filters (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(100) UNIQUE NOT NULL,
    display_name  VARCHAR(100) NOT NULL,
    category      VARCHAR(10)  NOT NULL DEFAULT 'style'
                  CHECK (category IN ('style', 'dip')),
    css_value     TEXT,
    params_schema JSONB        NOT NULL DEFAULT '{}',
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    sort_order    INT          NOT NULL DEFAULT 0
);

COMMENT ON TABLE public.filters IS
  'Available image filters. '
  'category=dip uses Canvas ImageData algorithms (server: Sharp). '
  'category=style uses CSS filter strings. '
  'params_schema defines UI slider controls per filter.';

-- =============================================================================
-- INDEXES for performance
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_photos_session_id
    ON public.photos(session_id);

CREATE INDEX IF NOT EXISTS idx_photos_session_sequence
    ON public.photos(session_id, sequence_number);

CREATE INDEX IF NOT EXISTS idx_strips_session_id
    ON public.strips(session_id);

CREATE INDEX IF NOT EXISTS idx_strips_created_at
    ON public.strips(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sessions_status
    ON public.sessions(status);

CREATE INDEX IF NOT EXISTS idx_sessions_code
    ON public.sessions(session_code);

CREATE INDEX IF NOT EXISTS idx_filters_active_order
    ON public.filters(is_active, sort_order);

