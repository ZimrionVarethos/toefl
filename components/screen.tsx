'use client'
import { usePathname } from 'next/navigation'
import { dayOf } from '@/lib/model'
import { Action, useStudy } from './context'
import { Dashboard } from './dashboard'
import { Library, Lesson } from './materials'
import { Roadmap, Session } from './learning'
import { Quiz } from './quiz'
import { Results, Review } from './review'
import { SettingsForm } from './settings'
export function Screen() {
  const path = usePathname()
  const { state } = useStudy()
  const [, area, id, key] = path.split('/')
  if (!area || path === '/dashboard') return <Dashboard />
  if (path === '/settings') return <SettingsForm />
  if (path === '/materials') return <Library />
  if (area === 'materials') return <Lesson key={id} id={id} />
  if (path === '/learning/review') return <Review />
  if (path === '/learning' || (area === 'learning' && id === 'day'))
    return <Roadmap day={key ? +key : dayOf(state)} />
  if (area === 'learning' && id === 'session') return <Session key={key} id={key} />
  if (area === 'practice' || area === 'exam') return <Quiz id={id} />
  if (area === 'results') return <Results id={id} />
  return (
    <div className="panel pad stack">
      <h1>Halaman tidak ditemukan</h1>
      <Action href="/dashboard">Dashboard</Action>
    </div>
  )
}
