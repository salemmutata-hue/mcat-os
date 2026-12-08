-- Phase 2: curriculum reference data, user topics, personal notes, and
-- topic links from tasks and sessions.
--
-- Reference tables (exam_sections, content_categories) are shared, read-only
-- data from the official AAMC outline. They carry an `exam` column so other
-- exams can be added later without schema changes.
-- topics / topic_categories / notes are private per user (RLS).

create table if not exists public.exam_sections (
  id    text primary key,
  exam  text not null default 'mcat',
  short text not null,
  name  text not null,
  sort  smallint not null
);

insert into public.exam_sections (id, exam, short, name, sort) values
  ('cp',   'mcat', 'Chem/Phys',   'Chemical and Physical Foundations of Biological Systems', 1),
  ('cars', 'mcat', 'CARS',        'Critical Analysis and Reasoning Skills', 2),
  ('bb',   'mcat', 'Bio/Biochem', 'Biological and Biochemical Foundations of Living Systems', 3),
  ('ps',   'mcat', 'Psych/Soc',   'Psychological, Social, and Biological Foundations of Behavior', 4)
on conflict (id) do nothing;

create table if not exists public.content_categories (
  code                 text primary key,
  exam                 text not null default 'mcat',
  section_id           text not null references public.exam_sections (id),
  foundational_concept smallint,
  title                text not null,
  sort                 smallint not null
);

-- Mirrors src/data/curriculum.ts (a test keeps them identical).
insert into public.content_categories (code, exam, section_id, foundational_concept, title, sort) values
  ('1A', 'mcat', 'bb', 1, 'Structure and function of proteins and their constituent amino acids', 1),
  ('1B', 'mcat', 'bb', 1, 'Transmission of genetic information from the gene to the protein', 2),
  ('1C', 'mcat', 'bb', 1, 'Transmission of heritable information from generation to generation and the processes that increase genetic diversity', 3),
  ('1D', 'mcat', 'bb', 1, 'Principles of bioenergetics and fuel molecule metabolism', 4),
  ('2A', 'mcat', 'bb', 2, 'Assemblies of molecules, cells, and groups of cells within single cellular and multicellular organisms', 5),
  ('2B', 'mcat', 'bb', 2, 'The structure, growth, physiology, and genetics of prokaryotes and viruses', 6),
  ('2C', 'mcat', 'bb', 2, 'Processes of cell division, differentiation, and specialization', 7),
  ('3A', 'mcat', 'bb', 3, 'Structure and functions of the nervous and endocrine systems and ways these systems coordinate the organ systems', 8),
  ('3B', 'mcat', 'bb', 3, 'Structure and integrative functions of the main organ systems', 9),
  ('4A', 'mcat', 'cp', 4, 'Translational motion, forces, work, energy, and equilibrium in living systems', 10),
  ('4B', 'mcat', 'cp', 4, 'Importance of fluids for the circulation of blood, gas movement, and gas exchange', 11),
  ('4C', 'mcat', 'cp', 4, 'Electrochemistry and electrical circuits and their elements', 12),
  ('4D', 'mcat', 'cp', 4, 'How light and sound interact with matter', 13),
  ('4E', 'mcat', 'cp', 4, 'Atoms, nuclear decay, electronic structure, and atomic chemical behavior', 14),
  ('5A', 'mcat', 'cp', 5, 'Unique nature of water and its solutions', 15),
  ('5B', 'mcat', 'cp', 5, 'Nature of molecules and intermolecular interactions', 16),
  ('5C', 'mcat', 'cp', 5, 'Separation and purification methods', 17),
  ('5D', 'mcat', 'cp', 5, 'Structure, function, and reactivity of biologically relevant molecules', 18),
  ('5E', 'mcat', 'cp', 5, 'Principles of chemical thermodynamics and kinetics', 19),
  ('6A', 'mcat', 'ps', 6, 'Sensing the environment', 20),
  ('6B', 'mcat', 'ps', 6, 'Making sense of the environment', 21),
  ('6C', 'mcat', 'ps', 6, 'Responding to the world', 22),
  ('7A', 'mcat', 'ps', 7, 'Individual influences on behavior', 23),
  ('7B', 'mcat', 'ps', 7, 'Social processes that influence human behavior', 24),
  ('7C', 'mcat', 'ps', 7, 'Attitude and behavior change', 25),
  ('8A', 'mcat', 'ps', 8, 'Self-identity', 26),
  ('8B', 'mcat', 'ps', 8, 'Social thinking', 27),
  ('8C', 'mcat', 'ps', 8, 'Social interactions', 28),
  ('9A', 'mcat', 'ps', 9, 'Understanding social structure', 29),
  ('9B', 'mcat', 'ps', 9, 'Demographic characteristics and processes', 30),
  ('10A', 'mcat', 'ps', 10, 'Social inequality', 31),
  ('CARS-1', 'mcat', 'cars', null, 'Foundations of Comprehension', 100),
  ('CARS-2', 'mcat', 'cars', null, 'Reasoning Within the Text', 101),
  ('CARS-3', 'mcat', 'cars', null, 'Reasoning Beyond the Text', 102)
