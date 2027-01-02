-- Prices the owner changes from the back office. Supabase project jbc-ops, schema berco_settings.
-- NOT APPLIED YET. Run it once by hand in the Supabase SQL editor. Then set the role's password
-- (never in this file) and put its connection string in Vercel as BERCO_SETTINGS_DB_URL.
-- Same pattern as berco_bot: a login role that sees this schema only and is not the owner.
-- It can read and change the one settings row, and read and add to the log. It cannot add or
-- delete a settings row, and it cannot change or delete a log line.

begin;

create schema if not exists berco_settings;

create table if not exists berco_settings.settings (
  id         int primary key default 1 check (id = 1),
  value      jsonb not null default '{}' check (jsonb_typeof(value) = 'object'),
  updated_at timestamptz not null default now()
);
-- Empty: the site shows the defaults in lib/settings.js until the first save.
insert into berco_settings.settings (id) values (1) on conflict (id) do nothing;

create table if not exists berco_settings.log (
  id         bigint generated always as identity primary key,
  request_id text not null unique,
  actor      text not null,
  action     text not null,
  before     jsonb not null,
  after      jsonb not null,
  at         timestamptz not null default now()
);

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'berco_settings_app') then
    create role berco_settings_app login nobypassrls;  -- password set by hand, never in this file
  end if;
end $$;

revoke all on schema berco_settings from public;
revoke all on all tables in schema berco_settings from public;
grant usage on schema berco_settings to berco_settings_app;
grant select, update (value, updated_at) on berco_settings.settings to berco_settings_app;
grant select, insert (request_id, actor, action, before, after) on berco_settings.log to berco_settings_app;

alter table berco_settings.settings enable row level security;
alter table berco_settings.settings force row level security;
alter table berco_settings.log      enable row level security;
alter table berco_settings.log      force row level security;
drop policy if exists app_read   on berco_settings.settings;
drop policy if exists app_change on berco_settings.settings;
drop policy if exists app_read   on berco_settings.log;
drop policy if exists app_add    on berco_settings.log;
create policy app_read   on berco_settings.settings for select to berco_settings_app using (true);
create policy app_change on berco_settings.settings for update to berco_settings_app using (true) with check (true);
create policy app_read   on berco_settings.log      for select to berco_settings_app using (true);
create policy app_add    on berco_settings.log      for insert to berco_settings_app with check (true);

commit;
