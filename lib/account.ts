import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises'
import { z } from 'zod'
import { initial, type State } from './model'
const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const local = !endpoint && !process.env.VERCEL
export async function auth() {
  const jar = await cookies()
  return createServerClient(endpoint!, key!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => values.forEach(({ name, value, options }) => jar.set(name, value, options)),
    },
  })
}
export async function account() {
  if (local) {
    const jar = await cookies()
    let id = jar.get('bootcamp')?.value
    if (!z.uuid().safeParse(id).success) {
      id = crypto.randomUUID()
      jar.set('bootcamp', id, { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 31536000 })
    }
    await mkdir('.local', { recursive: true })
    const path = '.local/' + id + '.json'
    const state: State = await readFile(path, 'utf8')
      .then((v) => JSON.parse(v))
      .catch((e) => {
        if (e.code === 'ENOENT') return initial()
        throw e
      })
    return {
      state,
      email: undefined,
      save: async () => {
        const tmp = path + '.' + crypto.randomUUID()
        await writeFile(tmp, JSON.stringify(state))
        await rename(tmp, path)
      },
    }
  }
  const {
    data: { user },
  } = await (await auth()).auth.getUser()
  if (!user) return
  const db = createClient(endpoint!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })
  const { data, error } = await db.from('profiles').select('state,version').eq('id', user.id).maybeSingle()
  if (error) throw error
  const state: State = data?.state ?? initial()
  return {
    state,
    email: user.email,
    save: async () => {
      const row = { state, version: state.version, updated_at: new Date().toISOString() }
      const query = data
        ? db.from('profiles').update(row).eq('id', user.id).eq('version', data.version)
        : db.from('profiles').insert({ ...row, id: user.id })
      const res = await query.select('id').single()
      if (res.error) throw Error('conflict')
    },
  }
}
