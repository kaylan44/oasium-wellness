-- The studio moves from Bali to Singapore, and its content no longer describes itself
-- as a demo. Prices are in US dollars, and four activities leave
-- the catalogue. Both time zones are UTC+8 without daylight saving, so no stored instant
-- changes. The new content applies from the next reset.

-- Time zone ----------------------------------------------------------------

alter table studio_settings drop constraint studio_settings_timezone_check;
update studio_settings set timezone = 'Asia/Singapore';
alter table studio_settings
  alter column timezone set default 'Asia/Singapore',
  add constraint studio_settings_timezone_check check (timezone = 'Asia/Singapore');

-- "create or replace" keeps the privileges of each function.
do $$
declare v_function record;
begin
  for v_function in
    select oid from pg_proc
    where pronamespace = 'public'::regnamespace and prosrc like '%Asia/Makassar%'
  loop
    execute replace(pg_get_functiondef(v_function.oid), 'Asia/Makassar', 'Asia/Singapore');
  end loop;
end $$;

-- Currency -----------------------------------------------------------------

-- Amounts keep their figures: this is a change of price list, not a conversion.
alter table studio_settings drop constraint studio_settings_currency_check;
alter table payments drop constraint payments_currency_check;
update studio_settings set currency = 'USD';
update payments set currency = 'USD';
alter table studio_settings
  alter column currency set default 'USD',
  add constraint studio_settings_currency_check check (currency = 'USD');
alter table payments
  alter column currency set default 'USD',
  add constraint payments_currency_check check (currency = 'USD');

-- Content ------------------------------------------------------------------

-- The phone number has one digit too many, on purpose: it must not reach anyone.
do $$
declare
  v_source text := pg_get_functiondef('public.seed_demo()'::regprocedure);
  v_edit record;
begin
  for v_edit in
    select * from (values
      ('Jalan Sungai Tenang 8, Ubud, Bali (fictional address)', '8 Jalan Sungai Tenang, Singapore'),
      ('+62 000 0000 000', '+65 7418 20563'),
      ('hello@oasium.example', 'booking@oasium.com'),
      ('@demo.example', '@example.com'),
      (' (demo)', ''),
      ('stillness-in-ubud', 'stillness-in-the-city'),
      ('Stillness in Ubud', 'Stillness in the City'),
      -- A shorter catalogue. The classes that go are replaced in the timetable.
      ($q$    ('yoga', 'vinyasa-flow', 'Vinyasa Flow', 'Breath-led sequences that build warmth and strength.',
     'A continuous flow that moves with the breath, building gradually towards a peak posture before a long, quiet cool-down.',
     'group', 'Intermediate', 60, 1800, 14, 2),
$q$,
       ''),
      ($q$    ('meditation', 'mindfulness', 'Mindfulness', 'Practical attention training for everyday life.',
     'Short exercises, mindful walking and time to share. You leave with one simple practice to use at home.',
     'group', 'Beginner', 60, 1500, 12, 2),
$q$,
       ''),
      ($q$    ('pilates', 'mat-pilates', 'Mat Pilates', 'Controlled mat work for core and posture.',
     'Classical mat exercises taught step by step, with clear alignment cues and options for every level.',
     'group', 'All levels', 55, 1900, 12, 1),
$q$,
       ''),
      ($q$,
    ('fitness-movement', 'functional-movement', 'Functional Movement', 'Strength for the way you really move.',
     'Squat, hinge, carry and balance in a small group, using simple equipment and careful progressions.',
     'group', 'Intermediate', 55, 1900, 10, 2)$q$,
       ''),
      ($q$array['Hatha', 'Vinyasa', 'Breathwork']$q$,
       $q$array['Hatha', 'Breathwork']$q$),
      ($q$array['Yin', 'Restorative yoga', 'Mindfulness']$q$,
       $q$array['Yin', 'Restorative yoga', 'Meditation']$q$),
      ($q$array['Guided meditation', 'Mindfulness']$q$,
       $q$array['Guided meditation', 'Breathwork']$q$),
      ($q$array['Mat pilates', 'Mobility', 'Functional strength']$q$,
       $q$array['Pilates flow', 'Mobility']$q$),
      ($q$array['hatha-yoga', 'vinyasa-flow', 'private-yoga']$q$,
       $q$array['hatha-yoga', 'private-yoga']$q$),
      ($q$array['yin-yoga', 'hatha-yoga', 'mindfulness', 'private-yoga']$q$,
       $q$array['yin-yoga', 'hatha-yoga', 'guided-meditation', 'private-yoga']$q$),
      ($q$('noah-lindqvist', array['guided-meditation', 'mindfulness'])$q$,
       $q$('noah-lindqvist', array['guided-meditation'])$q$),
      ($q$array['mat-pilates', 'pilates-flow', 'private-pilates', 'functional-movement', 'mobility-stretching']$q$,
       $q$array['pilates-flow', 'private-pilates', 'mobility-stretching']$q$),
      ($q$array['functional-movement', 'mobility-stretching', 'mat-pilates', 'pilates-flow', 'relaxing-massage', 'guided-meditation']$q$,
       $q$array['mobility-stretching', 'pilates-flow', 'relaxing-massage', 'guided-meditation']$q$),
      ($q$array['guided-meditation', 'mindfulness', 'hatha-yoga']$q$,
       $q$array['guided-meditation', 'hatha-yoga']$q$),
      ($q$Functional movement, then a relaxing massage.$q$,
       $q$Strength and mobility practice, then a relaxing massage.$q$),
      ($q$Mat pilates and an afternoon$q$,
       $q$Pilates and an afternoon$q$),
      ($q$(array[2, 4, 6], '07:30', 'vinyasa-flow'$q$,
       $q$(array[2, 4, 6], '07:30', 'hatha-yoga'$q$),
      ($q$(array[5], '17:00', 'mindfulness'$q$,
       $q$(array[5], '17:00', 'yin-yoga'$q$),
      ($q$(array[1, 3], '09:00', 'mat-pilates'$q$,
       $q$(array[1, 3], '09:00', 'pilates-flow'$q$),
      ($q$(array[6], '10:30', 'mat-pilates'$q$,
       $q$(array[6], '10:30', 'pilates-flow'$q$),
      ($q$(array[1, 4], '17:30', 'functional-movement'$q$,
       $q$(array[1, 4], '17:30', 'mobility-stretching'$q$),
      ($q$(array[6], '08:30', 'functional-movement'$q$,
       $q$(array[6], '08:30', 'mobility-stretching'$q$)
    ) as v (old, new)
  loop
    if position(v_edit.old in v_source) = 0 then raise exception 'seed_demo has changed: %', v_edit.old; end if;
    v_source := replace(v_source, v_edit.old, v_edit.new);
  end loop;
  if v_source ~* 'ubud|bali\M|fictional|\(demo\)|vinyasa|mat.pilates|functional|''mindfulness''' then raise exception 'seed_demo still mentions removed content'; end if;
  execute v_source;
end $$;
