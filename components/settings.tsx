import { useState } from 'react'
import { useStudy, type Send } from './context'
import { today } from '@/lib/model'
import { Button } from './ui/button'
export function Login({ send }: { send: Send }) {
  const [register, toggle] = useState(false)
  return (
    <form
      className="panel form"
      onSubmit={(e) => {
        e.preventDefault()
        const d = new FormData(e.currentTarget)
        send({
          op: register ? 'register' : 'login',
          email: String(d.get('email')),
          password: String(d.get('password')),
        })
      }}
    >
      <h1>{register ? 'Buat akun' : 'Masuk'}</h1>
      <label>
        Email
        <input required type="email" name="email" />
      </label>
      <label>
        Kata sandi
        <input required minLength={8} type="password" name="password" />
      </label>
      <Button>{register ? 'Daftar' : 'Masuk'}</Button>
      <button type="button" onClick={() => toggle(!register)}>
        {register ? 'Sudah punya akun? Masuk' : 'Buat akun baru'}
      </button>
    </form>
  )
}
export function SettingsForm() {
  const {
    state: { profile: p },
    local,
    send,
    go,
  } = useStudy()
  const [exam] = useState(() => today(undefined, Date.now() + 7 * 86400000))
  const fields = [
    ['name', 'Nama', 'text', p?.name ?? ''],
    ['start', 'Mulai program', 'date', p?.start ?? today()],
    ['exam', 'Tanggal ujian', 'date', p?.exam ?? exam],
    ['target', 'Target skor', 'number', p?.target ?? 500],
    ['minutes', 'Target harian (menit)', 'number', p?.minutes ?? 330],
    ['zone', 'Zona waktu', 'text', p?.zone ?? 'Asia/Jakarta'],
  ] as const
  return (
    <form
      className="panel form"
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const str = (key: string) => String(data.get(key))
        const v = await send({
          op: 'profile',
          profile: {
            name: str('name'),
            start: str('start'),
            exam: str('exam'),
            target: +str('target'),
            minutes: +str('minutes'),
            zone: str('zone'),
            light: data.has('light'),
          },
        })
        if (v) go('/dashboard')
      }}
    >
      <div>
        <small>Program intensif · 7 hari</small>
        <h1>{p ? 'Pengaturan' : 'Siapkan jadwal belajar'}</h1>
        <p>{local ? 'Progres lokal tersimpan untuk browser ini.' : 'Progres tersimpan di akunmu.'}</p>
      </div>
      <div className="fields">
        {fields.map(([name, label, type, value]) => (
          <label key={name}>
            {label}
            <input name={name} required type={type} maxLength={60} defaultValue={value} />
          </label>
        ))}
      </div>
      <label className="row">
        <input type="checkbox" name="light" defaultChecked={p?.light} />
        Jadwal ringan pada hari ke-7
      </label>
      <Button>{p ? 'Simpan pengaturan' : 'Mulai belajar'}</Button>
      {p && !local && (
        <Button type="button" variant="outline" onClick={() => send({ op: 'logout' })}>
          Keluar
        </Button>
      )}
    </form>
  )
}
