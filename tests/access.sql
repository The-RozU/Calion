begin;
do $$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); key text:=gen_random_uuid()::text;
 nick text:='test_'||left(replace(a::text,'-',''),12);
 card text:='test-'||a; ver uuid; newer uuid;
begin
 update calion_private.editor_key set digest=encode(sha256(convert_to(key,'UTF8')),'hex');
 insert into auth.users(id,email,raw_user_meta_data) values(a,a||'@example.invalid','{}'),(b,b||'@example.invalid','{}');
 update public.player_profiles set nickname=nick where id=a;
 begin
  perform public.calion_editor('wrong','assign',card,null,nick);
  raise exception 'invalid admin accepted';
 exception when insufficient_privilege then null;end;
 ver:=(public.calion_editor(key,'assign',card,null,nick)->>'revision')::uuid;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if public.calion_my_cards()<>'[]'::jsonb then raise exception 'data leak';end if;
 begin
  perform public.calion_submit(card,ver,'test','test',array['test']);
  raise exception 'foreign update accepted';
 exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 newer:=public.calion_submit(card,ver,'test','test',array['test']);
 if (public.calion_editor(key,'read',card)->'proposal'->>'sub') is distinct from 'test' then raise exception 'submission missing';end if;
 perform public.calion_book('{"read":["lokar"]}',null);
 perform set_config('request.jwt.claim.sub',b::text,true);
 if public.calion_book()->>'book' is not null then raise exception 'shared book';end if;
 perform public.calion_editor(key,'remove',card,newer);
 perform set_config('request.jwt.claim.sub',a::text,true);
 begin
  perform public.calion_submit(card,newer,'test','test',array['test']);
  raise exception 'revoked update accepted';
 exception when insufficient_privilege then null;end;
end $$;
select 'owner, foreign, revoked, editor, books OK' as verified;
rollback;
