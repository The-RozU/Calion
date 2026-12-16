-- Private data for dev-mode. Only the RPCs below are exposed.
create schema if not exists calion_private;
revoke all on schema calion_private from public, anon, authenticated;
create table calion_private.author_cards (
  character_id text primary key check (character_id ~ '^[a-z0-9-]{1,90}$'),
  member_id uuid not null references auth.users(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  proposal jsonb,
  submitted_at timestamptz
);
create index author_cards_member on calion_private.author_cards(member_id);
create table calion_private.books (
  reader uuid primary key references auth.users(id) on delete cascade,
  book jsonb not null check(jsonb_typeof(book)='object' and octet_length(book::text)<=100000),
  revision uuid not null default gen_random_uuid()
);
alter table calion_private.author_cards enable row level security;
alter table calion_private.books enable row level security;
revoke all on all tables in schema calion_private from public, anon, authenticated;

create function public.calion_book(payload jsonb default null, expected uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); b calion_private.books;
begin
 if uid is null then raise insufficient_privilege; end if;
 if payload is null then
   select * into b from calion_private.books where reader=uid;
 elsif expected is null then
   insert into calion_private.books values(uid,payload,gen_random_uuid()) on conflict do nothing returning * into b;
   if not found then raise exception 'conflict'; end if;
 else
   update calion_private.books set book=payload,revision=gen_random_uuid()
   where reader=uid and revision=expected returning * into b;
   if not found then raise exception 'conflict'; end if;
 end if;
 return jsonb_build_object('book',b.book,'revision',b.revision);
end $$;

create function public.calion_my_cards()
returns jsonb language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(c)-'member_id'),'[]'::jsonb)
 from calion_private.author_cards c where member_id=auth.uid()
$$;

create function public.calion_submit(card text, expected uuid, subtitle text, summary text, paragraphs text[])
returns uuid language plpgsql security definer set search_path='' as $$
declare version uuid;
begin
 if coalesce(length(trim(subtitle)),0) not between 1 and 240 or coalesce(length(trim(summary)),0) not between 1 and 800
    or coalesce(cardinality(paragraphs),0) not between 1 and 150 or array_ndims(paragraphs)<>1
    or length(array_to_string(paragraphs,''))>100000
    or exists(select from unnest(paragraphs) x where coalesce(length(trim(x)),0) not between 1 and 15000)
 then raise exception 'invalid text'; end if;
 update calion_private.author_cards set revision=gen_random_uuid(),submitted_at=now(),
    proposal=jsonb_build_object('sub',subtitle,'teaser',summary,'body',paragraphs)
 where member_id=auth.uid() and character_id=card and revision=expected returning revision into version;
 if not found then raise insufficient_privilege; end if;
 return version;
end $$;

-- The editor worker holds the random capability. Configure only its SHA-256 digest.
create table calion_private.editor_key (singleton boolean primary key check(singleton), digest text not null);
alter table calion_private.editor_key enable row level security;
revoke all on calion_private.editor_key from public,anon,authenticated;
create function public.calion_editor(secret text, action text, card text, expected uuid default null, nickname text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare current_card calion_private.author_cards; target uuid;
begin
 if not exists(select from calion_private.editor_key where digest=encode(sha256(convert_to(secret,'UTF8')),'hex'))
 then raise insufficient_privilege; end if;
 if action='inbox' then
   return coalesce((select jsonb_agg(character_id order by submitted_at desc) from calion_private.author_cards where proposal is not null),'[]'::jsonb);
 end if;
 select * into current_card from calion_private.author_cards where character_id=card for update;
 if action<>'read' then
   if current_card.revision is distinct from expected then raise exception 'conflict'; end if;
   if action='assign' then
     select id into strict target from public.player_profiles where player_profiles.nickname is not null and lower(player_profiles.nickname)=lower(calion_editor.nickname);
     if current_card.member_id is distinct from target then
       if current_card.revision is not null then delete from calion_private.author_cards where character_id=card; end if;
       insert into calion_private.author_cards(character_id,member_id) values(card,target);
     end if;
   elsif action='remove' then
     delete from calion_private.author_cards where character_id=card;
   elsif action='clear' then
     update calion_private.author_cards set proposal=null,submitted_at=null,revision=gen_random_uuid() where character_id=card;
   else raise exception 'unknown action'; end if;
 end if;
 return (select (to_jsonb(c)-'member_id')||jsonb_build_object('nickname',p.nickname) from calion_private.author_cards c left join public.player_profiles p on p.id=c.member_id where character_id=card);
end $$;
revoke all on function public.calion_book(jsonb,uuid),public.calion_my_cards(),public.calion_submit(text,uuid,text,text,text[]),public.calion_editor(text,text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.calion_book(jsonb,uuid),public.calion_my_cards(),public.calion_submit(text,uuid,text,text,text[]) to authenticated;
grant execute on function public.calion_editor(text,text,text,uuid,text) to anon;
