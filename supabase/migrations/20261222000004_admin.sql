-- Oasium Wellness V1: read models and operations of the admin.
-- The admin has no login. Names, emails and notes typed by visitors are masked
-- here, in the views it reads, so neither a page nor a search can reveal them.

-- Masking ------------------------------------------------------------------

create function mask_name(p_name text, p_is_demo boolean) returns text
language sql immutable set search_path = '' as $$
  select case when p_is_demo then p_name else regexp_replace(p_name, '(\S)\S*', '\1•••', 'g') end
$$;

create function mask_email(p_email text, p_is_demo boolean) returns text
language sql immutable set search_path = '' as $$
  select case when p_is_demo then p_email else left(p_email, 1) || '•••@•••' end
$$;

-- Read models --------------------------------------------------------------

-- Class places and individual sessions, in one list.
create view booking_overview with (security_invoker = true) as
select b.id, 'class'::text as kind, b.reference, b.status, b.price_cents, b.created_at,
  s.starts_at, s.ends_at, s.id as session_id, s.activity_id, a.name as activity_name,
  s.staff_id, p.name as staff_name, false as auto_assigned,
  c.id as customer_id, mask_name(c.name, c.is_demo) as customer_name,
  mask_email(c.email, c.is_demo) as customer_email, pay.status as payment_status
from class_bookings b
join class_sessions s on s.id = b.session_id
join activities a on a.id = s.activity_id
join staff_profiles p on p.id = s.staff_id
join customers c on c.id = b.customer_id
left join payments pay on pay.class_booking_id = b.id
union all
select i.id, 'individual', i.reference, i.status, i.price_cents, i.created_at,
  i.starts_at, i.ends_at, null, i.activity_id, a.name,
  i.staff_id, p.name, i.auto_assigned,
  c.id, mask_name(c.name, c.is_demo), mask_email(c.email, c.is_demo), pay.status
from individual_appointments i
join activities a on a.id = i.activity_id
join staff_profiles p on p.id = i.staff_id
join customers c on c.id = i.customer_id
left join payments pay on pay.appointment_id = i.id;

create view customer_overview with (security_invoker = true) as
select c.id, mask_name(c.name, c.is_demo) as name, mask_email(c.email, c.is_demo) as email,
  c.is_demo, c.created_at,
  coalesce(b.bookings, 0)::int as bookings, coalesce(b.paid_cents, 0)::int as paid_cents, b.last_visit,
  (select count(*) from custom_retreat_requests r where r.customer_id = c.id)::int as requests
from customers c
left join (
  select customer_id, count(*) as bookings,
    sum(price_cents) filter (where payment_status = 'simulated_paid') as paid_cents,
    max(starts_at) filter (where status <> 'cancelled' and starts_at <= now()) as last_visit
  from booking_overview group by customer_id
) b on b.customer_id = c.id;

create view retreat_request_overview with (security_invoker = true) as
select r.id, r.reference, r.status, r.preferred_start, r.preferred_end, r.participants, r.duration_days,
  r.category_slugs, r.internal_notes, r.proposal, r.proposal_cents, r.created_at, r.updated_at,
  case when c.is_demo or r.notes = '' then r.notes else 'Hidden, as a visitor wrote it.' end as notes,
  r.program_id, p.name as program_name, r.customer_id,
  mask_name(c.name, c.is_demo) as customer_name, mask_email(c.email, c.is_demo) as customer_email
from custom_retreat_requests r
join customers c on c.id = r.customer_id
left join retreat_programs p on p.id = r.program_id;

-- Everything that fills someone's day. target_id is the record to open.
create view calendar_entries with (security_invoker = true) as
select 'class'::text as kind, s.id as target_id, a.name as title, s.activity_id, s.staff_id,
  p.name as staff_name, s.starts_at, s.ends_at, s.booked, s.capacity,
  not staff_is_working(s.staff_id, s.starts_at, s.ends_at) as outside_hours