on conflict (code) do nothing;

alter table public.exam_sections enable row level security;
alter table public.content_categories enable row level security;
create policy "exam_sections: read" on public.exam_sections for select to authenticated using (true);
create policy "content_categories: read" on public.content_categories for select to authenticated using (true);
grant select on table public.exam_sections, public.content_categories to authenticated;

-- ---------------------------------------------------------------------------
-- topics: the user's own topics / subtopics / concepts
-- ---------------------------------------------------------------------------
create table if not exists public.topics (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  parent_id   uuid references public.topics (id) on delete set null,
  kind        text not null default 'topic' check (kind in ('topic', 'subtopic', 'concept')),
  name        text not null check (char_length(name) between 1 and 120),
  subject     text,
  summary     text check (char_length(summary) <= 20000),
  objectives  text check (char_length(objectives) <= 20000),
  sort        integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint topics_not_own_parent check (parent_id is null or parent_id <> id)
);

create index if not exists topics_user_idx on public.topics (user_id, name);
create index if not exists topics_parent_idx on public.topics (parent_id);

alter table public.topics enable row level security;
create policy "topics: read own"   on public.topics for select to authenticated using ((select auth.uid()) = user_id);
create policy "topics: insert own" on public.topics for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "topics: update own" on public.topics for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "topics: delete own" on public.topics for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on table public.topics to authenticated;

create trigger topics_set_updated_at before update on public.topics
  for each row execute function public.set_updated_at();

-- A topic can belong to several content categories (and so several sections).
create table if not exists public.topic_categories (
  topic_id      uuid not null references public.topics (id) on delete cascade,
  category_code text not null references public.content_categories (code),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (topic_id, category_code)
);

create index if not exists topic_categories_user_idx on public.topic_categories (user_id);

alter table public.topic_categories enable row level security;
create policy "topic_categories: read own"   on public.topic_categories for select to authenticated using ((select auth.uid()) = user_id);
create policy "topic_categories: insert own" on public.topic_categories for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "topic_categories: delete own" on public.topic_categories for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, delete on table public.topic_categories to authenticated;

-- ---------------------------------------------------------------------------
-- notes: personal notes, optionally attached to a topic
-- ---------------------------------------------------------------------------
create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topic_id    uuid references public.topics (id) on delete set null,
  title       text not null default '' check (char_length(title) <= 200),
  body        text not null default '' check (char_length(body) <= 100000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists notes_user_topic_idx on public.notes (user_id, topic_id);

alter table public.notes enable row level security;
create policy "notes: read own"   on public.notes for select to authenticated using ((select auth.uid()) = user_id);
create policy "notes: insert own" on public.notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "notes: update own" on public.notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notes: delete own" on public.notes for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on table public.notes to authenticated;

create trigger notes_set_updated_at before update on public.notes
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Link tasks and sessions to topics (the free-text `topic` column stays)
-- ---------------------------------------------------------------------------
alter table public.study_tasks    add column if not exists topic_id uuid references public.topics (id) on delete set null;
alter table public.study_sessions add column if not exists topic_id uuid references public.topics (id) on delete set null;
create index if not exists study_tasks_topic_idx on public.study_tasks (topic_id);
create index if not exists study_sessions_topic_idx on public.study_sessions (topic_id);

-- ---------------------------------------------------------------------------
-- Ownership checks: rows may only reference the same user's topics
-- ---------------------------------------------------------------------------
create or replace function public.check_topic_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  ref uuid;
begin
  if tg_table_name = 'topics' then
    ref := new.parent_id;
  else
    ref := new.topic_id;
  end if;
  if ref is not null and not exists (
    select 1 from public.topics t where t.id = ref and t.user_id = new.user_id
  ) then
    raise exception 'topic % does not belong to this user', ref;
  end if;
  return new;
end;
$$;

create trigger topics_parent_owner before insert or update of parent_id on public.topics
  for each row execute function public.check_topic_owner();
create trigger topic_categories_owner before insert on public.topic_categories
  for each row execute function public.check_topic_owner();
create trigger notes_topic_owner before insert or update of topic_id on public.notes
  for each row execute function public.check_topic_owner();
create trigger study_tasks_topic_owner before insert or update of topic_id on public.study_tasks
  for each row execute function public.check_topic_owner();
create trigger study_sessions_topic_owner before insert or update of topic_id on public.study_sessions
  for each row execute function public.check_topic_owner();
