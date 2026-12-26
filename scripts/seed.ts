import { createClient } from '@supabase/supabase-js'
import { tables } from './data'
async function seed() {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  for (const [name, rows] of Object.entries(tables)) {
    const { error } = await db.from(name).upsert(rows as Record<string, unknown>[])
    if (error) throw error
    console.log(name, rows.length)
  }
}
seed().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
