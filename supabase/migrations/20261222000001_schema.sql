-- Oasium Wellness V1: tables, constraints and integrity triggers.
-- The browser never talks to this database: only the Next.js server does,
-- through the service role. See the "Access control" section at the end of
-- 20261222000003_demo_data.sql.

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;

create type activity_format as enum ('group', 'individual');
create type session_status as enum ('scheduled', 'cancelled');
create type booking_status as enum ('confirmed', 'cancelled', 'completed', 'no_show');
create type payment_status as enum ('simulated_paid', 'voided');
create type commitment_source as enum ('class', 'appointment', 'retreat');
create type retreat_request_status as enum ('new', 'in_review', 'proposal_sent', 'accepted', 'rejected');

-- Studio -------------------------------------------------------------------

create table studio_settings (
  id boolean primary key default true check (id),
  name text not null,
  address text not null,
  phone text not null,
  email text not null,
  timezone text not null default 'Asia/Makassar' check (timezone = 'Asia/Makassar'),
  currency text not null default 'EUR' check (currency = 'EUR'),
  lead_time_minutes int not null default 120 check (lead_time_minutes between 0 and 10080),
  horizon_days int not null default 60 check (horizon_days between 1 and 365),
  buffer_minutes int not null default 15 check (buffer_minutes between 0 and 120),
  slot_step_minutes int not null default 30 check (slot_step_minutes in (15, 30, 60)),
  cancellation_policy text not null,
  updated_at timestamptz not null default now()
);

-- A weekday without a row is a closed day. 0 = Sunday, as in extract(dow).
create table opening_hours (
  weekday int primary key check (weekday between 0 and 6),
  opens time not null,
  closes time not null,
  check (closes > opens)
);

-- Catalogue ----------------------------------------------------------------

create table activity_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  image text,
  sort_order int not null default 0
);

create table activities (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references activity_categories (id) on delete restrict,
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 80),
  summary text not null check (char_length(summary) <= 200),
  description text not null check (char_length(description) <= 2000),
  image text,
  format activity_format not null,
  level text,
  duration_minutes int not null check (duration_minutes between 15 and 240),
  price_cents int not null check (price_cents between 0 and 1000000),
  capacity int check (capacity between 1 and 100),
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Only group classes have a capacity.
  check ((format = 'group') = (capacity is not null))
);
create index on activities (category_id, sort_order);

-- Staff --------------------------------------------------------------------

create table staff_profiles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 80),
  role text not null check (char_length(role) <= 80),
  bio text not null check (char_length(bio) <= 2000),
  portrait text,
  specialties text[] not null default '{}',
  certifications text[] not null default '{}',
  languages text[] not null default '{}',
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table staff_activities (
  staff_id uuid not null references staff_profiles (id) on delete cascade,
  activity_id uuid not null references activities (id) on delete cascade,
  primary key (staff_id, activity_id)
);
create index on staff_activities (activity_id);

