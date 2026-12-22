-- Oasium Wellness V1: availability engine, booking operations, access control.
-- Business errors are raised as upper-case codes (for example SESSION_FULL)
-- that the server maps to messages.

create view class_session_overview with (security_invoker = true) as
select s.*,
  coalesce(b.booked, 0)::int as booked,
  (s.capacity - coalesce(b.booked, 0))::int as remaining
from class_sessions s
left join lateral (
  select count(*) as booked from class_bookings cb
  where cb.session_id = s.id and cb.status <> 'cancelled'
) b on true;

-- Availability -------------------------------------------------------------

-- Opening hours, working hours and time off. Commitments are checked apart,
-- because the exclusion constraint has the final say on them.
create function staff_is_working(p_staff_id uuid, p_starts_at timestamptz, p_ends_at timestamptz)
returns boolean
language sql stable set search_path = '' as $$
  with slot as (
    select p_starts_at at time zone 'Asia/Makassar' as s, p_ends_at at time zone 'Asia/Makassar' as e
  )
  select exists (
    select 1 from slot
    join public.opening_hours o on o.weekday = extract(dow from slot.s)
    join public.availability_rules r on r.weekday = o.weekday and r.staff_id = p_staff_id
    join public.staff_profiles p on p.id = r.staff_id and p.active
    where slot.s::date = slot.e::date
      and slot.s::time >= o.opens and slot.e::time <= o.closes
      and slot.s::time >= r.start_time and slot.e::time <= r.end_time
  ) and not exists (
    select 1 from public.availability_exceptions x
    where x.staff_id = p_staff_id and x.starts_at < p_ends_at and x.ends_at > p_starts_at
  )
$$;

-- Bookable start times of a service on a studio day, with who can provide it.
create function available_slots(p_activity_id uuid, p_date date, p_staff_id uuid default null)
returns table (starts_at timestamptz, ends_at timestamptz, staff_ids uuid[])
language sql stable set search_path = '' as $$
  with cfg as (select * from public.studio_settings),
  act as (
    select * from public.activities
    where id = p_activity_id and format = 'individual' and active
  ),
  candidate as (
    select g at time zone 'Asia/Makassar' as s,
      (g + make_interval(mins => act.duration_minutes)) at time zone 'Asia/Makassar' as e
    from cfg, act, generate_series(p_date::timestamp, p_date + interval '23 hours 59 minutes',
      make_interval(mins => cfg.slot_step_minutes)) g
  )
  select c.s, c.e, array_agg(sa.staff_id order by sa.staff_id)
  from candidate c
  cross join cfg
  join public.staff_activities sa on sa.activity_id = p_activity_id
    and (p_staff_id is null or sa.staff_id = p_staff_id)
  where c.s >= now() + make_interval(mins => cfg.lead_time_minutes)
    and c.s <= now() + make_interval(days => cfg.horizon_days)
    and public.staff_is_working(sa.staff_id, c.s, c.e)
    and not exists (
      select 1 from public.staff_commitments k
      where k.staff_id = sa.staff_id
        and k.period && tstzrange(c.s, c.e + make_interval(mins => cfg.buffer_minutes))
    )
  group by c.s, c.e
  order by c.s
$$;

-- Booking operations -------------------------------------------------------

-- An existing customer keeps their name: anyone can type anyone's email here.
create function upsert_customer(p_name text, p_email text) returns uuid
language plpgsql set search_path = '' as $$
declare v_id uuid; v_email text := lower(btrim(p_email));
begin
  insert into public.customers (name, email) values (btrim(p_name), v_email)
  on conflict (email) do nothing returning id into v_id;
  if v_id is null then
    select id into v_id from public.customers where email = v_email;
  end if;
  return v_id;
end $$;

