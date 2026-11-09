-- =============================================================================
-- SnapBox: 06_photo_storage.sql
-- Enhancements for Phase 4: Local Photo Storage & Database Integration
-- Adds user_id, session_name, template_name, background_color, photo_type
-- and updates RLS deletion policies for user gallery management.
-- =============================================================================

-- ─── 1. Enhance public.sessions ──────────────────────────────────────────────
ALTER TABLE public.sessions
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS session_name VARCHAR(150) DEFAULT 'Sesi Photobooth',
    ADD COLUMN IF NOT EXISTS template_name VARCHAR(100) DEFAULT 'classic_vertical',
    ADD COLUMN IF NOT EXISTS background_color VARCHAR(30) DEFAULT '#FFFFFF';

-- Sync user_id with created_by for existing rows
UPDATE public.sessions SET user_id = created_by WHERE user_id IS NULL AND created_by IS NOT NULL;
UPDATE public.sessions SET created_by = user_id WHERE created_by IS NULL AND user_id IS NOT NULL;

-- ─── 2. Enhance public.photos ────────────────────────────────────────────────
ALTER TABLE public.photos
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS photo_type VARCHAR(20) DEFAULT 'original',
    ADD COLUMN IF NOT EXISTS file_path VARCHAR(500),
    ADD COLUMN IF NOT EXISTS file_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS mime_type VARCHAR(50) DEFAULT 'image/jpeg',
    ADD COLUMN IF NOT EXISTS file_size INT,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Check constraint for photo_type
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'photos_photo_type_check'
    ) THEN
        ALTER TABLE public.photos
            ADD CONSTRAINT photos_photo_type_check
            CHECK (photo_type IN ('original', 'edited', 'strip'));
    END IF;
END $$;

-- Sync filepath/filename for existing rows if any
UPDATE public.photos SET file_path = filepath WHERE file_path IS NULL AND filepath IS NOT NULL;
UPDATE public.photos SET file_name = filename WHERE file_name IS NULL AND filename IS NOT NULL;
UPDATE public.photos SET file_size = file_size_bytes WHERE file_size IS NULL AND file_size_bytes IS NOT NULL;
UPDATE public.photos SET created_at = captured_at WHERE created_at IS NULL AND captured_at IS NOT NULL;

-- ─── 3. Enhance public.strips template_name constraint ────────────────────────
-- Allow template names from Phase 3B: classic_vertical, modern_grid, vintage_film
ALTER TABLE public.strips DROP CONSTRAINT IF EXISTS strips_template_name_check;
ALTER TABLE public.strips
    ADD CONSTRAINT strips_template_name_check
    CHECK (template_name IN ('classic-4', 'wide-2', 'grid-2x2', 'single', 'classic_vertical', 'modern_grid', 'vintage_film'));

-- ─── 4. Update RLS Policies for Sessions & Strips Delete ─────────────────────
-- Allow session owner (or admin) to delete their own session (and cascades to photos/strips)
DROP POLICY IF EXISTS "sessions_delete_admin_only" ON public.sessions;
DROP POLICY IF EXISTS "sessions_delete_owner_or_admin" ON public.sessions;

CREATE POLICY "sessions_delete_owner_or_admin"
    ON public.sessions
    FOR DELETE
    TO authenticated
    USING (
        created_by = auth.uid()
        OR user_id = auth.uid()
        OR public.get_user_role() = 'admin'
    );

DROP POLICY IF EXISTS "strips_delete_admin_only" ON public.strips;
DROP POLICY IF EXISTS "strips_delete_owner_or_admin" ON public.strips;

CREATE POLICY "strips_delete_owner_or_admin"
    ON public.strips
    FOR DELETE
    TO authenticated
    USING (
        public.get_user_role() = 'admin'
        OR EXISTS (
            SELECT 1 FROM public.sessions s
            WHERE s.id = strips.session_id
              AND (s.created_by = auth.uid() OR s.user_id = auth.uid())
        )
    );

-- ─── 5. Indexes ──────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_photos_user_id ON public.photos(user_id);
CREATE INDEX IF NOT EXISTS idx_photos_photo_type ON public.photos(photo_type);

