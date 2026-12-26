import { readFileSync } from 'node:fs'
import postgres from 'postgres'
import { tables } from './data'

async function migrate() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_DB_PASSWORD: password, SUPABASE_POOLER_HOST: pool } = process.env
  const ref = url?.match(/^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/)?.[1]
  if (!ref || !password) throw Error('Isi Project URL Supabase dan SUPABASE_DB_PASSWORD di .env.local.')
  if (pool && !/^[a-z0-9-]+\.pooler\.supabase\.com$/.test(pool)) throw Error('Host Session Pooler tidak valid.')
  const migration = readFileSync('supabase/migrations/001_bootcamp.sql', 'utf8')
  const sql = postgres({
    host: pool || 'db.' + ref + '.supabase.co',
    username: pool ? 'postgres.' + ref : 'postgres',
    password,
    database: 'postgres',
    port: 5432,
    ssl: 'verify-full',
    max: 1,
    connect_timeout: 12,
    onnotice: () => {},
  })
  try {
    await sql.begin(async (tx) => {
      await tx`set local lock_timeout = '5s'`
      const names = [...Object.keys(tables), 'profiles']
      await tx.unsafe(migration).simple()
      const [result] = await tx`
        select count(*)::int as secured from pg_class where relnamespace = 'public'::regnamespace
        and relname in ${tx(names)} and relrowsecurity
      `
      if (result.secured !== names.length) throw Error('Pemeriksaan RLS gagal.')
      await tx`notify pgrst, 'reload schema'`
    })
    console.log('Migrasi 001 selesai dan RLS aktif.')
  } finally {
    await sql.end()
  }
}

migrate().catch((e) => {
  console.error(e.code && e.code !== 'P0001' ? 'Migrasi gagal (' + e.code + ')' : e.message)
  process.exitCode = 1
})
