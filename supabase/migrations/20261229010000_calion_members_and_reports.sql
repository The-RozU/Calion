create table public.calion_bug_reports (
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 reporter uuid references auth.users(id) on delete set null,
 page text not null check(length(page) between 1 and 300 and page ~ '[^[:space:]]'),
 description text not null check(length(description) between 1 and 3000 and description ~ '[^[:space:]]')
);
alter table public.calion_bug_reports enable row level security;
revoke all on public.calion_bug_reports from public, anon, authenticated;
create index on public.calion_bug_reports(reporter, created_at);

create function public.calion_members() returns table(nickname text, created_at timestamptz, characters bigint, last_login timestamptz)
language sql stable security definer set search_path='' as $$
 select case when p.nickname ~ '^[A-Za-z0-9_]{3,24}$' then p.nickname::text else 'Bez pseudonimu' end,
 u.created_at, (select count(*) from calion_private.author_cards c where c.member_id=u.id), u.last_sign_in_at
 from auth.users u left join public.player_profiles p on p.id=u.id
 where u.id <> auth.uid() and u.deleted_at is null and not u.is_anonymous
 order by 1,2
$$;

create function public.calion_report(p_page text,p_description text) returns boolean
language plpgsql security definer set search_path='' as $$
declare member uuid := auth.uid();
begin
 if member is null then raise exception 'Login required'; end if;
 perform pg_advisory_xact_lock(hashtext(member::text));
 if (select count(*) from public.calion_bug_reports where reporter=member and created_at > now()-interval '10 minutes') >= 10 then return false; end if;
 insert into public.calion_bug_reports(reporter,page,description) values(member,trim(p_page),trim(p_description));
 return true;
end $$;
revoke all on function public.calion_members(), public.calion_report(text,text) from public, anon;
grant execute on function public.calion_members(), public.calion_report(text,text) to authenticated;