-- Restore the campaign ownership checks and quotas in the original queue functions.
do $migration$
declare
  entrypoint regprocedure;
  definition text;
  guard constant text := $guard$if\s+not\s+exists\s*\(\s*select\s+1\s+from\s+studio_private\.generation_owners\s+where\s+user_id\s*=\s*auth\.uid\(\)\s*\)\s+then\s+raise\s+exception\s+'Video generation is restricted to the studio owner'\s+using\s+errcode\s*=\s*'42501';\s*end\s+if;$guard$;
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
      if definition !~ guard then
        raise exception 'Unexpected studio owner check in %', entrypoint;
      end if;
      execute regexp_replace(definition, guard, '');
    end if;
  end loop;
  entrypoint := to_regprocedure('public.cancel_generation(uuid)');
  if entrypoint is not null then
    definition := pg_get_functiondef(entrypoint);
    execute replace(definition,
      'and exists (select 1 from studio_private.generation_owners where user_id=auth.uid())', '');
  end if;
end;
$migration$;