create function book_class(p_session_id uuid, p_name text, p_email text, p_key uuid)
returns uuid
language plpgsql set search_path = '' as $$
declare v_session public.class_sessions; v_id uuid; v_constraint text;
begin
  -- Serialises double submissions of the same form.
  perform pg_advisory_xact_lock(hashtextextended(p_key::text, 0));
  select id into v_id from public.class_bookings where idempotency_key = p_key;
  if found then return v_id; end if;

  select * into v_session from public.class_sessions where id = p_session_id for update;
  if not found or v_session.status <> 'scheduled' or v_session.starts_at <= now() then
    raise exception 'SESSION_UNAVAILABLE';
  end if;

  begin
    insert into public.class_bookings (session_id, customer_id, price_cents, idempotency_key)
    values (p_session_id, public.upsert_customer(p_name, p_email), v_session.price_cents, p_key)
    returning id into v_id;
  exception when unique_violation then
    get stacked diagnostics v_constraint = constraint_name;
    if v_constraint = 'class_bookings_one_per_customer' then
      raise exception 'ALREADY_BOOKED';
    end if;
    raise;
  end;

  insert into public.payments (class_booking_id, amount_cents) values (v_id, v_session.price_cents);
  return v_id;
end $$;

-- p_staff_id null means automatic assignment: the qualified, available person
-- with the least committed time that day, then a stable order. When someone
-- else takes that slot first, the next person is tried.
create function book_appointment(
  p_activity_id uuid, p_starts_at timestamptz, p_staff_id uuid,
  p_name text, p_email text, p_key uuid
) returns uuid
language plpgsql set search_path = '' as $$
declare
  v_activity public.activities; v_cfg public.studio_settings;
  v_ends_at timestamptz; v_day tstzrange; v_customer uuid; v_id uuid; v_staff uuid;
  v_local timestamp := p_starts_at at time zone 'Asia/Makassar';
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key::text, 0));
  select id into v_id from public.individual_appointments where idempotency_key = p_key;
  if found then return v_id; end if;

  select * into v_activity from public.activities
  where id = p_activity_id and format = 'individual' and active;
  if not found then raise exception 'ACTIVITY_UNAVAILABLE'; end if;
  select * into v_cfg from public.studio_settings;

  if p_starts_at < now() + make_interval(mins => v_cfg.lead_time_minutes)
     or p_starts_at > now() + make_interval(days => v_cfg.horizon_days)
     or mod(extract(epoch from v_local::time)::int, v_cfg.slot_step_minutes * 60) <> 0 then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  if p_staff_id is not null and not exists (
    select 1 from public.staff_activities where staff_id = p_staff_id and activity_id = p_activity_id
  ) then
    raise exception 'STAFF_NOT_QUALIFIED';
  end if;

  v_ends_at := p_starts_at + make_interval(mins => v_activity.duration_minutes);
  v_day := tstzrange(date_trunc('day', v_local) at time zone 'Asia/Makassar',
                     (date_trunc('day', v_local) + interval '1 day') at time zone 'Asia/Makassar');
  v_customer := public.upsert_customer(p_name, p_email);

  for v_staff in
    select sa.staff_id
    from public.staff_activities sa
    where sa.activity_id = p_activity_id
      and (p_staff_id is null or sa.staff_id = p_staff_id)
      and public.staff_is_working(sa.staff_id, p_starts_at, v_ends_at)
    order by (
      select coalesce(sum(upper(c.period * v_day) - lower(c.period * v_day)), interval '0')
      from public.staff_commitments c
      where c.staff_id = sa.staff_id and c.period && v_day
    ), sa.staff_id
  loop
    begin
      insert into public.individual_appointments
        (activity_id, staff_id, customer_id, starts_at, ends_at, buffer_minutes,
         auto_assigned, price_cents, idempotency_key)
      values (p_activity_id, v_staff, v_customer, p_starts_at, v_ends_at, v_cfg.buffer_minutes,
        p_staff_id is null, v_activity.price_cents, p_key)
      returning id into v_id;
      insert into public.payments (appointment_id, amount_cents) values (v_id, v_activity.price_cents);
      return v_id;
    exception when exclusion_violation then
      null; -- Already busy: try the next eligible person.
    end;
  end loop;

  raise exception 'SLOT_UNAVAILABLE';
end $$;

