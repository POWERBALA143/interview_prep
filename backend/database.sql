-- 1. Create Profiles Table (links to auth.users)
create table if not exists profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  email text,
  last_aptitude_score integer default 0,
  total_quizzes_completed integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Companies Table
create table if not exists companies (
  id text primary key,
  name text not null,
  logo text,
  description text,
  color text
);

-- 3. Create Questions Table
create table if not exists questions (
  id uuid default gen_random_uuid() primary key,
  company_id text references companies(id),
  category text not null,
  question text not null,
  options jsonb not null,
  correctAnswer integer not null,
  explanation text,
  difficulty text default 'Medium'
);

-- 4. Create GD Sessions Table
create table if not exists gd_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  topic text not null,
  conversation_history jsonb default '[]'::jsonb,
  evaluation jsonb,
  status text default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Create HR Sessions Table
create table if not exists hr_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  job_role text,
  answers jsonb default '[]'::jsonb,
  overall_score integer default 0,
  overall_feedback text,
  suggestions jsonb default '[]'::jsonb,
  hiring_recommendation text,
  status text default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Helper RPC function for GD message append
create or replace function append_gd_message(session_id uuid, messages jsonb)
returns void as $$
begin
  update gd_sessions
  set conversation_history = conversation_history || messages
  where id = session_id;
end;
$$ language plpgsql security definer;

-- Helper RPC function for HR answer append
create or replace function append_hr_answer(session_id uuid, answer_data jsonb)
returns void as $$
begin
  update hr_sessions
  set answers = answers || jsonb_build_array(answer_data)
  where id = session_id;
end;
$$ language plpgsql security definer;

-- Row Level Security (RLS) - Basic (Optional, can be skipped for local development)
alter table profiles enable row level security;
alter table gd_sessions enable row level security;
alter table hr_sessions enable row level security;

create policy "Users can view their own profile." on profiles for select using (auth.uid() = id);
create policy "Users can update their own profile." on profiles for update using (auth.uid() = id);

create policy "Users can view their own GD sessions." on gd_sessions for select using (auth.uid() = user_id);
create policy "Users can manage their own GD sessions." on gd_sessions for all using (auth.uid() = user_id);

create policy "Users can view their own HR sessions." on hr_sessions for select using (auth.uid() = user_id);
create policy "Users can manage their own HR sessions." on hr_sessions for all using (auth.uid() = user_id);
