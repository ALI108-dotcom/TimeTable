-- Phase 2: run in Supabase SQL editor. Every table is private to its owner via RLS.
create table goals(id uuid primary key default gen_random_uuid(),user_id uuid default auth.uid() references auth.users,title text not null,category text,due date,created_at timestamptz default now());
create table milestones(id uuid primary key default gen_random_uuid(),user_id uuid default auth.uid() references auth.users,goal_id uuid references goals on delete cascade,title text not null,done boolean default false);
create table tasks(id uuid primary key default gen_random_uuid(),user_id uuid default auth.uid() references auth.users,title text not null,due date,priority text,subject text,done boolean default false,done_on date);
create table study_logs(id uuid primary key default gen_random_uuid(),user_id uuid default auth.uid() references auth.users,subject text not null,minutes int not null,logged_on date not null,note text);
create table schedule_blocks(id uuid primary key default gen_random_uuid(),user_id uuid default auth.uid() references auth.users,title text not null,subject text,start_time time not null,end_time time not null);
create table block_completions(user_id uuid default auth.uid() references auth.users,block_id uuid references schedule_blocks on delete cascade,day date,primary key(block_id,day));
create table topics(id uuid primary key default gen_random_uuid(),user_id uuid default auth.uid() references auth.users,subject text not null,title text not null,done boolean default false);
do $$ declare t text; begin foreach t in array array['goals','milestones','tasks','study_logs','schedule_blocks','block_completions','topics'] loop
execute format('alter table %I enable row level security',t);
execute format('create policy "own rows" on %I for all using (user_id=auth.uid()) with check (user_id=auth.uid())',t);
end loop; end $$;