-- Admin override of the person or time. The studio may ignore lead time.
create function move_appointment(p_id uuid, p_staff_id uuid, p_starts_at timestamptz) returns void
language plpgsql set search_path = '' as $$
declare v_appt public.individual_appointments; v_ends_at timestamptz;
begin
  select * into v_appt from public.individual_appointments where id = p_id for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if v_appt.status <> 'confirmed' then raise exception 'BOOKING_CLOSED'; end if;
  v_ends_at := p_starts_at + (v_appt.ends_at - v_appt.starts_at);
  if not public.staff_is_working(p_staff_id, p_starts_at, v_ends_at) then
    raise exception 'STAFF_UNAVAILABLE';
  end if;
  begin
    update public.individual_appointments
    set staff_id = p_staff_id, starts_at = p_starts_at, ends_at = v_ends_at,
      auto_assigned = auto_assigned and staff_id = p_staff_id
    where id = p_id;
  exception when exclusion_violation then
    raise exception 'STAFF_UNAVAILABLE';
  end;
end $$;

create function set_booking_status(p_id uuid, p_status booking_status) returns void
language plpgsql set search_path = '' as $$
declare v_starts_at timestamptz; v_is_class boolean := true;
begin
  select s.starts_at into v_starts_at
  from public.class_bookings b join public.class_sessions s on s.id = b.session_id where b.id = p_id;
  if not found then
    v_is_class := false;
    select starts_at into v_starts_at from public.individual_appointments where id = p_id;
    if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  end if;
  if p_status in ('completed', 'no_show') and v_starts_at > now() then
    raise exception 'BOOKING_NOT_STARTED';
  end if;
  if v_is_class then
    update public.class_bookings set status = p_status where id = p_id;
  else
    update public.individual_appointments set status = p_status where id = p_id;
  end if;
end $$;

create function submit_retreat_request(
  p_name text, p_email text, p_program_id uuid, p_start date, p_end date,
  p_participants int, p_duration_days int, p_category_slugs text[], p_notes text, p_key uuid
) returns text
language plpgsql set search_path = '' as $$
declare v_reference text;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key::text, 0));
  select reference into v_reference from public.custom_retreat_requests where idempotency_key = p_key;
  if found then return v_reference; end if;
  if p_start < (now() at time zone 'Asia/Makassar')::date then raise exception 'DATE_IN_PAST'; end if;
  insert into public.custom_retreat_requests
    (customer_id, program_id, preferred_start, preferred_end, participants, duration_days,
     category_slugs, notes, idempotency_key)
  values (public.upsert_customer(p_name, p_email), p_program_id, p_start, p_end, p_participants,
    p_duration_days, p_category_slugs, p_notes, p_key)
  returning reference into v_reference;
  return v_reference;
end $$;

-- Demo safety --------------------------------------------------------------

-- Records one write and returns false once the bucket is over its limit.
create function consume_quota(p_bucket text, p_limit int, p_window_seconds int) returns boolean
language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_bucket, 1));
  if (select count(*) from public.rate_limit_events
      where bucket = p_bucket
        and created_at > now() - make_interval(secs => p_window_seconds)) >= p_limit then
    return false;
  end if;
  insert into public.rate_limit_events (bucket) values (p_bucket);
  return true;
end $$;

-- Dashboard ----------------------------------------------------------------

create function admin_overview() returns jsonb
language sql stable set search_path = '' as $$
  with bounds as (
    select date_trunc('day', now() at time zone 'Asia/Makassar') at time zone 'Asia/Makassar' as today
  ),
  bookings as (
    select s.starts_at, b.status from public.class_bookings b
    join public.class_sessions s on s.id = b.session_id
    union all
    select starts_at, status from public.individual_appointments
  )
  select jsonb_build_object(
    'bookings_today', (select count(*) from bookings, bounds
      where status <> 'cancelled' and starts_at >= today and starts_at < today + interval '1 day'),
    'bookings_upcoming', (select count(*) from bookings where status = 'confirmed' and starts_at > now()),
    'occupancy_percent', (select coalesce(round(100.0 * sum(booked) / nullif(sum(capacity), 0)), 0)
      from public.class_session_overview, bounds
      where status = 'scheduled' and starts_at >= today and starts_at < today + interval '7 days'),
    'revenue_30_days_cents', (select coalesce(sum(amount_cents), 0) from public.payments
      where status = 'simulated_paid' and created_at > now() - interval '30 days'),
    'new_retreat_requests', (select count(*) from public.custom_retreat_requests where status = 'new')
  )
$$;
