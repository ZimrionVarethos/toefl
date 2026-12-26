-- Reject an unrelated schema before changing any objects, including in SQL Editor.
do $$
declare conflicts text;
begin
 select string_agg(relname, ', ' order by relname) into conflicts
 from pg_class where relnamespace = 'public'::regnamespace
 and relname in ('profiles','categories','learning_days','topics','lessons','learning_activities',
 'stimuli','questions','practice_sets','question_answer_keys','question_attempts','exam_sessions','mistake_bank')
 and obj_description(oid, 'pg_class') is distinct from 'toefl500:001';
 if conflicts is not null then
   raise exception 'Nama sudah digunakan di public: %', conflicts;
 end if;
end $$;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 state jsonb not null check(jsonb_typeof(state)='object'),
 version integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.learning_days (
 id smallint primary key check (id between 1 and 7),
 theme text not null, objectives text[] not null
);
create table if not exists public.categories (
 id smallint primary key, title text unique not null
);
create table if not exists public.topics (
 id text primary key, category_id smallint not null references public.categories,
 title text not null, unique(category_id,title)
);
create table if not exists public.lessons (
 id text primary key, topic_id text not null references public.topics,
 title text not null, rule text not null, example text not null, trap text not null,
 unique(topic_id,title)
);
create table if not exists public.learning_activities (
 id text primary key, day_id smallint not null references public.learning_days,
 category_id smallint not null references public.categories, name text not null,
 minutes smallint not null check(minutes>0), lesson_ids text[] not null
);
create table if not exists public.stimuli (
 id text primary key, passage text, transcript text, recording text,
 check((passage is null) <> (transcript is null))
);
create table if not exists public.practice_sets (
 id smallint primary key, name text not null unique
);
create table if not exists public.questions (
 id text primary key, lesson_id text not null references public.lessons,
 set_id smallint not null references public.practice_sets, position integer not null,
 stimulus_id text references public.stimuli, prompt text not null,
 options text[] not null check(cardinality(options)=4),
 segments text[], difficulty text not null, seconds smallint not null,
 unique(set_id,position)
);
create table if not exists public.question_answer_keys (
 id text primary key references public.questions on delete cascade,
 correct smallint not null check(correct between 0 and 3),
 explanations text[] not null check(cardinality(explanations)=4)
);
create index if not exists question_lesson on public.questions(lesson_id);
create index if not exists question_group on public.questions(stimulus_id);
create index if not exists lesson_topic on public.lessons(topic_id);
create index if not exists activity_day on public.learning_activities(day_id,category_id);

-- Only the server writes a whole learning session, with optimistic concurrency.
do $$
declare t text;
begin
 foreach t in array array['profiles','categories','learning_days','topics','lessons','learning_activities',
 'stimuli','questions','practice_sets','question_answer_keys'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('comment on table public.%I is %L',t,'toefl500:001');
 execute format('revoke all on public.%I from anon, authenticated, public',t);
 execute format('grant select,insert,update,delete on public.%I to service_role',t);
 end loop;
end $$;
grant select on public.profiles to authenticated;
drop policy if exists own_progress on public.profiles;
create policy own_progress on public.profiles for select to authenticated using ((select auth.uid())=id);

create or replace view public.question_attempts with (security_invoker=true) as
select p.id user_id,a.value attempt from public.profiles p cross join lateral jsonb_array_elements(p.state->'attempts') a;
create or replace view public.exam_sessions with (security_invoker=true) as
select p.id user_id,r.value session from public.profiles p cross join lateral jsonb_array_elements(p.state->'runs') r
where (r.value->>'form')::int>0;
create or replace view public.mistake_bank with (security_invoker=true) as
select p.id user_id,m.key question_id,m.value details from public.profiles p cross join lateral jsonb_each(p.state->'mistakes') m;
grant select on public.question_attempts,public.exam_sessions,public.mistake_bank to authenticated;
comment on view public.question_attempts is 'toefl500:001';
comment on view public.exam_sessions is 'toefl500:001';
comment on view public.mistake_bank is 'toefl500:001';
