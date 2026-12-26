'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Map,
  PanelLeft,
  Moon,
  Sun,
  Settings,
  LogOut,
  Target,
  X,
} from 'lucide-react'
import { Context, type Send } from './context'
import { current, dayOf, url, type View } from '@/lib/model'
import { Button } from './ui/button'
import { Login, SettingsForm } from './settings'

const links = [
  ['Dashboard', '/dashboard', LayoutDashboard],
  ['Materials', '/materials', BookOpen],
  ['Learning', '/learning', Map],
] as const
function Logo() {
  return (
    <Link href="/dashboard" className="logo">
      <GraduationCap size={34} strokeWidth={2.5} />
      TOEFL <em>500</em>
    </Link>
  )
}
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const router = useRouter()
  const [view, set] = useState<View>()
  const [error, warn] = useState('')
  const [dark, theme] = useState(false)
  const [small, collapse] = useState(false)
  const chain = useRef(Promise.resolve())
  const send: Send = useCallback((cmd) => {
    const job = chain.current.then(async () => {
      try {
        const res = await fetch('/api/study', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cmd),
        })
        if (!res.ok) throw Error()
        const v = await res.json()
        if (v.error) {
          warn(v.error)
          return
        }
        if (cmd.op !== 'pulse') warn('')
        set(v)
        return v
      } catch {
        warn('Koneksi terputus. Coba muat ulang.')
      }
    })
    chain.current = job.then(() => {})
    return job
  }, [])
  const result = path.startsWith('/results/') ? path.split('/').pop() : undefined
  useEffect(() => {
    const id = requestAnimationFrame(() => theme(localStorage.theme === 'dark'))
    void send({ op: 'load', run: result?.match(/^[a-f0-9-]{36}$/)?.[0] })
    return () => cancelAnimationFrame(id)
  }, [result, send])
  const s = view?.state
  const r = s && current(s)
  const pulse = !!(r || s?.active)
  useEffect(() => {
    if (!pulse) return
    let lastInput = Date.now()
    const touch = () => {
      lastInput = Date.now()
    }
    const inputs = ['pointerdown', 'keydown', 'scroll']
    inputs.forEach((name) => window.addEventListener(name, touch))
    const beat = () => {
      if (document.hidden) return
      if (s?.active && !r?.form && Date.now() - lastInput > 180000) void send({ op: 'pause' })
      else void send({ op: 'pulse', run: result ?? r?.id })
    }
    const timer = setInterval(beat, 10000)
    function visibility() {
      if (document.hidden && s?.active) void send({ op: 'pulse', run: r?.id })
      else beat()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      inputs.forEach((name) => window.removeEventListener(name, touch))
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [pulse, send, r?.id, r?.form, s?.active, result])
  useEffect(() => {
    if (!view) return
    if (view.login) {
      if (path !== '/login') router.replace('/login')
      return
    }
    if (path === '/' || path === '/login') router.replace('/dashboard')
  }, [view, path, router])
  const alert = error && (
    <div role="alert">
      {error}
      <button aria-label="Tutup" onClick={() => warn('')}>
        <X />
      </button>
    </div>
  )
  if (!view)
    return (
      <main className="center">
        {alert}
        <Logo />
        {error ? <Button onClick={() => location.reload()}>Muat ulang</Button> : 'Menyiapkan ruang belajar…'}
      </main>
    )
  if (view.login)
    return (
      <main className="center">
        {alert}
        <Logo />
        <Login send={send} />
      </main>
    )
  const profile = view.state.profile
  const active = path === '/dashboard' || path === '/' ? 0 : path.startsWith('/materials') ? 1 : 2
  const go = (p: string) => router.push(p)
  async function start(id: string, day = dayOf(view!.state)) {
    const data = await send({ op: 'start', id, value: day })
    const run = data && current(data.state)
    if (run) go(url(run))
  }
  return (
    <Context.Provider value={{ ...view, send, start, go }}>
      <div data-theme={dark ? 'dark' : 'light'} className={small ? 'app small' : 'app'}>
        {alert}
        {!profile ? (
          <main className="center">
            <Logo />
            <SettingsForm />
          </main>
        ) : (
          <>
            <aside>
              <Logo />
              <div className="plan">
                <small>Program intensif</small>
                <b>TOEFL ITP Level 1</b>
                <p>Hari {dayOf(view.state)} dari 7</p>
              </div>
              <nav>
                {links.map(([label, href, Icon], i) => (
                  <Link aria-current={active === i ? 'page' : undefined} key={href} href={href} title={label}>
                    <Icon />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>
              <div className="account">
                <b>{profile.name}</b>
                <p>{view.email || 'Profil lokal'}</p>
                <Link className="btn outline-btn" href="/settings" title="Pengaturan">
                  <Settings />
                  <span>Pengaturan</span>
                </Link>
                {!view.local && (
                  <Button variant="ghost" onClick={() => send({ op: 'logout' })}>
                    <LogOut />
                    Keluar
                  </Button>
                )}
              </div>
            </aside>
            <div className="workspace">
              <header>
                <button className="toggle" aria-label="Ubah sidebar" onClick={() => collapse(!small)}>
                  <PanelLeft />
                </button>
                <div className="crumb">
                  <small>Ruang belajar</small>
                  <b>{path === '/settings' ? 'Pengaturan' : links[active][0]}</b>
                </div>
                <div className="mobileLogo">
                  <Logo />
                </div>
                <span className="pill ml-auto">
                  <Target />
                  Target {profile.target}
                </span>
                <button
                  aria-label="Ubah tema"
                  className="circle"
                  onClick={() => {
                    theme(!dark)
                    localStorage.theme = dark ? 'light' : 'dark'
                  }}
                >
                  {dark ? <Sun /> : <Moon />}
                </button>
                <Link className="mobileLogo circle" href="/settings" aria-label="Pengaturan">
                  <Settings />
                </Link>
              </header>
              <main>
                {s?.active && !r && !path.includes(s.active) && (
                  <Link className="notice" href={'/learning/session/' + s.active}>
                    Kembali ke aktivitas berjalan →
                  </Link>
                )}
                {r && !path.includes(r.id) && (
                  <Link className="notice" href={url(r)}>
                    Lanjutkan {r.form ? 'simulasi' : 'latihan'} yang belum selesai →
                  </Link>
                )}
                {children}
                <footer>TOEFL 500 dikembangkan secara independen dan bukan produk resmi ETS.</footer>
              </main>
            </div>
          </>
        )}
      </div>
    </Context.Provider>
  )
}
