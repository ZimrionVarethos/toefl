import type { PublicQuestion } from '@/content/question'
import { dayTasks } from '@/content/catalog'
export type Profile = {
  name: string
  start: string
  exam: string
  zone: string
  target: number
  minutes: number
  light: boolean
}
export type Attempt = {
  id: string
  skill: string
  choice: number
  key: number
  date: string
  flag: boolean
  time: number
  run: string
  day: number
  mode: string
}
export type Mistake = {
  fails: number
  streak: number
  due: string
  last: string
  note: string
  cause: string
  choice: number
  key: number
}
export type Run = {
  id: string
  source: string
  day: number
  form: number
  ids: string[]
  section: number
  until: number
  pos: number
  answers: Record<string, number>
  flags: string[]
  played: string[]
  ended: number
  started: number
  spent: Record<string, number>
  entered: number
  times: number[]
}
export type State = {
  profile?: Profile
  done: string[]
  saved: string[]
  seen: string[]
  notes: Record<string, string>
  seconds: Record<string, number>
  daily: Record<string, number>
  active?: string
  last?: string
  tick: number
  attempts: Attempt[]
  mistakes: Record<string, Mistake>
  runs: Run[]
  version: number
}
export type Item = PublicQuestion & { key?: number; why?: string[]; transcript?: string }
export type View = { state: State; items: Item[]; local: boolean; email?: string; error?: string; login?: boolean }
export const initial = (): State => ({
  done: [],
  saved: [],
  seen: [],
  notes: {},
  seconds: {},
  daily: {},
  tick: 0,
  attempts: [],
  mistakes: {},
  runs: [],
  version: 0,
})
export const today = (zone = 'Asia/Jakarta', at = Date.now()) =>
  new Date(at).toLocaleDateString('sv-SE', { timeZone: zone })
export const diff = (end: string, start: string) => Math.round((Date.parse(end) - Date.parse(start)) / 86400000)
export const dayOf = (s: State) =>
  s.profile ? Math.min(7, Math.max(1, 1 + diff(today(s.profile.zone), s.profile.start))) : 1
export const current = (s: State) => s.runs.find((r) => !r.ended)
export const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0)
export const accuracy = (a: Attempt[]) =>
  a.length ? pct(a.filter((x) => x.choice === x.key).length, a.length) : null
export const percent = (n: number | null) => (n === null ? '—' : n + '%')
export const total = (nums: number[]) => nums.reduce((a, b) => a + b, 0)
export const duration = (s: number) =>
  s < 60 ? s + ' dtk' : (s >= 3600 ? Math.floor(s / 3600) + ' j ' : '') + Math.floor((s % 3600) / 60) + ' m'
export const clock = (s: number) => [Math.floor(s / 60), s % 60].map((v) => String(v).padStart(2, '0')).join(':')
export const taskById = (id: string) => dayTasks(Number(id[0])).find((t) => t.id === id)
export function stats(a: Attempt[]) {
  const score = accuracy(a)
  const recent = accuracy(a.slice(-5)) ?? 0
  const penalty = a.filter((x) => x.flag || x.time > [42, 38, 66][+x.skill[0]] * 1.5).length
  const repeated =
    a.filter((x) => x.choice !== x.key).length - new Set(a.filter((x) => x.choice !== x.key).map((x) => x.id)).size
  const enough = a.length >= 3 && new Set(a.map((x) => x.id)).size >= 2
  return {
    score,
    rank: enough ? (score! + recent) / 2 - (penalty / a.length) * 10 - repeated * 3 : Infinity,
    status: !enough
      ? 'Data belum cukup'
      : score! < 50
        ? 'Prioritas'
        : score! < 70
          ? 'Perlu latihan'
          : score! < 85
            ? 'Berkembang'
            : 'Kuat',
  }
}
export function ranking(s: State, cat?: number) {
  const rows = s.attempts.filter((a) => cat === undefined || +a.skill[0] === cat)
  return [...new Set(rows.map((a) => a.skill))]
    .map((skill) => ({ skill, ...stats(rows.filter((a) => a.skill === skill)) }))
    .sort((a, b) => a.rank - b.rank)
}
export const errors = (s: State) =>
  Object.keys(s.mistakes)
    .filter((id) => s.mistakes[id].streak < 3)
    .sort(
      (a, b) => s.mistakes[a].due.localeCompare(s.mistakes[b].due) || s.mistakes[b].fails - s.mistakes[a].fails,
    )
export const url = (r: Run) => '/' + (r.ended ? 'results' : r.form ? 'exam' : 'practice') + '/' + r.id
