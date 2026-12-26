import { useState } from 'react'
import { categories } from '@/content/catalog'
import { lesson } from '@/content/lessons'
import { accuracy, dayOf, errors, percent, type Mistake } from '@/lib/model'
import { Action, Empty, useStudy } from './context'
import { Button } from './ui/button'
import { Feedback } from './quiz'
function Entry({ id, m }: { id: string; m: Mistake }) {
  const { send, start, state: s } = useStudy()
  const [note, set] = useState(m.note)
  const [cause, choose] = useState(m.cause)
  const [saved, mark] = useState(false)
  const attempt = s.attempts.find((a) => a.id === id)!
  return (
    <details className="panel pad">
      <summary>
        {lesson(attempt.skill).title} · {m.fails}× salah · {m.streak >= 3 ? 'Tuntas' : 'Ulang ' + m.due}
      </summary>
      <div className="stack mt-4">
        <p>
          Terakhir {m.last} · Jawaban salah {'ABCD'[m.choice] ?? 'kosong'} · Kunci {'ABCD'[m.key]} · Ulasan
          berhasil {m.streak}/3
        </p>
        <select
          aria-label="Penyebab kesalahan"
          value={cause}
          onChange={(e) => {
            choose(e.target.value)
            mark(false)
          }}
        >
          {[
            '',
            'Kosakata',
            'Tata bahasa',
            'Salah membaca',
            'Menyimak',
            'Kurang teliti',
            'Tekanan waktu',
            'Menebak',
          ].map((c) => (
            <option key={c} value={c}>
              {c || 'Pilih penyebab'}
            </option>
          ))}
        </select>
        <textarea
          value={note}
          placeholder="Catatan pribadi"
          onChange={(e) => {
            set(e.target.value)
            mark(false)
          }}
        />
        <div className="row wrap">
          <Button
            variant="outline"
            onClick={async () => mark(!!(await send({ op: 'mistake', id, text: note, cause })))}
          >
            {saved ? 'Tersimpan' : 'Simpan catatan'}
          </Button>
          <Button onClick={() => start('q:' + id)}>Jawab ulang</Button>
          <Action outline href={'/results/' + attempt.run}>
            Pembahasan
          </Action>
        </div>
      </div>
    </details>
  )
}
export function Review() {
  const { state: s, start } = useStudy()
  const ids = errors(s)
  return (
    <>
      <div className="panel intro">
        <div>
          <h1>Bank kesalahan</h1>
          <p>{ids.length} belum tuntas. Ulangi pada tanggal yang dijadwalkan untuk menambah progres.</p>
        </div>
        <Button disabled={!ids.length} onClick={() => start('review')}>
          Ulangi soal
        </Button>
      </div>
      <Action outline href={'/learning/session/' + dayOf(s) + '-3-2'}>
        Latihan sejenis
      </Action>
      {!Object.keys(s.mistakes).length && <Empty>Jawaban yang salah akan tersimpan di sini.</Empty>}
      {[...ids, ...Object.keys(s.mistakes).filter((id) => !ids.includes(id))].map((id) => (
        <Entry key={id} id={id} m={s.mistakes[id]} />
      ))}
    </>
  )
}
export function Results({ id }: { id: string }) {
  const { items, state: s } = useStudy()
  const r = s.runs.find((x) => x.id === id && x.ended)
  if (!r) return <Empty>Hasil tidak ditemukan.</Empty>
  const a = s.attempts.filter((x) => x.run === id)
  const correct = a.filter((x) => x.key === x.choice).length
  return (
    <>
      <section className="panel pad stack">
        <small>
          {r.form ? 'Simulasi ' + r.form : 'Latihan'} · Hari {r.day}
        </small>
        <h1>
          {correct} / {r.ids.length} benar
        </h1>
        <p>
          {Object.keys(r.answers).length} dijawab · Akurasi {percent(accuracy(a))} · {r.flags.length} ditandai ragu
        </p>
        {categories.slice(0, 3).map((c, i) => {
          const rows = a.filter((x) => +x.skill[0] === i)
          return rows.length ? (
            <p key={c}>
              {c} · {percent(accuracy(rows))}
            </p>
          ) : null
        })}
        <div className="row wrap">
          <Action href="/learning/review">Bank kesalahan</Action>
          <Action outline href={'/learning/day/' + r.day}>
            Kembali belajar
          </Action>
        </div>
      </section>
      {items
        .filter((x) => r.ids.includes(x.id))
        .map((q, i) => (
          <details className="panel pad" key={q.id}>
            <summary>
              {i + 1}. {r.answers[q.id] === q.key ? 'Benar' : r.answers[q.id] === undefined ? 'Kosong' : 'Salah'} ·{' '}
              {lesson(q.skill).title} {r.flags.includes(q.id) ? ' · Ragu' : ''}
            </summary>
            <p className="passage">{q.passage}</p>
            <h3>{q.text}</h3>
            <p>Pilihanmu · {'ABCD'[r.answers[q.id]] ?? '—'}</p>
            <Feedback q={q} choice={r.answers[q.id]} />
          </details>
        ))}
    </>
  )
}
