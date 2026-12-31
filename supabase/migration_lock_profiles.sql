-- Run once in the Supabase SQL editor — incremental follow-up to schema.sql (already run on the
-- live project on 2026-12-31). Stops people editing their own profiles row, which includes
-- is_admin, so nobody can make themselves an admin. Admins are still set from the SQL editor.

revoke update on public.profiles from anon, authenticated;
