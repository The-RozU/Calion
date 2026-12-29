create function public.calion_member_cards() returns table(nickname text, created_at timestamptz, character_ids text[], last_login timestamptz)
language sql stable security definer set search_path='' as $$
 select case when p.nickname ~ '^[A-Za-z0-9_]{3,24}$' then p.nickname::text else 'Bez pseudonimu' end,
 u.created_at, array(select c.character_id::text from calion_private.author_cards c where c.member_id=u.id order by c.character_id), u.last_sign_in_at
 from auth.users u left join public.player_profiles p on p.id=u.id
 where u.id <> auth.uid() and u.deleted_at is null and not u.is_anonymous
 order by 1,2
$$;

revoke all on function public.calion_member_cards() from public, anon;
grant execute on function public.calion_member_cards() to authenticated;