from class_session_overview s
join activities a on a.id = s.activity_id
join staff_profiles p on p.id = s.staff_id
where s.status = 'scheduled'
union all
select 'individual', i.id, a.name, i.activity_id, i.staff_id, p.name, i.starts_at, i.ends_at, null, null,
  not staff_is_working(i.staff_id, i.starts_at, i.ends_at)
from individual_appointments i
join activities a on a.id = i.activity_id
join staff_profiles p on p.id = i.staff_id
where i.status <> 'cancelled'
union all
select 'retreat', r.id, r.name, null, c.staff_id, p.name, lower(c.period), upper(c.period), null, null, false
from staff_commitments c
join retreat_sessions s on s.id = c.source_id
join retreat_programs r on r.id = s.program_id
join staff_profiles p on p.id = c.staff_id
where c.source_type = 'retreat'
union all
select 'time_off', x.staff_id, coalesce(nullif(x.reason, ''), 'Time off'), null, x.staff_id, p.name,
  x.starts_at, x.ends_at, null, null, false
from availability_exceptions x
join staff_profiles p on p.id = x.staff_id;

create or replace function admin_overview() returns jsonb
language sql stable set search_path = '' as $$
  with bounds as (
    select date_trunc('day', now() at time zone 'Asia/Makassar') at time zone 'Asia/Makassar' as today
  ),
  revenue as (
    select b.activity_name as name, sum(b.price_cents)::int as cents
    from public.booking_overview b
    where b.payment_status = 'simulated_paid' and b.created_at > now() - interval '30 days'
    group by b.activity_name
  )
  select jsonb_build_object(
    'bookings_today', (select count(*) from public.booking_overview, bounds
      where status <> 'cancelled' and starts_at >= today and starts_at < today + interval '1 day'),
    'bookings_upcoming', (select count(*) from public.booking_overview
      where status = 'confirmed' and starts_at > now()),
    'occupancy_percent', (select coalesce(round(100.0 * sum(booked) / nullif(sum(capacity), 0)), 0)
      from public.class_session_overview, bounds
      where status = 'scheduled' and starts_at >= today and starts_at < today + interval '7 days'),
    'revenue_30_days_cents', (select coalesce(sum(cents), 0) from revenue),
    'revenue_by_activity', (select coalesce(jsonb_agg(to_jsonb(r) order by r.cents desc, r.name), '[]') from revenue r),
    'new_retreat_requests', (select count(*) from public.custom_retreat_requests where status = 'new')
  )
$$;

-- Bookings -----------------------------------------------------------------

-- Same as before, but a class of a deactivated activity can no longer be booked.
create or replace function book_class(p_session_id uuid, p_name text, p_email text, p_key uuid)
returns uuid
language plpgsql set search_path = '' as $$
declare v_session public.class_sessions; v_id uuid; v_constraint text;
begin
  -- Serialises double submissions of the same form.
  perform pg_advisory_xact_lock(hashtextextended(p_key::text, 0));
  select id into v_id from public.class_bookings where idempotency_key = p_key;
  if found then return v_id; end if;

  select * into v_session from public.class_sessions where id = p_session_id for update;
  if not found or v_session.status <> 'scheduled' or v_session.starts_at <= now()
     or not exists (select 1 from public.activities where id = v_session.activity_id and active) then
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

-- To another date of the same class. The price paid does not change.
create function move_class_booking(p_id uuid, p_session_id uuid) returns void
language plpgsql set search_path = '' as $$
declare v_booking public.class_bookings; v_from public.class_sessions; v_to public.class_sessions;
begin
  select * into v_booking from public.class_bookings where id = p_id for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if v_booking.status <> 'confirmed' then raise exception 'BOOKING_CLOSED'; end if;
  if v_booking.session_id = p_session_id then return; end if;
  select * into v_from from public.class_sessions where id = v_booking.session_id;
  select * into v_to from public.class_sessions where id = p_session_id;
  if v_to.id is null or v_to.status <> 'scheduled' or v_to.starts_at <= now()
     or v_to.activity_id <> v_from.activity_id then
    raise exception 'SESSION_UNAVAILABLE';
  end if;
  begin
    update public.class_bookings set session_id = p_session_id where id = p_id;
  exception when unique_violation then
    raise exception 'ALREADY_BOOKED';
  end;
