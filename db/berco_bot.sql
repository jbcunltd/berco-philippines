-- Berco Messenger assistant: state and log. Supabase project jbc-ops, schema berco_bot.
-- APPLIED 24 Dec 2026 in the Supabase SQL editor (Jumbo asked). Still to do: set the role's
-- password and put its connection string in Vercel as BERCO_BOT_DB_URL.
-- Same pattern as berco_answers: a dedicated login role that sees this schema only,
-- cannot delete, and is not the owner.

create schema if not exists berco_bot;

-- One row per webhook event, keyed on Meta's message id. Meta retries; the primary
-- key makes a retry a no-op.
create table if not exists berco_bot.events (
  mid          text primary key,
  psid         text not null,
  kind         text not null,
  received_at  timestamptz not null default now(),
  processed_at timestamptz,
  error        text
);

create table if not exists berco_bot.contacts (
  psid            text primary key,
  status          text not null default 'bot' check (status in ('bot', 'human')),
  step            text,
  area            text,
  path            text,
  pending         text,
  name            text,
  phone           text,
  email           text,            -- added 25 Dec 2026 (site visit bookings)
  address         text,            -- added 25 Dec 2026
  sent            text[] not null default '{}',
  last_bot        text,
  handover_reason text,
  handed_over_at  timestamptz,
  ai_day          date,
  ai_calls        int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Every message in and out, for the launch measure (reply rate, thread continuation).
create table if not exists berco_bot.messages (
  id        bigserial primary key,
  psid      text not null,
  direction text not null check (direction in ('in', 'out')),
  ref       text,
  body      text,
  intent    text,
  at        timestamptz not null default now()
);
create index if not exists messages_psid_at on berco_bot.messages (psid, at);

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'berco_bot_app') then
    create role berco_bot_app login nobypassrls;  -- password set by hand, never in this file
  end if;
end $$;

revoke all on schema berco_bot from public;
grant usage on schema berco_bot to berco_bot_app;
grant select, insert, update on berco_bot.events, berco_bot.contacts, berco_bot.messages to berco_bot_app;
grant usage on sequence berco_bot.messages_id_seq to berco_bot_app;

alter table berco_bot.events   enable row level security;
alter table berco_bot.events   force row level security;
alter table berco_bot.contacts enable row level security;
alter table berco_bot.contacts force row level security;
alter table berco_bot.messages enable row level security;
alter table berco_bot.messages force row level security;
create policy bot_all on berco_bot.events   for all to berco_bot_app using (true) with check (true);
create policy bot_all on berco_bot.contacts for all to berco_bot_app using (true) with check (true);
create policy bot_all on berco_bot.messages for all to berco_bot_app using (true) with check (true);
