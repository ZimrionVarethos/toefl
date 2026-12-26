import { z } from 'zod'
import { byId } from '@/content/bank'
import { mock } from '@/content/catalog'
import { lesson } from '@/content/lessons'
import { current, today, taskById, type Run, type State, type Item } from './model'
import { select } from './sets'

export const profile = z
  .object({
    name: z.string().trim().min(1).max(60),
    zone: z.string().refine((v) => {
      try {
        today(v)
        return true
      } catch {
        return false
      }
    }),
    start: z.iso.date(),
    exam: z.iso.date(),
    target: z.number().int().min(310).max(677),
    minutes: z.number().int().min(15).max(900),
    light: z.boolean(),
  })
  .refine((p) => p.exam >= p.start)
export const command = z.object({
  op: z.enum([
    'load',
    'profile',
    'open',
    'pause',
    'finish',
    'pulse',
    'start',
    'answer',
    'move',
    'flag',
    'submit',
    'audio',
    'save',
    'see',
    'complete',
    'note',
    'mistake',
  ]),
  id: z.string().max(100).default(''),
  run: z.string().uuid().optional(),
  value: z.number().int().optional(),
  text: z.string().max(3000).optional(),
  cause: z.string().max(80).optional(),
  profile: profile.optional(),
})
export type Cmd = z.input<typeof command>
function toggle(arr: string[], id: string) {
  return arr.includes(id) ? arr.filter((v) => v !== id) : arr.concat(id)
}
const mark = (s: State, id: string) => {
  if (!s.done.includes(id)) s.done.push(id)
}
export const limits = [35, 25, 55]
export function groupIds(r: Run) {
  return r.ids.filter((id) => !r.form || r.ended || byId.get(id)!.cat === r.section)
}
export function items(s: State, id?: string): Item[] {
  const r = s.runs.find((v) => v.id === id) ?? current(s)
  if (!r) return []
  return groupIds(r).map((id) => {
    const { key, why, audio, ...q } = byId.get(id)!
    const show = r.ended || (!r.form && r.answers[id] !== undefined)
    return { ...q, sound: !!audio, ...(show ? { key, why, transcript: audio } : {}) }
  })
}
function record(s: State, r: Run, id: string, now: number) {
  const q = byId.get(id)!
  const { key, skill } = q
  const choice = r.answers[id] ?? -1
  const date = today(s.profile?.zone, now)
  const review = r.source === 'review' || r.source.startsWith('q:') || taskById(r.source)?.cat === 3
  s.attempts.push({
    id,
    key,
    skill,
    choice,
    date,
    day: r.day,
    flag: r.flags.includes(id),
    time: r.spent[id] ?? 0,
    run: r.id,
    mode: r.form ? 'exam' : review ? 'review' : 'practice',
  })
  const m = s.mistakes[id] ?? { streak: 0, fails: 0, note: '', cause: '', choice, key }
  if (choice !== key) {
    m.streak = 0
    m.fails++
    m.choice = choice
  } else if (m.fails && review && (!m.due || m.due <= date)) m.streak = Math.min(3, m.streak + 1)
  else return
  const next = new Date(Date.parse(date) + [1, 2, 4, 4][m.streak] * 86400000).toISOString().slice(0, 10)
  const end = s.profile?.exam
  s.mistakes[id] = { ...m, last: date, due: end && end < next ? end : next }
}
function advance(s: State, r: Run, now: number) {
  if (r.form) {
    const minutes = limits[r.section]
    r.times.push(Math.max(0, minutes * 60 - Math.ceil((r.until - now) / 1000)))
    if (r.section < 2) {
      r.section++
      r.until = now + limits[r.section] * 60000
      r.entered = now
      r.pos = 0
      s.active = r.day + '-' + r.section + '-0'
      s.last = s.active
      return
    }
    r.ids.forEach((id) => record(s, r, id, now))
    for (let c = 0; c < 3; c++) mark(s, r.day + '-' + c + '-0')
  } else if (taskById(r.source) && Object.keys(r.answers).length === r.ids.length) mark(s, r.source)
  r.ended = now
  r.until = 0
  s.active = undefined
}
export function apply(s: State, input: Cmd, now = Date.now()) {
  const { op, id, value, run, text, cause, profile } = command.parse(input)
  const r = current(s)
  const date = today(s.profile?.zone, now)
  const elapsed = Math.floor((now - s.tick) / 1000)
  if (s.active && elapsed > 0 && elapsed <= 25) {
    s.seconds[s.active] = (s.seconds[s.active] ?? 0) + elapsed
    s.daily[date] = (s.daily[date] ?? 0) + elapsed
  }
  if (elapsed > 25) s.active = r?.form ? r.day + '-' + r.section + '-0' : undefined
  if (elapsed > 0) s.tick = elapsed > 25 ? now : s.tick + elapsed * 1000
  if (r && r.until && now >= r.until) {
    while (!r.ended && r.until && now >= r.until) advance(s, r, r.until)
    return
  }
  if (op === 'profile' && profile) {
    s.profile = profile
    for (const m of Object.values(s.mistakes)) if (m.due > profile.exam) m.due = profile.exam
  }
  if (op === 'save') s.saved = toggle(s.saved, id)
  if (op === 'note' && taskById(id)) s.notes[id] = text ?? ''
  if (op === 'mistake' && Object.hasOwn(s.mistakes, id)) Object.assign(s.mistakes[id], { note: text, cause })
  if (op === 'see' && lesson(id) && !s.seen.includes(id)) s.seen.push(id)
  if (op === 'complete' && lesson(id.replace(/^video:/, ''))) s.done = toggle(s.done, 'l:' + id)
  if (op === 'pause' && !r?.form) s.active = undefined
  const t = taskById(id)
  if (op === 'open' && t && !r?.form) {
    s.last = id
    s.active = id
    s.tick = now
  }
  if (op === 'finish' && t && !(t.cat < 3 && mock(t.day) && !t.i)) {
    mark(s, id)
    if (s.active === id) s.active = undefined
  }
  if (op === 'start' && !r) {
    const day = t?.day ?? Math.max(1, Math.min(7, value ?? 1))
    const { form, ids } = select(s, id, day)
    if (!ids.length) throw new Error('empty')
    const timed = t?.cat === 2 && t.i === 2 && !mock(day)
    const minutes = day === 7 && s.profile?.light ? 20 : 40
    s.runs.unshift({
      id: crypto.randomUUID(),
      source: id,
      day,
      form,
      ids,
      section: 0,
      answers: {},
      flags: [],
      played: [],
      pos: 0,
      started: now,
      entered: now,
      spent: {},
      times: [],
      ended: 0,
      until: form ? now + 2100000 : timed ? now + minutes * 60000 : 0,
    })
    if (t) s.last = s.active = form ? day + '-0-0' : id
    else if (id === 'review' || id.startsWith('q:')) s.last = s.active = day + '-3-1'
    else if (id.startsWith('lesson:')) s.last = s.active = day + '-' + id[7] + '-1'
    s.tick = now
  }
  if (!r || r.id !== run) return
  const ids = groupIds(r)
  const q = byId.get(ids[r.pos])!
  if (op === 'pulse' || op === 'move' || op === 'answer' || op === 'submit') {
    const span = Math.floor((now - r.entered) / 1000)
    if (span >= 0 && span <= 60) r.spent[q.id] = (r.spent[q.id] ?? 0) + span
    if (span !== 0) r.entered = now
  }
  if (op === 'audio' && q.audio && id === q.id) {
    if (r.form && r.played.includes(q.group)) throw new Error('played')
    r.played.push(q.group)
    return q
  }
  if (op === 'flag' && q.id === id) r.flags = toggle(r.flags, id)
  if (op === 'move' && value !== undefined && ids[value]) r.pos = value
  if (
    op === 'answer' &&
    q.id === id &&
    value !== undefined &&
    value >= 0 &&
    value <= 3 &&
    (r.form || r.answers[id] === undefined)
  ) {
    r.answers[id] = value
    if (!r.form) record(s, r, id, now)
  }
  if (op === 'submit' && value === r.section) advance(s, r, now)
}
