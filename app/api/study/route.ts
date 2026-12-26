import { readFile } from 'node:fs/promises'
import { account, auth, local } from '@/lib/account'
import { apply, items, command } from '@/lib/engine'
import { z } from 'zod'

const credentials = z.object({ email: z.email(), password: z.string().min(8).max(128) })
let queue = Promise.resolve()
export async function POST(req: Request) {
  if (
    !req.headers.get('content-type')?.startsWith('application/json') ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return new Response(null, { status: 403 })
  const input = await req.json().catch(() => null)
  if (!input || typeof input !== 'object') return new Response(null, { status: 400 })
  const json = Response.json.bind(Response)
  if (!local && ['register', 'login', 'logout'].includes(input.op)) {
    const client = await auth()
    if (input.op === 'logout') {
      await client.auth.signOut()
      return json({ login: true })
    }
    const v = credentials.safeParse(input)
    if (!v.success) return json({ error: 'Periksa email dan kata sandi (minimal 8 karakter).' })
    const { data, error } =
      input.op === 'register'
        ? await client.auth.signUp({
            ...v.data,
            options: { emailRedirectTo: new URL('/auth/confirm', req.url).href },
          })
        : await client.auth.signInWithPassword(v.data)
    if (error || !data.session)
      return json({
        error: error
          ? 'Akun belum bisa diakses. Periksa email dan kata sandi.'
          : 'Buka email untuk mengonfirmasi akun.',
      })
    input.op = 'load'
  }
  const parsed = command.safeParse(input)
  if (!parsed.success) return json({ error: 'Periksa kembali data, tanggal, dan zona waktu.' })
  const execute = async () => {
    const user = await account()
    if (!user) return json({ login: true })
    const { state, email } = user
    const audio = apply(state, parsed.data)
    state.version++
    await user.save()
    if (audio) {
      try {
        const data = await readFile(process.cwd() + '/audio/' + audio.group + '.wav')
        return new Response(new Uint8Array(data), {
          headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'private, no-store' },
        })
      } catch {
        return json({ speech: audio.audio })
      }
    }
    return json({ state, email, local, items: items(state, parsed.data.run) })
  }
  const pending = local ? queue.then(execute) : execute()
  if (local)
    queue = pending.then(
      () => {},
      () => {},
    )
  try {
    return await pending
  } catch (e) {
    const code = e instanceof Error ? e.message : ''
    return json({
      error:
        code === 'played'
          ? 'Audio simulasi sudah diputar.'
          : code === 'empty'
            ? 'Belum ada soal untuk diulang.'
            : code === 'conflict'
              ? 'Progres berubah di tab lain. Muat ulang.'
              : 'Gagal menyimpan sesi. Periksa koneksi dan konfigurasi.',
    })
  }
}