end $$;

-- As before, and never into the past.
create or replace function move_appointment(p_id uuid, p_staff_id uuid, p_starts_at timestamptz) returns void
language plpgsql set search_path = '' as $$
declare v_appt public.individual_appointments; v_ends_at timestamptz;
begin
  select * into v_appt from public.individual_appointments where id = p_id for update;
  if not found then raise exception 'BOOKING_NOT_FOUND'; end if;
  if v_appt.status <> 'confirmed' then raise exception 'BOOKING_CLOSED'; end if;
  if p_starts_at <= now() then raise exception 'DATE_IN_PAST'; end if;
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

-- Class sessions -----------------------------------------------------------

-- Creates when p_id is null. Guests already booked follow the class.
create function save_class_session(
  p_id uuid, p_activity_id uuid, p_staff_id uuid, p_starts_at timestamptz, p_capacity int, p_price_cents int
) returns uuid
language plpgsql set search_path = '' as $$
declare v_old public.class_sessions; v_activity public.activities; v_ends_at timestamptz; v_id uuid := p_id;
begin
  select * into v_activity from public.activities where id = p_activity_id and format = 'group';
  if not found then raise exception 'ACTIVITY_UNAVAILABLE'; end if;
  if p_id is not null then
    select * into v_old from public.class_sessions where id = p_id for update;
    if not found or v_old.status <> 'scheduled' then raise exception 'SESSION_CLOSED'; end if;
    if v_old.starts_at <= now() then raise exception 'SESSION_CLOSED'; end if;
  end if;
  if not v_activity.active and v_old.activity_id is distinct from p_activity_id then
    raise exception 'ACTIVITY_UNAVAILABLE';
  end if;
  if p_starts_at <= now() then raise exception 'DATE_IN_PAST'; end if;

  v_ends_at := p_starts_at + case when v_old.activity_id = p_activity_id
    then v_old.ends_at - v_old.starts_at else make_interval(mins => v_activity.duration_minutes) end;
  if (v_old.staff_id is distinct from p_staff_id or v_old.starts_at <> p_starts_at or v_old.ends_at <> v_ends_at)
     and not public.staff_is_working(p_staff_id, p_starts_at, v_ends_at) then
    raise exception 'STAFF_UNAVAILABLE';
  end if;

  begin
    if p_id is null then
      insert into public.class_sessions (activity_id, staff_id, starts_at, ends_at, capacity, price_cents)
      values (p_activity_id, p_staff_id, p_starts_at, v_ends_at, p_capacity, p_price_cents)
      returning id into v_id;
    else
      update public.class_sessions
      set activity_id = p_activity_id, staff_id = p_staff_id, starts_at = p_starts_at, ends_at = v_ends_at,
        capacity = p_capacity, price_cents = p_price_cents
      where id = p_id;
    end if;
  exception when exclusion_violation then
    raise exception 'STAFF_UNAVAILABLE';
  end;
  return v_id;
end $$;

create function cancel_class_session(p_id uuid) returns void
language plpgsql set search_path = '' as $$
begin
  update public.class_sessions set status = 'cancelled'
  where id = p_id and status = 'scheduled' and starts_at > now();
  if not found then raise exception 'SESSION_CLOSED'; end if;
end $$;

-- Catalogue ----------------------------------------------------------------

-- Addresses never change once created, so links keep working after a rename.
create function new_slug(p_table text, p_name text) returns text
language plpgsql set search_path = '' as $$
declare
  v_base text := coalesce(nullif(btrim(regexp_replace(lower(p_name), '[^a-z0-9]+', '-', 'g'), '-'), ''), 'item');
  v_slug text := v_base; v_n int := 1; v_taken boolean;
begin
  loop
    execute format('select exists (select 1 from public.%I where slug = $1)', p_table) into v_taken using v_slug;
    if not v_taken then return v_slug; end if;
    v_n := v_n + 1;
    v_slug := v_base || '-' || v_n;
  end loop;
