begin;

-- Require the project's read policies to be in place before enabling writes.
do $$
begin
  if not (
    select relkind = 'r' and relrowsecurity
    from pg_class
    where oid = 'public.global_bg_records'::regclass
  ) then
    raise exception 'Set up row level security and the existing read policy on public.global_bg_records first';
  end if;
end
$$;

drop policy if exists "BG records allow anonymous inserts" on public.global_bg_records;

revoke insert on table public.global_bg_records from public, anon;
grant insert on table public.global_bg_records to authenticated;

drop policy if exists "BG records require contributor for insert" on public.global_bg_records;
create policy "BG records require contributor for insert"
  on public.global_bg_records as restrictive for insert to public
  with check (coalesce((select auth.jwt()) -> 'app_metadata' -> 'bg_records_contributor' = 'true'::jsonb, false));

drop policy if exists "BG contributors can insert records" on public.global_bg_records;
create policy "BG contributors can insert records"
  on public.global_bg_records for insert to authenticated
  with check (true);

commit;
