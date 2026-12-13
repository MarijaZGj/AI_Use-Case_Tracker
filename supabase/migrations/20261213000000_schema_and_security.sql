-- AI Use-Case Tracker: tables, triggers and Row Level Security.
-- Run once in the Supabase SQL editor. Later changes go in a new migration file.

begin;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.departments (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique check (name ~ '\S')
);

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text,
  department_id uuid references public.departments (id) on delete restrict,
  role          text not null default 'employee' check (role in ('employee', 'manager')),
  created_at    timestamptz not null default now()
);

create table public.use_cases (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references public.profiles (id) on delete cascade,
  title                text not null check (title ~ '\S'),
  problem              text not null check (problem ~ '\S'),
  ai_tool              text not null check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  department_id        uuid not null references public.departments (id) on delete restrict,
  -- The upper bound also rejects 'NaN' and 'Infinity', which numeric would otherwise accept.
  hours_saved_per_week numeric not null
                       check (hours_saved_per_week >= 0 and hours_saved_per_week < 'Infinity'::numeric),
  status               text not null default 'Idea' check (status in ('Idea', 'Testing', 'In use', 'Rejected')),
  manager_comment      text check (char_length(manager_comment) <= 500),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  approved_at          timestamptz,
  delete_requested_at  timestamptz
);

create index use_cases_user_id_idx on public.use_cases (user_id);

insert into public.departments (name)
values ('Sales'), ('Marketing'), ('Finance'), ('HR'), ('IT');

-- ---------------------------------------------------------------------------
-- Functions and triggers
-- ---------------------------------------------------------------------------

-- Security definer: reads profiles without going through its RLS policy,
-- which would otherwise call this function again.
create function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'manager'
  );
$$;

-- Every sign-up gets a profile. The role is never taken from the request.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    'employee'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts created before this migration.
insert into public.profiles (id, full_name)
select id, coalesce(nullif(trim(raw_user_meta_data ->> 'full_name'), ''), split_part(email, '@', 1))
from auth.users
on conflict (id) do nothing;

-- RLS decides which rows a user may write. This trigger decides which columns.
create function public.guard_use_case()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  actor uuid := auth.uid(); -- null in the SQL editor and dashboard: not restricted
  content_changed boolean;
begin
  if tg_op = 'INSERT' then
    if actor is not null then
      new.created_at := now();
      new.updated_at := now();
      new.approved_at := null;
      new.delete_requested_at := null;
      if not public.is_manager() then
        new.status := 'Idea';
        new.manager_comment := null;
      end if;
    end if;
  else
    if actor is not null then
      if new.id is distinct from old.id
         or new.user_id is distinct from old.user_id
         or new.created_at is distinct from old.created_at
         or new.approved_at is distinct from old.approved_at then
        raise exception 'The id, author, creation time and approval date cannot be changed'
          using errcode = '42501';
      end if;

      content_changed :=
        (new.title, new.problem, new.ai_tool, new.department_id, new.hours_saved_per_week)
        is distinct from
        (old.title, old.problem, old.ai_tool, old.department_id, old.hours_saved_per_week);

      if public.is_manager() then
        if old.user_id <> actor then
          if content_changed then
            raise exception 'Managers can change only the status and comment of other people''s use cases'
              using errcode = '42501';
          end if;
          if new.delete_requested_at is distinct from old.delete_requested_at
             and new.delete_requested_at is not null then
            raise exception 'Only the author can request deletion'
              using errcode = '42501';
          end if;
        end if;
      else
        if new.status is distinct from old.status
           or new.manager_comment is distinct from old.manager_comment then
          raise exception 'Only a manager can change the status or manager comment'
            using errcode = '42501';
        end if;
        if new.delete_requested_at is distinct from old.delete_requested_at
           and new.delete_requested_at is not null then
          if old.approved_at is null then
            raise exception 'This use case was never approved, so it can be deleted directly'
              using errcode = '42501';
          end if;
          new.delete_requested_at := coalesce(old.delete_requested_at, now());
        end if;
        -- An edited "In use" entry has to be approved again.
        if content_changed and old.status = 'In use' then
          new.status := 'Testing';
        end if;
      end if;
    end if;
    new.updated_at := now();
  end if;

  -- Remember that the entry has been approved, however it got there.
  if new.status = 'In use' and new.approved_at is null then
    new.approved_at := now();
  end if;

  return new;
end;
$$;

create trigger guard_use_case
  before insert or update on public.use_cases
  for each row execute function public.guard_use_case();

revoke execute on function public.is_manager() from public, anon;
grant execute on function public.is_manager() to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_use_case() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Permissions and Row Level Security
-- ---------------------------------------------------------------------------

revoke all on public.departments, public.profiles, public.use_cases from anon, authenticated;
grant select on public.departments, public.profiles to authenticated;
grant select, insert, update, delete on public.use_cases to authenticated;

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.use_cases enable row level security;

create policy "Logged-in users read departments"
  on public.departments for select to authenticated
  using (true);

create policy "Read own profile, managers read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_manager()));

create policy "Read own use cases, managers read all"
  on public.use_cases for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "Create own use cases"
  on public.use_cases for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Update own use cases, managers update all"
  on public.use_cases for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_manager()))
  with check (user_id = (select auth.uid()) or (select public.is_manager()));

create policy "Delete own unapproved use cases, managers confirm requests"
  on public.use_cases for delete to authenticated
  using (
    (user_id = (select auth.uid()) and (approved_at is null or (select public.is_manager())))
    or ((select public.is_manager()) and delete_requested_at is not null)
  );

commit;