end $$;

-- Nobody loses a qualification they still need for something planned.
create function check_planned_qualifications() returns void
language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1 from (
      select staff_id, activity_id from public.class_sessions where status = 'scheduled' and starts_at > now()
      union all
      select staff_id, activity_id from public.individual_appointments where status = 'confirmed' and starts_at > now()
    ) planned
    where not exists (select 1 from public.staff_activities q
      where q.staff_id = planned.staff_id and q.activity_id = planned.activity_id)
  ) then
    raise exception 'STAFF_HAS_COMMITMENTS';
  end if;
end $$;

create function save_activity(p_id uuid, p jsonb, p_staff uuid[]) returns uuid
language plpgsql set search_path = '' as $$
declare v_id uuid := p_id; v_old public.activities; v_category uuid; v_last int;
begin
  select id into strict v_category from public.activity_categories where slug = p ->> 'category';
  select coalesce(max(sort_order), 0) into v_last from public.activities where category_id = v_category;
  if p_id is null then
    insert into public.activities (category_id, slug, name, summary, description, image, format, level,
      duration_minutes, price_cents, capacity, active, sort_order)
    values (v_category, public.new_slug('activities', p ->> 'name'), p ->> 'name', p ->> 'summary',
      p ->> 'description', p ->> 'image', (p ->> 'format')::public.activity_format, p ->> 'level',
      (p ->> 'duration_minutes')::int, (p ->> 'price_cents')::int, (p ->> 'capacity')::int,
      (p ->> 'active')::boolean, v_last + 1)
    returning id into v_id;
  else
    select * into v_old from public.activities where id = p_id for update;
    if not found then raise exception 'NOT_FOUND'; end if;
    if v_old.format::text <> p ->> 'format' and (
      exists (select 1 from public.class_sessions where activity_id = p_id)
      or exists (select 1 from public.individual_appointments where activity_id = p_id)
    ) then
      raise exception 'ACTIVITY_IN_USE';
    end if;
    update public.activities set
      category_id = v_category, name = p ->> 'name', summary = p ->> 'summary',
      description = p ->> 'description', image = p ->> 'image',
      format = (p ->> 'format')::public.activity_format, level = p ->> 'level',
      duration_minutes = (p ->> 'duration_minutes')::int, price_cents = (p ->> 'price_cents')::int,
      capacity = (p ->> 'capacity')::int, active = (p ->> 'active')::boolean,
      sort_order = case when category_id = v_category then sort_order else v_last + 1 end
    where id = p_id;
  end if;
  delete from public.staff_activities where activity_id = v_id and staff_id <> all (p_staff);
  insert into public.staff_activities (staff_id, activity_id)
  select unnest(p_staff), v_id on conflict do nothing;
  perform public.check_planned_qualifications();
  return v_id;
end $$;

-- Swaps an activity with its neighbour in the same category.
create function reorder_activity(p_id uuid, p_up boolean) returns void
language plpgsql set search_path = '' as $$
declare v_ids uuid[]; v_from int; v_to int;
begin
  select array_agg(id order by sort_order, name) into v_ids from public.activities
  where category_id = (select category_id from public.activities where id = p_id);
  v_from := array_position(v_ids, p_id);
  if v_from is null then raise exception 'NOT_FOUND'; end if;
  v_to := v_from + case when p_up then -1 else 1 end;
  if v_to between 1 and cardinality(v_ids) then
    v_ids[v_from] := v_ids[v_to];
    v_ids[v_to] := p_id;
  end if;
  update public.activities a set sort_order = o.position
  from unnest(v_ids) with ordinality o (id, position) where a.id = o.id;
end $$;

-- Staff --------------------------------------------------------------------

-- p_hours: one { weekday, start, end } object per working day.
create function save_staff(p_id uuid, p jsonb, p_activities uuid[], p_hours jsonb) returns uuid
language plpgsql set search_path = '' as $$
declare v_id uuid := p_id;
  v_specialties text[] := array(select jsonb_array_elements_text(p -> 'specialties'));
  v_certifications text[] := array(select jsonb_array_elements_text(p -> 'certifications'));
  v_languages text[] := array(select jsonb_array_elements_text(p -> 'languages'));
