begin;
select plan(18);

select is((select count(*) from public.rule_packs where id in ('orthodox','islamic','vaktija')), 3::bigint, 'orthodox, islamic and vaktija exist');
select is((select count(*) from public.rule_packs where id <> data->>'id'), 0::bigint, 'every row id matches data id');
select is((select count(*) from public.rule_packs where version <> data->>'version'), 0::bigint, 'every row version matches data version');

set local role anon;
set local request.jwt.claims to '{"role":"anon"}';
select cmp_ok((select count(*) from public.rule_packs), '>=', 3::bigint, 'anon can select rule packs');
select throws_ok($q$insert into public.rule_packs (id, version, data) values ('x','1','{}'::jsonb)$q$, '42501', null, 'anon cannot insert');
select throws_ok($q$update public.rule_packs set version = '9'$q$, '42501', null, 'anon cannot update');
select throws_ok($q$delete from public.rule_packs$q$, '42501', null, 'anon cannot delete');

set local role authenticated;
set local request.jwt.claims to '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","role":"authenticated"}';
select cmp_ok((select count(*) from public.rule_packs), '>=', 3::bigint, 'authenticated can select rule packs');
select throws_ok($q$insert into public.rule_packs (id, version, data) values ('x','1','{}'::jsonb)$q$, '42501', null, 'authenticated cannot insert');
select throws_ok($q$update public.rule_packs set version = '9'$q$, '42501', null, 'authenticated cannot update');
select throws_ok($q$delete from public.rule_packs$q$, '42501', null, 'authenticated cannot delete');

reset role;
select is((select count(*) from public.rule_packs where id in ('orthodox','islamic','vaktija')), 3::bigint, 'owner: the three packs are untouched');
select ok((select data ? 'id' from public.rule_packs where id = 'orthodox'), 'orthodox data has an id');
select ok((select data ? 'id' from public.rule_packs where id = 'islamic'), 'islamic data has an id');
select ok((select data ? 'id' from public.rule_packs where id = 'vaktija'), 'vaktija data has an id');
select ok((select published_at is not null from public.rule_packs where id = 'vaktija'), 'vaktija has published_at');
select ok((select relrowsecurity from pg_class where oid = 'public.rule_packs'::regclass), 'RLS is on for rule_packs');
select is((select count(*) from pg_policies where schemaname = 'public' and tablename = 'rule_packs' and cmd <> 'SELECT'), 0::bigint, 'no write policies on rule_packs');

select * from finish();
rollback;
