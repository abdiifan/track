-- Phase 1 — Roles & Access
-- Constrain profiles.role to a known set instead of free text.

alter table profiles
  add constraint profiles_role_check
  check (role in ('admin', 'data_manager', 'viewer', 'auditor'));

-- role meanings:
--   admin        full access: manage users/roles, upload data, edit config tables
--   data_manager can upload files (app_files) but not manage users
--   viewer       read-only across all dashboard pages
--   auditor      read-only + export, flagged separately for reporting

alter table profiles enable row level security;

create policy "profiles: users read own row"
  on profiles for select
  using (auth.uid() = id);

create policy "profiles: admin reads all rows"
  on profiles for select
  using (exists (
    select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

create policy "profiles: admin updates role"
  on profiles for update
  using (exists (
    select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'
  ));
