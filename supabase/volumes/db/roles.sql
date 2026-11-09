-- =============================================================================
-- SnapBox: roles.sql
-- Sets passwords for Supabase internal database roles based on POSTGRES_PASSWORD
-- Executed on initial container bootstrap by migrate.sh
-- =============================================================================

\set pgpass `echo "$POSTGRES_PASSWORD"`

ALTER USER authenticator WITH PASSWORD :'pgpass';
ALTER USER pgbouncer WITH PASSWORD :'pgpass';
ALTER USER supabase_auth_admin WITH PASSWORD :'pgpass';
ALTER USER supabase_storage_admin WITH PASSWORD :'pgpass';

