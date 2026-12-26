import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bank, byId } from '../content/bank'
import { lesson, lessons } from '../content/lessons'
import { dayTasks, paths } from '../content/catalog'
import { apply, items } from '../lib/engine'
import { initial, current, stats } from '../lib/model'
import { database } from './database'

const unique = new Set<string>()
assert.equal(bank.length, byId.size)
for (const q of bank) {
  assert(lesson(q.skill)?.cat === q.cat, q.id)
  assert(q.choices.length === 4 && new Set(q.choices).size === 4, q.id)
  assert(q.key >= 0 && q.key < 4 && q.why.length === 4 && q.why.every(Boolean), q.id)
  assert(q.choices.every(Boolean) && !q.choices.join('').includes('@'), q.id)
  assert(q.cat !== 0 || q.audio, q.id)
  assert(q.cat !== 2 || q.passage, q.id)
  if (q.audio) {
    const wav = readFileSync('audio/' + q.group + '.wav')
    assert(wav.length > 44000 && wav.toString('ascii', 0, 4) === 'RIFF' && wav.toString('ascii', 8, 12) === 'WAVE')
  }
  const signature = JSON.stringify([q.audio, q.passage, q.text, q.segments ?? [...q.choices].sort()])
  assert(!unique.has(signature), q.id)
  unique.add(signature)
}
for (const l of lessons) {
  assert(
    bank.some((q) => !q.form && q.skill === l.id),
    'Missing practice for ' + l.id,
  )
  assert(l.topic && l.title && l.example && l.trap && l.rule, l.id)
  assert(
    paths.some((d) => d[l.cat].includes(l.index)),
    l.id,
  )
}
for (let day = 1; day <= 7; day++)
  assert.equal(
    dayTasks(day).reduce((n, t) => n + t.min, 0),
    330,
  )
for (const f of [0, 1, 2]) {
  const counts = [0, 1, 2].map((c) => bank.filter((q) => q.form === f && q.cat === c).length)
  assert.deepEqual(counts, f ? [50, 40, 50] : [50, 65, 60])
}
console.log('Verified', unique.size, 'questions,', lessons.length, 'lessons, 7 days, 105 WAV assets')
const s = initial()
const now = Date.parse('2026-12-01T09:00Z')
apply(s, { op: 'open', id: '1-0-0' }, now)
apply(s, { op: 'open', id: '1-1-1' }, now + 10000)
apply(s, { op: 'pause' }, now + 15000)
apply(s, { op: 'pulse' }, now + 60000)
assert.deepEqual(s.seconds, { '1-0-0': 10, '1-1-1': 5 })
apply(s, { op: 'start', id: '1-1-2' }, now + 61000)
const run = current(s)!.id
const id = current(s)!.ids[0]
const key = byId.get(id)!.key
assert.equal(items(s)[0].key, undefined)
apply(s, { op: 'answer', id, value: (key + 1) % 4, run }, now + 62000)
assert.equal(s.mistakes[id].due, '2026-12-02')
assert.equal(items(s)[0].key, key)
apply(s, { op: 'submit', run, value: 0 }, now + 63000)
for (const offset of [1, 3, 7]) {
  const when = now + offset * 86400000
  apply(s, { op: 'start', id: 'review' }, when)
  const token = current(s)!.id
  apply(s, { op: 'answer', id, run: token, value: key }, when + 1000)
  apply(s, { op: 'submit', run: token, value: 0 }, when + 2000)
}
assert.equal(s.mistakes[id].streak, 3)
assert.equal(stats(s.attempts).status, 'Data belum cukup')
const exam = initial()
apply(exam, { op: 'start', id: '4-0-0' }, now)
const session = current(exam)!
const audio = { op: 'audio' as const, id: session.ids[0], run: session.id }
assert(apply(exam, audio, now)?.audio)
assert.throws(() => apply(exam, audio, now))
apply(exam, { op: 'answer', id: audio.id, run: session.id, value: 1 }, now + 5000)
assert(!items(exam).some((q) => 'key' in q || 'why' in q || 'audio' in q || 'transcript' in q))
apply(exam, { op: 'pulse' }, now + 35 * 60000)
assert.equal(session.section, 1)
assert.equal(items(exam).length, 40)
assert.equal(exam.attempts.length, 0)
apply(exam, { op: 'pulse' }, now + 116 * 60000)
assert(session.ended)
assert.equal(exam.attempts.length, 140)
assert.equal(items(exam, session.id).length, 140)
console.log('Timers, grading, replay guard, review intervals, late submission OK')
database().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
