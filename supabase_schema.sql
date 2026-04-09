-- Run this in Supabase SQL Editor (Database → SQL Editor → New query)

-- Training sessions (A, B, C)
create table sessions (
  id serial primary key,
  name text not null, -- 'A', 'B', 'C'
  created_at timestamptz default now()
);

-- Exercises within each session
create table exercises (
  id serial primary key,
  session_id integer references sessions(id),
  order_num integer not null,
  name_en text not null,
  name_pl text,
  sets integer not null,
  reps text not null, -- text to allow '20 metrów' etc
  tempo text,
  rest text,
  progression text,
  notes text,
  starting_weight text
);

-- Weekly logs (one row per set per exercise per week)
create table workout_logs (
  id serial primary key,
  exercise_id integer references exercises(id),
  week integer not null, -- 9, 10, 11, 12
  set_number integer not null, -- 1, 2, 3
  reps_done integer,
  weight_used numeric,
  rir integer, -- reps in reserve
  logged_at timestamptz default now()
);

-- Enable Row Level Security (open for now, tighten later)
alter table sessions enable row level security;
alter table exercises enable row level security;
alter table workout_logs enable row level security;

create policy "Allow all" on sessions for all using (true) with check (true);
create policy "Allow all" on exercises for all using (true) with check (true);
create policy "Allow all" on workout_logs for all using (true) with check (true);

-- Seed sessions
insert into sessions (name) values ('A'), ('B'), ('C');

-- Seed exercises - Session A
insert into exercises (session_id, order_num, name_en, name_pl, sets, reps, tempo, rest, progression, notes, starting_weight) values
(1, 1, 'High Bar Squat', 'Przysiad high bar', 3, '8', '30X0', '120-180s', 'Weight +2.5-5kg/week', null, '60'),
(1, 2, 'Bench Press', 'Wyciskanie sztangi leżąc', 3, '5', '20X0', '120-180s', 'Weight +2.5kg/week', null, '65'),
(1, 3, 'One Arm Lat Pulldown', 'Ściąganie uchwytu z wyciągu górnego', 3, '8', '2011', '90-120s', 'Weight', null, '27'),
(1, 4, 'Slider Leg Curl', 'Uginanie nóg na sliderach (jednonóż)', 3, '9', '2011', '90-120s', 'Reps', 'One leg, other leg in the air. Warm-up set with both legs.', null),
(1, 5, 'Powell Raise', 'Wznosy Powell', 3, '8', '3020', '90s', 'Weight / reps', null, '7'),
(1, 6, 'Dumbbell Skullcrusher', 'Dumbbell skullcrusher', 3, '8', '2010', '90s', 'Weight / reps', null, '9');

-- Seed exercises - Session B
insert into exercises (session_id, order_num, name_en, name_pl, sets, reps, tempo, rest, progression, notes, starting_weight) values
(2, 1, 'Chin Up', 'Podciąganie podchwytem', 3, '5', '20X0', '120-180s', 'Weight +1.25kg/week', null, '5'),
(2, 2, 'Landmine Press', 'Wyciskanie półsztangi', 3, '8', '20X1', '90-120s', 'Weight +1.25kg/week', null, '41.25'),
(2, 3, 'Front Foot Elevated Split Squat', 'Przysiad wykroczny na podwyższenie', 3, '6', '2010', '90-120s', 'Weight', null, '25'),
(2, 4, 'Dumbbell Flies', 'Rozpiętki z hantlami', 3, '12', '3111', '90s', 'Weight / reps', null, '15'),
(2, 5, 'Incline Dumbbell Curl', 'Uginanie ramion leżąc na ławce skośnej', 3, '10', '2010', '90s', 'Weight / reps', null, '10'),
(2, 6, 'Single Arm Farmer''s Walk', 'Spacer farmera jednorącz', 3, '20m', '-', '90s', 'Weight / distance', null, '32.5');

-- Seed exercises - Session C
insert into exercises (session_id, order_num, name_en, name_pl, sets, reps, tempo, rest, progression, notes, starting_weight) values
(3, 1, 'Trap Bar Deadlift', 'Martwy ciąg na trap bar', 3, '6', '21X0', '120-180s', 'Weight +2.5-5kg/week', null, '80'),
(3, 2, 'Incline Dumbbell Press', 'Wyciskanie hantli leżąc na ławce skośnej', 3, '8', '21X0', '90-120s', 'Weight', null, '40'),
(3, 3, 'One Arm Row', 'Wiosłowanie hantlem w oparciu o ławkę', 3, '6', '20X1', '90-120s', 'Weight', null, '27.5'),
(3, 4, 'Cable Wood Chop', 'Cable wood chop', 3, '12', '2011', '60s', 'Weight', 'New exercise in week 9, aim for ~2 reps in reserve', null),
(3, 5, 'Seated Lateral Raise', 'Wznosy bokiem siedząc', 3, '10', '2010', '90s', 'Weight / reps', null, '7'),
(3, 6, 'Smith Machine Calf Raise', 'Wspięcia na palce na maszynie Smitha', 3, '10', '2111', '90s', 'Weight', null, '45');
