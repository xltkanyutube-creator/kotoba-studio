import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
async function setup(){const db=new PGlite();await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid primary key); INSERT INTO auth.users VALUES ('${a}'),('${b}');`);await db.exec(readFileSync(new URL('../supabase/001_initial.sql',import.meta.url),'utf8'));return db}
test('actual Postgres migration: optimistic save, isolation and role restrictions',async()=>{const db=await setup();try{
 const save=async(user,version,payload)=>{const r=await db.query('select public.kotoba_save_study($1,$2::jsonb,$3) as result',[user,JSON.stringify(payload),version]);return r.rows[0].result.version};
 assert.equal(await save(a,0,{knowledge:['A']}),1);assert.equal(await save(b,0,{knowledge:['B']}),1);assert.equal(await save(a,1,{knowledge:['A2']}),2);assert.equal(await save(a,1,{knowledge:['stale']}),null);assert.equal(await save(a,0,{knowledge:['overwrite']}),null);assert.equal(await save(b,99,{knowledge:['bad']}),null);
 assert.deepEqual((await db.query('select payload from public.kotoba_study where user_id=$1',[b])).rows[0].payload,{knowledge:['B']});
 await db.exec('SET ROLE authenticated');await assert.rejects(db.query('select public.kotoba_reserve_ai($1)',[a]),/permission denied/);await assert.rejects(db.query('select * from public.kotoba_study'),/permission denied/);await db.exec('RESET ROLE');
 }finally{await db.close()}});
test('actual Postgres quota: pending lock, minute cap, user/site daily caps and retention',async()=>{const db=await setup();try{
 const reserve=async(user)=>{const r=await db.query('select public.kotoba_reserve_ai($1) as result',[user]);return r.rows[0].result};
 assert.ok((await reserve(a)).id);assert.equal((await reserve(a)).reason,'pending');await db.exec('update public.kotoba_ai_requests set finished=true');assert.ok((await reserve(a)).id);await db.exec('update public.kotoba_ai_requests set finished=true');assert.ok((await reserve(a)).id);assert.equal((await reserve(a)).reason,'rate');
 await db.exec("update public.kotoba_ai_requests set created_at=now()-interval '2 minutes',finished=true");
 await db.query("insert into public.kotoba_ai_requests(user_id,day,created_at,finished) select $1,(now() at time zone 'UTC')::date,now()-interval '3 minutes',true from generate_series(1,7)",[a]);assert.equal((await reserve(a)).reason,'user_daily');
 assert.ok((await reserve(b)).id);await db.exec('update public.kotoba_ai_requests set finished=true');
 await db.query("insert into public.kotoba_ai_requests(user_id,day,created_at,finished) select $1,(now() at time zone 'UTC')::date,now()-interval '3 minutes',true from generate_series(1,39)",[b]);assert.equal((await reserve(b)).reason,'site_daily');
 await db.exec("update public.kotoba_ai_requests set created_at=now()-interval '8 days'");assert.ok((await reserve(a)).id);
 }finally{await db.close()}});