begin
  if p_id is null then
    insert into public.staff_profiles
      (slug, name, role, bio, specialties, certifications, languages, active, sort_order)
    values (public.new_slug('staff_profiles', p ->> 'name'), p ->> 'name', p ->> 'role', p ->> 'bio',
      v_specialties, v_certifications, v_languages, (p ->> 'active')::boolean,
      (select coalesce(max(sort_order), 0) + 1 from public.staff_profiles))
    returning id into v_id;
  else
    if not (p ->> 'active')::boolean and exists (
      select 1 from public.staff_commitments where staff_id = p_id and upper(period) > now()
    ) then
      raise exception 'STAFF_HAS_COMMITMENTS';
    end if;
    update public.staff_profiles set name = p ->> 'name', role = p ->> 'role', bio = p ->> 'bio',
      specialties = v_specialties, certifications = v_certifications, languages = v_languages,
      active = (p ->> 'active')::boolean
    where id = p_id;
    if not found then raise exception 'NOT_FOUND'; end if;
  end if;
  delete from public.staff_activities where staff_id = v_id and activity_id <> all (p_activities);
  insert into public.staff_activities (staff_id, activity_id)
  select v_id, unnest(p_activities) on conflict do nothing;
  perform public.check_planned_qualifications();
  delete from public.availability_rules where staff_id = v_id;
  insert into public.availability_rules (staff_id, weekday, start_time, end_time)
  select v_id, h.weekday, h.start, h."end"
  from jsonb_to_recordset(p_hours) as h (weekday int, start time, "end" time);
  return v_id;
end $$;

-- Whole studio days, both included. Planned work has to be moved first.
create function add_time_off(p_staff_id uuid, p_first date, p_last date, p_reason text) returns void
language plpgsql set search_path = '' as $$
declare
  v_start timestamptz := p_first::timestamp at time zone 'Asia/Makassar';
  v_end timestamptz := (p_last + 1)::timestamp at time zone 'Asia/Makassar';
begin
  if v_end <= now() then raise exception 'DATE_IN_PAST'; end if;
  if exists (select 1 from public.staff_commitments
      where staff_id = p_staff_id and period && tstzrange(greatest(v_start, now()), v_end)) then
    raise exception 'STAFF_HAS_COMMITMENTS';
  end if;
  insert into public.availability_exceptions (staff_id, starts_at, ends_at, reason)
  values (p_staff_id, v_start, v_end, nullif(p_reason, ''));
end $$;

-- Retreats -----------------------------------------------------------------

-- The programme sets the length: planned dates follow it.
create function save_retreat(p_id uuid, p jsonb, p_activities uuid[], p_staff uuid[]) returns uuid
language plpgsql set search_path = '' as $$
declare v_id uuid := p_id; v_days int := jsonb_array_length(p -> 'program');
begin
  if p_id is null then
    insert into public.retreat_programs (slug, name, summary, description, image, duration_days,
      price_cents, group_size, program, active, sort_order)
    values (public.new_slug('retreat_programs', p ->> 'name'), p ->> 'name', p ->> 'summary',
      p ->> 'description', p ->> 'image', v_days, (p ->> 'price_cents')::int, (p ->> 'group_size')::int,
      p -> 'program', (p ->> 'active')::boolean,
      (select coalesce(max(sort_order), 0) + 1 from public.retreat_programs))
    returning id into v_id;
  else
    update public.retreat_programs set name = p ->> 'name', summary = p ->> 'summary',
      description = p ->> 'description', image = p ->> 'image', duration_days = v_days,
      price_cents = (p ->> 'price_cents')::int, group_size = (p ->> 'group_size')::int,
      program = p -> 'program', active = (p ->> 'active')::boolean
    where id = p_id;
    if not found then raise exception 'NOT_FOUND'; end if;
  end if;
  delete from public.retreat_activities where program_id = v_id and activity_id <> all (p_activities);
  insert into public.retreat_activities (program_id, activity_id)
  select v_id, unnest(p_activities) on conflict do nothing;
  begin
    delete from public.retreat_staff where program_id = v_id and staff_id <> all (p_staff);
    update public.retreat_sessions set ends_on = starts_on + v_days - 1
    where program_id = v_id and starts_on > (now() at time zone 'Asia/Makassar')::date
      and ends_on <> starts_on + v_days - 1;
    insert into public.retreat_staff (program_id, staff_id)
    select v_id, unnest(p_staff) on conflict do nothing;
  exception when exclusion_violation then
    raise exception 'STAFF_UNAVAILABLE';
  end;
  return v_id;
