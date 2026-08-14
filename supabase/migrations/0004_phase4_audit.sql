-- Phase 4 — Audit Trail (append-only, tied to a user)

create table audit_log (
  id          bigint generated always as identity primary key,
  user_id     uuid references profiles(id),
  action      text not null,
  table_name  text,
  record_id   text,
  old_value   jsonb,
  new_value   jsonb,
  created_at  timestamptz default now()
);

revoke delete, update on audit_log from authenticated;

alter table audit_log enable row level security;

create policy "admin and auditor read" on audit_log
  for select using (exists (
    select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','auditor')
  ));

create policy "everyone inserts" on audit_log
  for insert with check (auth.role() = 'authenticated');
