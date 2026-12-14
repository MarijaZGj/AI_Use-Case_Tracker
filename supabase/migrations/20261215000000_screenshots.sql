-- One optional screenshot per use case, in a private Storage bucket.
-- Run once in the Supabase SQL editor, after the earlier migrations.

begin;

-- The path is author-id/use-case-id/random-name, so a row can only point to its own folder.
alter table public.use_cases
  add column image_path text,
  add constraint use_cases_image_path_check check (
    image_path is null
    or image_path ~ ('^' || user_id::text || '/' || id::text || '/[A-Za-z0-9-]+\.(png|jpg|webp)$')
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('screenshots', 'screenshots', false, 2097152, array['image/png', 'image/jpeg', 'image/webp']);

create policy "View own screenshots, managers view all"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'screenshots'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_manager()))
  );

create policy "Upload screenshots to own use cases"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'screenshots'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.use_cases u
      where u.id::text = (storage.foldername(objects.name))[2] and u.user_id = (select auth.uid())
    )
  );

-- Only a file that no use case points to can be deleted, so an image cannot be removed
-- behind the back of an approved entry. There is no update policy: nothing can be overwritten.
create policy "Delete screenshots that are no longer used"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'screenshots'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_manager()))
    and not exists (select 1 from public.use_cases u where u.image_path = objects.name)
  );

-- The image counts as content: changing it sends an "In use" entry back to Testing,
-- and a manager cannot change another person's image.
create or replace function public.guard_use_case()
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
        (new.title, new.problem, new.ai_tool, new.department_id, new.hours_saved_per_week, new.image_path)
        is distinct from
        (old.title, old.problem, old.ai_tool, old.department_id, old.hours_saved_per_week, old.image_path);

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
            raise exception 'This use case never reached Testing, so it can be deleted directly'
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

  -- Remember that a manager has taken the entry up, however it got there.
  -- From then on, deleting it needs a manager.
  if new.status in ('Testing', 'In use') and new.approved_at is null then
    new.approved_at := now();
  end if;

  return new;
end;
$$;

commit;
