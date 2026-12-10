begin;

do $$
begin
  if not (
    select relkind = 'r' and relrowsecurity
    from pg_class
    where oid = 'public.global_bg_records'::regclass
  ) then
    raise exception 'Set up row level security on public.global_bg_records first';
  end if;
end
$$;

grant insert on table public.global_bg_records to anon;

-- Keep the contributor restriction for authenticated requests.
drop policy if exists "BG records require contributor for insert" on public.global_bg_records;
create policy "BG records require contributor for insert"
  on public.global_bg_records as restrictive for insert to authenticated
  with check (coalesce((select auth.jwt()) -> 'app_metadata' -> 'bg_records_contributor' = 'true'::jsonb, false));

drop policy if exists "BG records allow anonymous inserts" on public.global_bg_records;
create policy "BG records allow anonymous inserts"
  on public.global_bg_records for insert to anon
  with check (true);

commit;
