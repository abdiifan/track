-- Phase 2 — Reference / Config Tables
-- Replaces hardcoded arrays in filters.js with admin-editable tables.

create table excluded_storage_locations (
  code        text primary key,
  reason      text,
  added_by    uuid references profiles(id),
  added_at    timestamptz default now()
);

create table excluded_material_groups (
  group_name  text primary key,
  reason      text,
  added_by    uuid references profiles(id),
  added_at    timestamptz default now()
);

create table valuation_types (
  code   text primary key,
  label  text not null
);

create table stock_types (
  code   text primary key,
  label  text not null
);

insert into stock_types (code, label) values
  ('Q', 'Quality Inspection'),
  ('RDF', 'Regular Distribution Free stock')
on conflict do nothing;

-- RLS: readable by all authenticated users, writable only by admin.
alter table excluded_storage_locations enable row level security;
alter table excluded_material_groups enable row level security;
alter table valuation_types enable row level security;
alter table stock_types enable row level security;

create policy "read all authenticated" on excluded_storage_locations
  for select using (auth.role() = 'authenticated');
create policy "admin writes" on excluded_storage_locations
  for all using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "read all authenticated" on excluded_material_groups
  for select using (auth.role() = 'authenticated');
create policy "admin writes" on excluded_material_groups
  for all using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "read all authenticated" on valuation_types
  for select using (auth.role() = 'authenticated');
create policy "admin writes" on valuation_types
  for all using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "read all authenticated" on stock_types
  for select using (auth.role() = 'authenticated');
create policy "admin writes" on stock_types
  for all using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
