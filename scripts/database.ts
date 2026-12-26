import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { tables } from './data'
export async function database() {
  const db = new PGlite()
  const a = crypto.randomUUID(),
    b = crypto.randomUUID()
  await db.exec(`create schema auth;
 create role authenticated;create role anon;create role service_role bypassrls;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql as $$select '${a}'::uuid$$;
 grant usage on schema auth to authenticated;`)
  const sql = readFileSync('supabase/migrations/001_bootcamp.sql', 'utf8')
  await db.exec('create table public.profiles(existing text)')
  await assert.rejects(db.exec(sql), /Nama sudah digunakan di public: profiles/)
  await db.exec('alter table public.profiles rename to unrelated_profiles')
  for (let pass = 0; pass < 2; pass++) {
    await db.exec(sql)
    for (const [name, rows] of Object.entries(tables)) {
      const update = Object.keys(rows[0])
        .filter((k) => k !== 'id')
        .map((k) => k + '=excluded.' + k)
        .join(',')
      await db.query(
        'insert into ' +
          name +
          ' select * from jsonb_populate_recordset(null::' +
          name +
          ',$1::jsonb) on conflict(id) do update set ' +
          update,
        [JSON.stringify(rows)],
      )
    }
  }
  assert.equal((await db.query('select id from questions')).rows.length, 455)
  await db.exec(`insert into profiles(id,state) values ('${a}','{}'),('${b}','{}');set role authenticated;`)
  assert.deepEqual((await db.query('select id from profiles')).rows, [{ id: a }])
  await assert.rejects(db.query('select * from question_answer_keys'), /permission denied/)
  await assert.rejects(db.query('update profiles set version=100'), /permission denied/)
  await db.exec('reset role;set role anon;')
  await assert.rejects(db.query('select * from profiles'), /permission denied/)
  await db.close()
  console.log('PGlite migration and upsert twice, cross-user RLS, anonymous and key isolation OK')
}
