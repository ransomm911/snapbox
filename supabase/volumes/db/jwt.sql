-- =============================================================================
-- SnapBox: jwt.sql
-- Configures database-level JWT secret and expiry parameters
-- Used by PostgREST and internal Supabase functions for token verification
-- =============================================================================

\set jwt_secret `echo "$JWT_SECRET"`
\set jwt_exp `echo "$JWT_EXP"`

ALTER DATABASE postgres SET "app.settings.jwt_secret" TO :'jwt_secret';
ALTER DATABASE postgres SET "app.settings.jwt_exp" TO :'jwt_exp';

