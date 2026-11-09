-- =============================================================================
-- SnapBox: 05_profiles.sql
-- User Profiles and Auto-Registration Trigger
-- Connects auth.users -> public.profiles with Row Level Security (RLS)
-- =============================================================================

-- ─── 1. Create profiles table ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
    id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email       VARCHAR(255) NOT NULL,
    full_name   VARCHAR(100),
    role        public.app_role NOT NULL DEFAULT 'user',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS
  'User profile data linked to auth.users. Role defaults to "user" and cannot be self-modified.';

-- ─── 2. Enable RLS on profiles ───────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile; admins can view all profiles
CREATE POLICY "profiles_select_own_or_admin"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (
        id = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- Users can update their own profile (name, etc.) BUT cannot change their own role!
-- Admins can update any profile including the role.
CREATE POLICY "profiles_update_own_or_admin"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (
        id = auth.uid()
        OR public.get_user_role() = 'admin'
    )
    WITH CHECK (
        (
            id = auth.uid()
            -- Regular user cannot change role: new role must equal existing role
            AND (role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))
        )
        OR public.get_user_role() = 'admin'
    );

-- Only admins can delete profiles
CREATE POLICY "profiles_delete_admin_only"
    ON public.profiles
    FOR DELETE
    TO authenticated
    USING (public.get_user_role() = 'admin');

-- Authenticated users or triggers can insert their profile
CREATE POLICY "profiles_insert_own_or_admin"
    ON public.profiles
    FOR INSERT
    TO authenticated
    WITH CHECK (
        id = auth.uid()
        OR public.get_user_role() = 'admin'
    );

-- ─── 3. Grant table permissions ──────────────────────────────────────────────
GRANT ALL ON TABLE public.profiles TO postgres;
GRANT ALL ON TABLE public.profiles TO supabase_auth_admin;
GRANT SELECT, UPDATE, INSERT ON TABLE public.profiles TO authenticated;

-- ─── 4. Auto-Profile Creation Trigger on User Sign Up ────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    _name TEXT;
BEGIN
    _name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        split_part(NEW.email, '@', 1)
    );

    -- 1. Create Profile with default 'user' role
    INSERT INTO public.profiles (id, email, full_name, role, created_at, updated_at)
    VALUES (NEW.id, NEW.email, _name, 'user', NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;

    -- 2. Create User Role mapping
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user')
    ON CONFLICT (user_id, role) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ─── 5. Sync Role Changes from profiles to user_roles ────────────────────────
CREATE OR REPLACE FUNCTION public.sync_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        DELETE FROM public.user_roles WHERE user_id = NEW.id;
        INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, NEW.role);
    END IF;
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_role_updated ON public.profiles;
CREATE TRIGGER on_profile_role_updated
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_profile_role();

-- ─── 6. Update Custom Access Token Hook to read from profiles ────────────────
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    _user_role  public.app_role;
    _claims     JSONB;
BEGIN
    -- Check profiles table for the user's role
    SELECT role INTO _user_role
    FROM public.profiles
    WHERE id = (event->>'user_id')::UUID
    LIMIT 1;

    -- Fallback to user_roles table if profile doesn't exist
    IF _user_role IS NULL THEN
        SELECT role INTO _user_role
        FROM public.user_roles
        WHERE user_id = (event->>'user_id')::UUID
        LIMIT 1;
    END IF;

    _claims := event->'claims';

    IF _user_role IS NOT NULL THEN
        _claims := jsonb_set(_claims, '{user_role}', to_jsonb(_user_role::TEXT));
    ELSE
        _claims := jsonb_set(_claims, '{user_role}', '"user"');
    END IF;

    event := jsonb_set(event, '{claims}', _claims);
    RETURN event;
END;
$$;

-- ─── 7. Helper Function: Set / Promote Admin ─────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_user_role(target_email TEXT, new_role public.app_role)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    _uid UUID;
BEGIN
    SELECT id INTO _uid FROM auth.users WHERE email = target_email;
    IF _uid IS NULL THEN
        RAISE EXCEPTION 'User with email % not found', target_email;
    END IF;

    UPDATE public.profiles
    SET role = new_role, updated_at = NOW()
    WHERE id = _uid;

    DELETE FROM public.user_roles WHERE user_id = _uid;
    INSERT INTO public.user_roles (user_id, role) VALUES (_uid, new_role);
END;
$$;

COMMENT ON FUNCTION public.set_user_role(TEXT, public.app_role) IS
  'Helper function for database administrators to safely promote or change user roles.';