end $$;

create function add_retreat_session(p_program_id uuid, p_starts_on date) returns void
language plpgsql set search_path = '' as $$
declare v_ends_on date;
begin
  if p_starts_on <= (now() at time zone 'Asia/Makassar')::date then raise exception 'DATE_IN_PAST'; end if;
  select p_starts_on + duration_days - 1 into v_ends_on from public.retreat_programs where id = p_program_id;
  if not found then raise exception 'NOT_FOUND'; end if;
  if exists (
    select 1 from public.retreat_staff r join public.availability_exceptions x on x.staff_id = r.staff_id
    where r.program_id = p_program_id
      and x.starts_at < (v_ends_on + 1)::timestamp at time zone 'Asia/Makassar'
      and x.ends_at > p_starts_on::timestamp at time zone 'Asia/Makassar'
  ) then
    raise exception 'STAFF_UNAVAILABLE';
  end if;
  begin
    -- A cancelled date can be planned again.
    insert into public.retreat_sessions (program_id, starts_on, ends_on)
    values (p_program_id, p_starts_on, v_ends_on)
    on conflict (program_id, starts_on) do update set status = 'scheduled', ends_on = excluded.ends_on;
  exception when exclusion_violation then
    raise exception 'STAFF_UNAVAILABLE';
  end;
end $$;

create function cancel_retreat_session(p_id uuid) returns void
language plpgsql set search_path = '' as $$
begin
  update public.retreat_sessions set status = 'cancelled'
  where id = p_id and status = 'scheduled' and starts_on > (now() at time zone 'Asia/Makassar')::date;
  if not found then raise exception 'SESSION_CLOSED'; end if;
end $$;

-- Settings -----------------------------------------------------------------

-- p_hours: one { weekday, start, end } object per open day.
create function save_settings(p jsonb, p_hours jsonb) returns void
language plpgsql set search_path = '' as $$
begin
  update public.studio_settings set name = p ->> 'name', address = p ->> 'address', phone = p ->> 'phone',
    email = p ->> 'email', lead_time_minutes = (p ->> 'lead_time_minutes')::int,
    horizon_days = (p ->> 'horizon_days')::int, buffer_minutes = (p ->> 'buffer_minutes')::int,
    cancellation_policy = p ->> 'cancellation_policy'
  where id;
  delete from public.opening_hours where weekday is not null;
  insert into public.opening_hours (weekday, opens, closes)
  select h.weekday, h.start, h."end"
  from jsonb_to_recordset(p_hours) as h (weekday int, start time, "end" time);
end $$;

-- Demo data ----------------------------------------------------------------

-- The programme of Move & Restore mentions a massage and a meditation: list them.
do $$
declare
  v_old text := '(''move-and-restore'', array[''functional-movement'', ''mobility-stretching'', ''mat-pilates'', ''pilates-flow''])';
  v_new text := '(''move-and-restore'', array[''functional-movement'', ''mobility-stretching'', ''mat-pilates'', ''pilates-flow'', ''relaxing-massage'', ''guided-meditation''])';
  v_source text := pg_get_functiondef('public.seed_demo()'::regprocedure);
begin
  if position(v_old in v_source) = 0 then raise exception 'seed_demo has changed'; end if;
  execute replace(v_source, v_old, v_new);
end $$;

-- Access control: the server only, as for everything else.
revoke all on all tables in schema public from public, anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;
