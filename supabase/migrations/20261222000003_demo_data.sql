-- Oasium Wellness V1: fictional demo data, nightly reset, access control.
-- Dates are relative to the day of the reset, and nothing here is random, so
-- every reset gives the same believable studio.

create function seed_demo() returns void
language plpgsql set search_path = '' as $$
declare
  v_today date := (now() at time zone 'Asia/Makassar')::date;
  v_day date;
  v_slot record;
  v_start timestamptz;
  v_session uuid;
  v_fill int;
  v_n int := 0;
  v_i int;
  v_customers uuid[];
  v_status public.booking_status;
  v_booking uuid;
begin
  insert into public.studio_settings (name, address, phone, email, cancellation_policy) values
    ('Oasium Wellness', 'Jalan Sungai Tenang 8, Ubud, Bali (fictional address)',
     '+62 000 0000 000', 'hello@oasium.example',
     'Classes and sessions can be cancelled free of charge up to 12 hours before they start. Contact the studio to cancel.');

  insert into public.opening_hours (weekday, opens, closes) values
    (0, '08:00', '18:00'), (1, '07:00', '20:00'), (2, '07:00', '20:00'), (3, '07:00', '20:00'),
    (4, '07:00', '20:00'), (5, '07:00', '20:00'), (6, '07:00', '20:00');

  insert into public.activity_categories (slug, name, description, sort_order) values
    ('yoga', 'Yoga', 'Unhurried practices, from grounding stillness to fluid strength.', 1),
    ('meditation', 'Meditation', 'Quiet, guided time to settle the mind.', 2),
    ('massage-wellness', 'Massage & Wellness', 'Restorative bodywork in warm, private rooms.', 3),
    ('pilates', 'Pilates', 'Precise, low-impact work for posture and core.', 4),
    ('fitness-movement', 'Fitness & Movement', 'Move with more ease, range and confidence.', 5);

  insert into public.activities
    (category_id, slug, name, summary, description, format, level, duration_minutes, price_cents, capacity, sort_order)
  select c.id, v.slug, v.name, v.summary, v.description, v.format::public.activity_format,
    v.level, v.duration, v.price, v.capacity, v.sort_order
  from (values
    ('yoga', 'hatha-yoga', 'Hatha Yoga', 'A steady, balanced practice held at a slow pace.',
     'Foundational postures held with patience, linked by simple breathing. Each class leaves time to adjust, rest and notice. A good first class at the studio.',
     'group', 'All levels', 75, 1800, 14, 1),
    ('yoga', 'vinyasa-flow', 'Vinyasa Flow', 'Breath-led sequences that build warmth and strength.',
     'A continuous flow that moves with the breath, building gradually towards a peak posture before a long, quiet cool-down.',
     'group', 'Intermediate', 60, 1800, 14, 2),
    ('yoga', 'yin-yoga', 'Yin Yoga', 'Long, supported holds for deep release.',
     'A quiet evening practice on the floor. Postures are held for several minutes with bolsters and blankets, so the body can soften without effort.',
     'group', 'All levels', 75, 1800, 12, 3),
    ('yoga', 'private-yoga', 'Private Yoga Session', 'A one-to-one practice shaped around you.',
     'An individual session built around your experience, your body and what you need on the day.',
     'individual', 'All levels', 60, 6500, null, 4),
    ('meditation', 'guided-meditation', 'Guided Meditation', 'A gentle guided sitting to begin or end the day.',
     'A teacher guides you through breath, body and attention. Cushions and chairs are available, and no experience is needed.',
     'group', 'All levels', 45, 1400, 16, 1),
    ('meditation', 'mindfulness', 'Mindfulness', 'Practical attention training for everyday life.',
     'Short exercises, mindful walking and time to share. You leave with one simple practice to use at home.',
     'group', 'Beginner', 60, 1500, 12, 2),
    ('massage-wellness', 'relaxing-massage', 'Relaxing Massage', 'Slow, flowing massage with warm oil.',
     'Long, light to medium strokes with warm coconut oil, for tired bodies and busy minds.',
     'individual', null, 60, 5500, null, 1),
    ('massage-wellness', 'deep-tissue-massage', 'Deep Tissue Massage', 'Focused pressure for persistent tension.',
     'Slow, firm work on the areas that need it most. Pressure is agreed at the start and adjusted throughout.',
     'individual', null, 90, 8500, null, 2),
    ('pilates', 'mat-pilates', 'Mat Pilates', 'Controlled mat work for core and posture.',
     'Classical mat exercises taught step by step, with clear alignment cues and options for every level.',
     'group', 'All levels', 55, 1900, 12, 1),
    ('pilates', 'pilates-flow', 'Pilates Flow', 'A continuous, more dynamic pilates class.',
     'Familiar pilates exercises joined into one flowing sequence. Some experience is recommended.',
     'group', 'Intermediate', 55, 1900, 12, 2),
    ('pilates', 'private-pilates', 'Private Pilates Session', 'Individual coaching at your own pace.',
     'One-to-one work on alignment, strength and control, with a plan you can continue at home.',
     'individual', 'All levels', 55, 7000, null, 3),
    ('fitness-movement', 'mobility-stretching', 'Mobility & Stretching', 'Restore range in hips, spine and shoulders.',
     'Active stretching and joint mobility for anyone who sits, travels or trains a lot.',
     'group', 'All levels', 50, 1600, 14, 1),
    ('fitness-movement', 'functional-movement', 'Functional Movement', 'Strength for the way you really move.',
     'Squat, hinge, carry and balance in a small group, using simple equipment and careful progressions.',
     'group', 'Intermediate', 55, 1900, 10, 2)
  ) as v (category, slug, name, summary, description, format, level, duration, price, capacity, sort_order)
  join public.activity_categories c on c.slug = v.category;

  insert into public.staff_profiles (slug, name, role, bio, specialties, certifications, languages, sort_order) values
    ('ayu-paramita', 'Ayu Paramita', 'Lead Yoga Teacher',
     'Ayu leads the yoga programme at Oasium, with classes known for clear guidance and long, generous rests.',
     array['Hatha', 'Vinyasa', 'Breathwork'], array['500-hour yoga teacher training (demo)'], array['English', 'Indonesian'], 1),
    ('elena-marchetti', 'Elena Marchetti', 'Yoga & Meditation Teacher',
     'Elena teaches slow, contemplative practices and brings the same calm attention to first-time visitors and regulars.',
     array['Yin', 'Restorative yoga', 'Mindfulness'], array['Yin yoga teacher training (demo)'], array['English', 'Italian'], 2),
    ('noah-lindqvist', 'Noah Lindqvist', 'Meditation Guide',
     'Noah guides simple, secular meditation sessions with plenty of silence and very little jargon.',
     array['Guided meditation', 'Mindfulness'], array['Mindfulness teacher training (demo)'], array['English', 'Swedish'], 3),
    ('ketut-ardana', 'Ketut Ardana', 'Senior Massage Therapist',
     'Ketut combines traditional Balinese technique with focused deep tissue work.',
     array['Deep tissue', 'Balinese massage'], array['Massage therapy diploma (demo)'], array['English', 'Indonesian'], 4),
    ('sari-wulandari', 'Sari Wulandari', 'Massage Therapist',
     'Sari offers unhurried, flowing treatments designed for deep rest.',
     array['Relaxing massage', 'Aromatherapy'], array['Massage therapy diploma (demo)'], array['English', 'Indonesian'], 5),
    ('claire-delmas', 'Claire Delmas', 'Pilates Instructor',
     'Claire teaches precise, encouraging pilates with an eye for the small adjustments that change everything.',
     array['Mat pilates', 'Posture'], array['Comprehensive pilates training (demo)'], array['English', 'French'], 6),
    ('priya-nair', 'Priya Nair', 'Pilates & Mobility Instructor',
     'Priya links pilates and mobility work to help people move freely, whatever their starting point.',
     array['Pilates flow', 'Mobility'], array['Mat pilates training (demo)'], array['English', 'Hindi'], 7),
    ('tomas-rivera', 'Tomas Rivera', 'Movement Coach',
     'Tomas coaches strength and mobility in small groups, with patience and good humour.',
     array['Functional strength', 'Mobility'], array['Strength coaching certificate (demo)'], array['English', 'Spanish'], 8);

  insert into public.staff_activities (staff_id, activity_id)
  select s.id, a.id
  from (values
    ('ayu-paramita', array['hatha-yoga', 'vinyasa-flow', 'private-yoga']),
    ('elena-marchetti', array['yin-yoga', 'hatha-yoga', 'mindfulness', 'private-yoga']),
    ('noah-lindqvist', array['guided-meditation', 'mindfulness']),
    ('ketut-ardana', array['relaxing-massage', 'deep-tissue-massage']),
    ('sari-wulandari', array['relaxing-massage', 'deep-tissue-massage']),
    ('claire-delmas', array['mat-pilates', 'pilates-flow', 'private-pilates']),
    ('priya-nair', array['mat-pilates', 'pilates-flow', 'mobility-stretching', 'private-pilates']),
    ('tomas-rivera', array['functional-movement', 'mobility-stretching'])
  ) as v (staff, activities)
  join public.staff_profiles s on s.slug = v.staff
  join public.activities a on a.slug = any (v.activities);

  insert into public.availability_rules (staff_id, weekday, start_time, end_time)
  select s.id, d, v.start_time::time, v.end_time::time
  from (values
    ('ayu-paramita', array[1, 2, 3, 4, 5, 6], '07:00', '16:00'),
    ('elena-marchetti', array[0, 1, 2, 4, 5], '10:00', '20:00'),
    ('noah-lindqvist', array[0, 1, 3, 5, 6], '07:00', '19:00'),
    ('ketut-ardana', array[1, 2, 3, 4, 5], '09:00', '18:00'),
    ('sari-wulandari', array[0, 2, 3, 4, 6], '10:00', '19:00'),
    ('claire-delmas', array[1, 2, 3, 4, 5], '08:00', '17:00'),
    ('priya-nair', array[0, 2, 3, 5, 6], '08:00', '18:00'),
    ('tomas-rivera', array[1, 2, 4, 5, 6], '07:00', '19:00')
  ) as v (staff, days, start_time, end_time)
  join public.staff_profiles s on s.slug = v.staff
  cross join lateral unnest(v.days) d;

  insert into public.availability_exceptions (staff_id, starts_at, ends_at, reason)
  select s.id, (v_today + v.first_day)::timestamp at time zone 'Asia/Makassar',
    (v_today + v.last_day + 1)::timestamp at time zone 'Asia/Makassar', v.reason
  from (values ('sari-wulandari', 9, 11, 'Time off'), ('tomas-rivera', 15, 16, 'Training')) as v (staff, first_day, last_day, reason)
  join public.staff_profiles s on s.slug = v.staff;

  -- Retreats come first: their staff then drop out of the weekly timetable.
  insert into public.retreat_programs
    (slug, name, summary, description, duration_days, price_cents, group_size, program, sort_order) values
    ('stillness-in-ubud', 'Stillness in Ubud', 'Three quiet days of yin, meditation and rest.',
     'A short programme for people who need to slow down. Mornings are silent, afternoons are free, and evenings end with a long supported practice. Accommodation is not included.',
     3, 48000, 10, '[
       {"title": "Arrive", "description": "Welcome tea, a gentle hatha class and an evening guided meditation."},
       {"title": "Soften", "description": "Silent morning, mindful walk, relaxing massage and yin yoga."},
       {"title": "Return", "description": "Closing meditation, shared breakfast and a simple practice to take home."}]', 1),
    ('move-and-restore', 'Move & Restore', 'Five days balancing strength, mobility and recovery.',
     'Active mornings and restorative afternoons in a small group, with enough space to adapt every session to your energy. Accommodation is not included.',
     5, 79000, 12, '[
       {"title": "Ground", "description": "Welcome circle, movement assessment and mobility session."},
       {"title": "Build", "description": "Functional movement, then a relaxing massage."},
       {"title": "Lengthen", "description": "Mat pilates and an afternoon of guided stretching."},
       {"title": "Flow", "description": "Pilates flow, free time and an evening meditation."},
       {"title": "Restore", "description": "Slow mobility practice and closing lunch."}]', 2),
    ('the-breathing-space', 'The Breathing Space', 'A weekend introduction to breath and attention.',
     'Two unhurried days for beginners, combining simple breathwork, short meditations and hatha yoga. Accommodation is not included.',
     2, 29000, 12, '[
       {"title": "Notice", "description": "Introduction to breathwork, hatha yoga and guided meditation."},
       {"title": "Practise", "description": "Mindful walking, breath practice and time for questions."}]', 3);

  insert into public.retreat_staff (program_id, staff_id)
  select p.id, s.id
  from (values
    ('stillness-in-ubud', array['elena-marchetti', 'sari-wulandari']),
    ('move-and-restore', array['tomas-rivera', 'priya-nair']),
    ('the-breathing-space', array['noah-lindqvist'])
  ) as v (program, staff)
  join public.retreat_programs p on p.slug = v.program
  join public.staff_profiles s on s.slug = any (v.staff);

  insert into public.retreat_activities (program_id, activity_id)
  select p.id, a.id
  from (values
    ('stillness-in-ubud', array['yin-yoga', 'guided-meditation', 'relaxing-massage', 'hatha-yoga']),
    ('move-and-restore', array['functional-movement', 'mobility-stretching', 'mat-pilates', 'pilates-flow']),
    ('the-breathing-space', array['guided-meditation', 'mindfulness', 'hatha-yoga'])
  ) as v (program, activities)
  join public.retreat_programs p on p.slug = v.program
  join public.activities a on a.slug = any (v.activities);

  insert into public.retreat_sessions (program_id, starts_on, ends_on)
  select p.id, v_today + v.day_offset, v_today + v.day_offset + p.duration_days - 1
  from (values ('stillness-in-ubud', 18), ('move-and-restore', 33), ('the-breathing-space', 25),
               ('stillness-in-ubud', 60)) as v (program, day_offset)
  join public.retreat_programs p on p.slug = v.program;

  insert into public.customers (name, email, is_demo, created_at)
  select n, lower(replace(n, ' ', '.')) || '@demo.example', true, now() - make_interval(days => 20 + o::int)
  from unnest(array[
    'Anna Keller', 'James Okafor', 'Mei Tanaka', 'Lucas Moreau', 'Sofia Alvarez', 'Oliver Grant',
    'Hana Suzuki', 'Pierre Lambert', 'Isla Murray', 'Mateo Cruz', 'Nadia Rahman', 'Felix Braun',
    'Chloe Bennett', 'Arjun Mehta', 'Ingrid Solberg', 'Daniel Novak', 'Amara Diallo', 'Leo Fischer',
    'Yasmin Haddad', 'Thomas Reid', 'Camille Roche', 'Viktor Petrov', 'Grace Lim', 'Marco Conti',
    'Eva Jansen', 'Samuel Osei', 'Lina Berg', 'Hugo Santos', 'Dewi Lestari', 'Nora Walsh'
  ]) with ordinality as t (n, o);
  select array_agg(id order by email) into v_customers from public.customers;

  -- Weekly timetable: two weeks back, four weeks ahead.
  for v_day in select generate_series(v_today - 14, v_today + 28, interval '1 day')::date loop
    for v_slot in
      select a.id as activity_id, a.capacity, a.price_cents, a.duration_minutes, s.id as staff_id, t.start_time
      from (values
        (array[1, 3, 5], '07:30', 'hatha-yoga', 'ayu-paramita'),
        (array[2, 4, 6], '07:30', 'vinyasa-flow', 'ayu-paramita'),
        (array[1, 2, 4], '18:00', 'yin-yoga', 'elena-marchetti'),
        (array[0], '16:00', 'yin-yoga', 'elena-marchetti'),
        (array[1, 3, 5], '12:15', 'guided-meditation', 'noah-lindqvist'),
        (array[0, 6], '09:00', 'guided-meditation', 'noah-lindqvist'),
        (array[5], '17:00', 'mindfulness', 'elena-marchetti'),
        (array[1, 3], '09:00', 'mat-pilates', 'claire-delmas'),
        (array[2, 4], '09:00', 'pilates-flow', 'claire-delmas'),
        (array[0, 6], '10:30', 'mat-pilates', 'priya-nair'),
        (array[2, 5], '16:30', 'mobility-stretching', 'priya-nair'),
        (array[1, 4], '17:30', 'functional-movement', 'tomas-rivera'),
        (array[6], '08:30', 'functional-movement', 'tomas-rivera')
      ) as t (days, start_time, activity, staff)
      join public.activities a on a.slug = t.activity
      join public.staff_profiles s on s.slug = t.staff
      where extract(dow from v_day)::int = any (t.days)
      order by t.start_time, a.slug
    loop
      v_start := (v_day + v_slot.start_time::time) at time zone 'Asia/Makassar';
      continue when not public.staff_is_working(v_slot.staff_id, v_start,
        v_start + make_interval(mins => v_slot.duration_minutes));
      begin
        insert into public.class_sessions (activity_id, staff_id, starts_at, ends_at, capacity, price_cents)
        values (v_slot.activity_id, v_slot.staff_id, v_start,
          v_start + make_interval(mins => v_slot.duration_minutes), v_slot.capacity, v_slot.price_cents)
        returning id into v_session;
      exception when exclusion_violation then
        continue; -- On a retreat that day.
      end;

      v_n := v_n + 1;
      -- Fuller in the near future, with a regular full or nearly full class.
      v_fill := case
        when v_day > v_today + 14 then (v_n * 5) % 4
        when v_n % 7 = 0 then v_slot.capacity
        when v_n % 7 = 3 then v_slot.capacity - 1
        else 3 + (v_n * 5) % (v_slot.capacity - 4)
      end;
      for v_i in 1..v_fill loop
        v_status := case
          when v_start + make_interval(mins => v_slot.duration_minutes) > now() then 'confirmed'
          when (v_n + v_i) % 17 = 0 then 'no_show'
          else 'completed'
        end;
        insert into public.class_bookings (session_id, customer_id, status, price_cents, created_at)
        values (v_session, v_customers[1 + (v_n * 7 + v_i) % 30], v_status, v_slot.price_cents,
          least(now(), v_start) - make_interval(hours => 3 + (v_n * 11 + v_i * 17) % 120))
        returning id into v_booking;
        insert into public.payments (class_booking_id, amount_cents, created_at)
        select id, price_cents, created_at from public.class_bookings where id = v_booking;
      end loop;
      if v_n % 9 = 0 then
        update public.class_bookings set status = 'cancelled' where id = v_booking and status = 'confirmed';
      end if;
    end loop;

    -- Individual sessions, for whoever works that day.
    for v_slot in
      select a.id as activity_id, a.price_cents, a.duration_minutes, s.id as staff_id, t.start_time, t.pos
      from (values
        ('10:00', 'relaxing-massage', 'ketut-ardana', 1), ('14:00', 'deep-tissue-massage', 'ketut-ardana', 2),
        ('11:00', 'relaxing-massage', 'sari-wulandari', 3), ('15:30', 'relaxing-massage', 'sari-wulandari', 4),
        ('11:00', 'private-yoga', 'ayu-paramita', 5), ('14:30', 'private-pilates', 'claire-delmas', 6)
      ) as t (start_time, activity, staff, pos)
      join public.activities a on a.slug = t.activity
      join public.staff_profiles s on s.slug = t.staff
      where v_day <= v_today + 12 and (extract(doy from v_day)::int + t.pos) % 3 <> 0
      order by t.pos
    loop
      v_start := (v_day + v_slot.start_time::time) at time zone 'Asia/Makassar';
      continue when not public.staff_is_working(v_slot.staff_id, v_start,
        v_start + make_interval(mins => v_slot.duration_minutes));
      begin
        insert into public.individual_appointments
          (activity_id, staff_id, customer_id, starts_at, ends_at, buffer_minutes, auto_assigned, status, price_cents, created_at)
        values (v_slot.activity_id, v_slot.staff_id,
          v_customers[1 + (extract(doy from v_day)::int * 5 + v_slot.pos * 3) % 30],
          v_start, v_start + make_interval(mins => v_slot.duration_minutes), 15, v_slot.pos % 2 = 0,
          case when v_start + make_interval(mins => v_slot.duration_minutes) > now()
            then 'confirmed' else 'completed' end::public.booking_status,
          v_slot.price_cents, least(now(), v_start) - make_interval(hours => 5 + v_slot.pos * 9))
        returning id into v_booking;
        insert into public.payments (appointment_id, amount_cents, created_at)
        select id, price_cents, created_at from public.individual_appointments where id = v_booking;
      exception when exclusion_violation then
        null;
      end;
    end loop;
  end loop;

  insert into public.custom_retreat_requests
    (customer_id, program_id, preferred_start, preferred_end, participants, duration_days, category_slugs,
     notes, status, internal_notes, proposal, proposal_cents, created_at)
  select v_customers[v.customer], p.id, v_today + v.first_day, v_today + v.last_day, v.participants, v.days,
    v.categories, v.notes, v.status::public.retreat_request_status, v.internal, v.proposal, v.cents,
    now() - make_interval(hours => v.age)
  from (values
    (4, null, 40, 55, 6, 3, array['yoga', 'meditation'],
     'A quiet long weekend for a group of friends. Two of us are complete beginners.', 'new', '', '', null::int, 5),
    (11, 'move-and-restore', 70, 90, 10, 5, array['pilates', 'fitness-movement'],
     'Small company team, mixed fitness levels.', 'in_review', 'Check availability of a second coach.', '', null, 52),
    (19, null, 30, 45, 2, 4, array['massage-wellness', 'yoga'],
     'Anniversary trip. We would like one treatment each day.', 'proposal_sent', 'Prefers mornings.',
     'Four mornings of private yoga with a daily treatment for two.', 118000, 120),
    (23, 'stillness-in-ubud', 60, 75, 8, 3, array['meditation'],
     'Reading group looking for a silent retreat.', 'accepted', 'Dates confirmed by phone.',
     'Private edition of Stillness in Ubud.', 352000, 260)
  ) as v (customer, program, first_day, last_day, participants, days, categories, notes, status, internal, proposal, cents, age)
  left join public.retreat_programs p on p.slug = v.program;
end $$;

-- Erases everything visitors entered. One transaction: if seeding fails, the
-- previous data stays in place.
create function reset_demo() returns void
language plpgsql set search_path = '' as $$
begin
  truncate public.studio_settings, public.opening_hours, public.activity_categories, public.activities,
    public.staff_profiles, public.staff_activities, public.availability_rules, public.availability_exceptions,
    public.staff_commitments, public.customers, public.class_sessions, public.class_bookings,
    public.individual_appointments, public.payments, public.retreat_programs, public.retreat_sessions,
    public.retreat_activities, public.retreat_staff, public.custom_retreat_requests, public.rate_limit_events;
  perform public.seed_demo();
end $$;

-- Access control -----------------------------------------------------------
-- RLS is on with no policy, and public roles hold no privilege at all: the
-- publishable key cannot read or write anything. Only the server can.

do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;

revoke all on all tables in schema public from public, anon, authenticated;
revoke all on all sequences in schema public from public, anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

grant usage on schema public, extensions to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
