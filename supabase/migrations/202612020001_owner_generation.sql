create schema if not exists studio_private;
revoke all on schema studio_private from public, anon, authenticated;
create table if not exists studio_private.generation_owners (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table studio_private.generation_owners enable row level security;

do $migration$
declare
  entrypoint regprocedure;
  definition text;
begin
  foreach entrypoint in array array[
    'public.enqueue_text_generation(uuid,uuid)'::regprocedure,
    'public.enqueue_scene_images(uuid,uuid)'::regprocedure,
    'public.enqueue_voice(uuid)'::regprocedure,
    'public.enqueue_render(uuid)'::regprocedure,
    'public.enqueue_review(uuid)'::regprocedure,
    'public.enqueue_revision(uuid,uuid,text,text,jsonb,uuid,text)'::regprocedure
  ] loop
    definition := replace(pg_get_functiondef(entrypoint), chr(13), '');
    if position('studio_private.generation_owners' in definition) > 0 then
      continue;
    end if;
    if definition !~ '(?n)^begin$' then
      raise exception 'Could not guard %', entrypoint;
    end if;
    execute regexp_replace(definition, '(?n)^begin$', $guard$begin
  if not exists (
    select 1 from studio_private.generation_owners where user_id = auth.uid()
  ) then
    raise exception 'Video generation is restricted to the studio owner' using errcode = '42501';
  end if;$guard$);
  end loop;
end;
$migration$;