create table availability_rules (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff_profiles (id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  check (end_time > start_time)
);
create index on availability_rules (staff_id, weekday);

create table availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff_profiles (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text check (char_length(reason) <= 120),
  check (ends_at > starts_at)
);
create index on availability_exceptions (staff_id, starts_at);

-- Every period during which someone is busy, whatever the reason. An exclusion
-- constraint only covers one table, so classes, appointments and retreats all
-- project their schedule here through triggers. Never write to it directly.
create table staff_commitments (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff_profiles (id) on delete restrict,
  period tstzrange not null check (not isempty(period)),
  source_type commitment_source not null,
  source_id uuid not null,
  unique (source_type, source_id, staff_id),
  constraint staff_commitments_no_overlap
    exclude using gist (staff_id with =, period with &&)
);

-- Customers and bookings ---------------------------------------------------

create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null unique check (email = lower(btrim(email)) and char_length(email) <= 160),
  -- Fictional seed customers are readable in the admin; visitors are masked.
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table class_sessions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities (id) on delete restrict,
  staff_id uuid not null references staff_profiles (id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity int not null check (capacity between 1 and 100),
  price_cents int not null check (price_cents between 0 and 1000000),
  status session_status not null default 'scheduled',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index on class_sessions (starts_at);
create index on class_sessions (activity_id, starts_at);
create index on class_sessions (staff_id, starts_at);

create function new_reference(p_prefix text) returns text
language sql volatile set search_path = '' as $$
  -- No 0/O or 1/I/L, so a reference can be read aloud.
  select p_prefix || '-' || string_agg(
    substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, 8)
$$;

create table class_bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default new_reference('OC'),
  session_id uuid not null references class_sessions (id) on delete restrict,
  customer_id uuid not null references customers (id) on delete restrict,
  status booking_status not null default 'confirmed',
  price_cents int not null check (price_cents >= 0),
  idempotency_key uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index class_bookings_one_per_customer
  on class_bookings (session_id, customer_id) where status <> 'cancelled';
create index on class_bookings (customer_id);
create index on class_bookings (created_at desc);

create table individual_appointments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default new_reference('OS'),
  activity_id uuid not null references activities (id) on delete restrict,
  staff_id uuid not null references staff_profiles (id) on delete restrict,
  customer_id uuid not null references customers (id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  -- Kept per appointment so changing the setting never moves existing ones.
  buffer_minutes int not null check (buffer_minutes >= 0),
  auto_assigned boolean not null default false,
  status booking_status not null default 'confirmed',
  price_cents int not null check (price_cents >= 0),
  idempotency_key uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index on individual_appointments (starts_at);
create index on individual_appointments (staff_id, starts_at);
create index on individual_appointments (customer_id);
create index on individual_appointments (created_at desc);

create table payments (
  id uuid primary key default gen_random_uuid(),
  class_booking_id uuid unique references class_bookings (id) on delete restrict,
  appointment_id uuid unique references individual_appointments (id) on delete restrict,
  amount_cents int not null check (amount_cents >= 0),
  currency text not null default 'EUR' check (currency = 'EUR'),
  provider text not null default 'simulated' check (provider = 'simulated'),
  status payment_status not null default 'simulated_paid',
  created_at timestamptz not null default now(),
  check (num_nonnulls(class_booking_id, appointment_id) = 1)
);

-- Retreats -----------------------------------------------------------------

create table retreat_programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 80),
  summary text not null check (char_length(summary) <= 200),
  description text not null check (char_length(description) <= 2000),
  image text,
  duration_days int not null check (duration_days between 1 and 30),
  price_cents int not null check (price_cents >= 0),
  group_size int not null check (group_size between 1 and 100),
  -- One { "title", "description" } object per day.
  program jsonb not null default '[]' check (jsonb_typeof(program) = 'array'),
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table retreat_sessions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references retreat_programs (id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  status session_status not null default 'scheduled',
  check (ends_on >= starts_on),
  unique (program_id, starts_on)
);
create index on retreat_sessions (starts_on);

create table retreat_activities (
  program_id uuid not null references retreat_programs (id) on delete cascade,
  activity_id uuid not null references activities (id) on delete cascade,
  primary key (program_id, activity_id)
);

create table retreat_staff (
  program_id uuid not null references retreat_programs (id) on delete cascade,
  staff_id uuid not null references staff_profiles (id) on delete restrict,
  primary key (program_id, staff_id)
);

create table custom_retreat_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default new_reference('OR'),
  customer_id uuid not null references customers (id) on delete restrict,
  program_id uuid references retreat_programs (id) on delete set null,
  preferred_start date not null,
  preferred_end date not null,
  participants int not null check (participants between 1 and 30),
  duration_days int not null check (duration_days between 1 and 30),
  category_slugs text[] not null default '{}',
  notes text not null default '' check (char_length(notes) <= 600),
  status retreat_request_status not null default 'new',
  internal_notes text not null default '' check (char_length(internal_notes) <= 1000),
  proposal text not null default '' check (char_length(proposal) <= 1000),
  proposal_cents int check (proposal_cents >= 0),
  idempotency_key uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (preferred_end >= preferred_start)
);
create index on custom_retreat_requests (status, created_at desc);

-- Counts recent writes, per visitor and overall. Keys are hashed by the server.
create table rate_limit_events (
  id bigint generated always as identity primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);
create index on rate_limit_events (bucket, created_at);

-- Integrity triggers -------------------------------------------------------

create function touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['studio_settings', 'activities', 'staff_profiles', 'class_sessions',
    'class_bookings', 'individual_appointments', 'retreat_programs', 'custom_retreat_requests']
  loop
    execute format('create trigger touch_updated_at before update on public.%I
      for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- Staff must be qualified, and the format must match the kind of booking.
create function check_assignment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from public.activities a
    where a.id = new.activity_id and a.format = tg_argv[0]::public.activity_format
  ) then
    raise exception 'WRONG_FORMAT';
  end if;
  if not exists (
    select 1 from public.staff_activities sa
    where sa.staff_id = new.staff_id and sa.activity_id = new.activity_id
  ) then
    raise exception 'STAFF_NOT_QUALIFIED';
  end if;
  return new;
end $$;

create trigger check_assignment before insert or update of staff_id, activity_id on class_sessions
  for each row execute function check_assignment('group');
create trigger check_assignment before insert or update of staff_id, activity_id on individual_appointments
  for each row execute function check_assignment('individual');

-- Locks the session row, so concurrent bookings of the last place queue up.
create function check_class_capacity() returns trigger
language plpgsql set search_path = '' as $$
declare v_session public.class_sessions;
begin
  if new.status = 'cancelled' then
    return new;
  end if;
  select * into v_session from public.class_sessions where id = new.session_id for update;
  if v_session.status <> 'scheduled' then
    raise exception 'SESSION_UNAVAILABLE';
  end if;
  if (select count(*) from public.class_bookings b
      where b.session_id = new.session_id and b.status <> 'cancelled') >= v_session.capacity then
    raise exception 'SESSION_FULL';
  end if;
  return new;
end $$;
create trigger check_class_capacity before insert or update of session_id on class_bookings
  for each row execute function check_class_capacity();

create function check_session_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'ALREADY_CANCELLED';
  end if;
  if new.capacity < (select count(*) from public.class_bookings b
      where b.session_id = new.id and b.status <> 'cancelled') then
    raise exception 'CAPACITY_BELOW_BOOKINGS';
  end if;
  if new.activity_id <> old.activity_id
     and exists (select 1 from public.class_bookings b where b.session_id = new.id) then
    raise exception 'SESSION_HAS_BOOKINGS';
  end if;
  return new;
end $$;
create trigger check_session_update before update on class_sessions
  for each row execute function check_session_update();

-- A cancelled booking has released its place: it cannot be revived.
create function check_booking_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'ALREADY_CANCELLED';
  end if;
  return new;
end $$;
create trigger check_booking_update before update on class_bookings
  for each row execute function check_booking_update();
create trigger check_booking_update before update on individual_appointments
  for each row execute function check_booking_update();

create function void_payment() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.payments set status = 'voided'
  where class_booking_id = new.id or appointment_id = new.id;
  return null;
end $$;
create trigger void_payment after update of status on class_bookings
  for each row when (new.status = 'cancelled' and old.status <> 'cancelled')
  execute function void_payment();
create trigger void_payment after update of status on individual_appointments
  for each row when (new.status = 'cancelled' and old.status <> 'cancelled')
  execute function void_payment();

create function cancel_session_bookings() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.class_bookings set status = 'cancelled'
  where session_id = new.id and status = 'confirmed';
  return null;
end $$;
create trigger cancel_session_bookings after update of status on class_sessions
  for each row when (new.status = 'cancelled' and old.status <> 'cancelled')
  execute function cancel_session_bookings();

-- Projections into staff_commitments ---------------------------------------

create function sync_class_commitment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op <> 'INSERT' then
    delete from public.staff_commitments where source_type = 'class' and source_id = old.id;
  end if;
  if tg_op <> 'DELETE' and new.status = 'scheduled' then
    insert into public.staff_commitments (staff_id, period, source_type, source_id)
    values (new.staff_id, tstzrange(new.starts_at, new.ends_at), 'class', new.id);
  end if;
  return null;
end $$;
create trigger sync_commitment after insert or delete or update of staff_id, starts_at, ends_at, status
  on class_sessions for each row execute function sync_class_commitment();

create function sync_appointment_commitment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op <> 'INSERT' then
    delete from public.staff_commitments where source_type = 'appointment' and source_id = old.id;
  end if;
  if tg_op <> 'DELETE' and new.status <> 'cancelled' then
    insert into public.staff_commitments (staff_id, period, source_type, source_id)
    values (new.staff_id,
      tstzrange(new.starts_at, new.ends_at + make_interval(mins => new.buffer_minutes)),
      'appointment', new.id);
  end if;
  return null;
end $$;
create trigger sync_commitment after insert or delete or update of staff_id, starts_at, ends_at, status
  on individual_appointments for each row execute function sync_appointment_commitment();

-- A retreat takes its staff for whole studio days.
create function sync_retreat_commitments() returns trigger
language plpgsql set search_path = '' as $$
declare v_program uuid;
begin
  v_program := case when tg_op = 'DELETE' then old.program_id else new.program_id end;
  if tg_table_name = 'retreat_sessions' and tg_op <> 'INSERT' then
    delete from public.staff_commitments where source_type = 'retreat' and source_id = old.id;
  end if;
  delete from public.staff_commitments c using public.retreat_sessions s
  where c.source_type = 'retreat' and c.source_id = s.id and s.program_id = v_program;
  insert into public.staff_commitments (staff_id, period, source_type, source_id)
  select rs.staff_id,
    tstzrange(s.starts_on::timestamp at time zone 'Asia/Makassar',
              (s.ends_on + 1)::timestamp at time zone 'Asia/Makassar'),
    'retreat', s.id
  from public.retreat_sessions s
  join public.retreat_staff rs on rs.program_id = s.program_id
  where s.program_id = v_program and s.status = 'scheduled';
  return null;
end $$;
create trigger sync_commitments after insert or update or delete on retreat_sessions
  for each row execute function sync_retreat_commitments();
create trigger sync_commitments after insert or delete on retreat_staff
  for each row execute function sync_retreat_commitments();
