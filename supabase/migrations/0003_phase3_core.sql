-- Phase 3 — Core Transactional Data (materials & stock)

create table materials (
  material_code   text primary key,
  description     text,
  material_group  text,
  valuation_type  text references valuation_types(code),
  is_medical      boolean generated always as (material_code ~ '^[1234]') stored
);

create table material_code_mapping (
  raw_code       text primary key,
  target_code    text references materials(material_code),
  target_desc    text
);

create table stock_balances (
  id               bigint generated always as identity primary key,
  snapshot_date    date not null,
  material_code    text references materials(material_code),
  storage_location text,
  stock_type       text references stock_types(code),
  qty              numeric not null default 0,
  unit_cost        numeric,
  expiry_date      date,
  batch_number     text,
  uploaded_by      uuid references profiles(id),
  created_at       timestamptz default now()
);

create index on stock_balances (snapshot_date, material_code);
create index on stock_balances (storage_location);

create table amc_records (
  id             bigint generated always as identity primary key,
  material_code  text references materials(material_code),
  plant_code     text,
  amc_value      numeric,
  period         date,
  uploaded_by    uuid references profiles(id),
  created_at     timestamptz default now()
);

create table dispatch_records (
  id                bigint generated always as identity primary key,
  material_code     text references materials(material_code),
  storage_location  text,
  stock_type        text references stock_types(code),
  delivery_ref      text,
  status            text,
  created_by        uuid references profiles(id),
  created_at        timestamptz default now()
);

-- RLS: readable by all authenticated users, writable by admin + data_manager.
alter table materials enable row level security;
alter table material_code_mapping enable row level security;
alter table stock_balances enable row level security;
alter table amc_records enable row level security;
alter table dispatch_records enable row level security;

do $$
declare t text;
begin
  foreach t in array array['materials','material_code_mapping','stock_balances','amc_records','dispatch_records']
  loop
    execute format('create policy "read all authenticated" on %I for select using (auth.role() = ''authenticated'')', t);
    execute format('create policy "admin and data_manager write" on %I for all using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in (''admin'',''data_manager'')))', t);
  end loop;
end $$;
