-- Priya Nair and Tomas Rivera leave the demo team. Claire Delmas takes over their
-- classes, so every activity still has a teacher. Applies from the next reset.
do $$
declare
  v_source text := pg_get_functiondef('public.seed_demo()'::regprocedure);
  v_edit record;
begin
  for v_edit in
    select * from (values
      -- Profiles
      ($q$array['English', 'French'], 6),
    ('priya-nair', 'Priya Nair', 'Pilates & Mobility Instructor',
     'Priya links pilates and mobility work to help people move freely, whatever their starting point.',
     array['Pilates flow', 'Mobility'], array['Mat pilates training (demo)'], array['English', 'Hindi'], 7),
    ('tomas-rivera', 'Tomas Rivera', 'Movement Coach',
     'Tomas coaches strength and mobility in small groups, with patience and good humour.',
     array['Functional strength', 'Mobility'], array['Strength coaching certificate (demo)'], array['English', 'Spanish'], 8);$q$,
       $q$array['English', 'French'], 6);$q$),
      ($q$'Pilates Instructor',
     'Claire teaches precise, encouraging pilates with$q$,
       $q$'Pilates & Movement Instructor',
     'Claire teaches precise, encouraging pilates and movement classes with$q$),
      ($q$array['Mat pilates', 'Posture']$q$, $q$array['Mat pilates', 'Mobility', 'Functional strength']$q$),
      -- Qualifications
      ($q$array['mat-pilates', 'pilates-flow', 'private-pilates']),
    ('priya-nair', array['mat-pilates', 'pilates-flow', 'mobility-stretching', 'private-pilates']),
    ('tomas-rivera', array['functional-movement', 'mobility-stretching'])$q$,
       $q$array['mat-pilates', 'pilates-flow', 'private-pilates', 'functional-movement', 'mobility-stretching'])$q$),
      -- Working hours and time off
      ($q$('claire-delmas', array[1, 2, 3, 4, 5], '08:00', '17:00'),
    ('priya-nair', array[0, 2, 3, 5, 6], '08:00', '18:00'),
    ('tomas-rivera', array[1, 2, 4, 5, 6], '07:00', '19:00')$q$,
       $q$('claire-delmas', array[1, 2, 3, 4, 5, 6], '08:00', '19:00')$q$),
      ($q$, ('tomas-rivera', 15, 16, 'Training')$q$, ''),
      -- Retreat
      ($q$array['tomas-rivera', 'priya-nair']$q$, $q$array['claire-delmas', 'ketut-ardana']$q$),
      -- Timetable: Claire is off on Sundays
      ($q$(array[0, 6], '10:30', 'mat-pilates', 'priya-nair')$q$, $q$(array[6], '10:30', 'mat-pilates', 'claire-delmas')$q$),
      ($q$'mobility-stretching', 'priya-nair')$q$, $q$'mobility-stretching', 'claire-delmas')$q$),
      ($q$(array[1, 4], '17:30', 'functional-movement', 'tomas-rivera')$q$,
       $q$(array[1, 4], '17:30', 'functional-movement', 'claire-delmas')$q$),
      ($q$(array[6], '08:30', 'functional-movement', 'tomas-rivera')$q$,
       $q$(array[6], '08:30', 'functional-movement', 'claire-delmas')$q$)
    ) as v (old, new)
  loop
    if position(v_edit.old in v_source) = 0 then raise exception 'seed_demo has changed: %', v_edit.old; end if;
    v_source := replace(v_source, v_edit.old, v_edit.new);
  end loop;
  if v_source ~* 'priya|tomas' then raise exception 'seed_demo still mentions a removed teacher'; end if;
  execute v_source;
end $$;
