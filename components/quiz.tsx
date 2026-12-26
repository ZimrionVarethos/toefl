import { useEffect, useState } from 'react'
import { Flag, Bookmark, ChevronRight, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { categories } from '@/content/catalog'
import { lesson } from '@/content/lessons'
import { current, url, clock, type Item, type Run } from '@/lib/model'
import { useStudy, Empty } from './context'
import { Button } from './ui/button'
import { Elapsed } from './elapsed'
import { Player } from './audio'
const letters = 'ABCD'
export function Feedback({ q, choice }: { q: Item; choice?: number }) {
  if (q.key === undefined) return null
  return (
    <div className="stack feedback">
      <h3 className={choice === q.key ? 'good' : 'bad'}>
        {choice === q.key ? 'Benar' : choice === undefined ? 'Belum dijawab' : 'Belum tepat'} · Jawaban{' '}
        {letters[q.key]}
      </h3>
      {q.transcript && <p lang="en">{q.transcript}</p>}
      {q.why?.map((w, i) => (
        <p key={i}>
          <b>
            {letters[i]}. {q.choices[i]}
          </b>{' '}
          — {w}
        </p>
      ))}
      <Link className="inline" href={'/materials/' + q.skill}>
        {lesson(q.skill).title} →
      </Link>
    </div>
  )
}
function Countdown({ r }: { r: Run }) {
  const { send } = useStudy()
  const [time, set] = useState(0)
  useEffect(() => {
    function update() {
      const n = Math.max(0, Math.ceil((r.until - Date.now()) / 1000))
      set(n)
      if (!n) void send({ op: 'pulse', run: r.id })
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [send, r.until, r.id])
  return <b className="pill">{clock(time)}</b>
}
export function Quiz({ id }: { id: string }) {
  const { state: s, items, send, go } = useStudy()
  const r = current(s)
  const [check, confirm] = useState(false)
  useEffect(() => {
    if (s.runs.find((x) => x.id === id)?.ended) go('/results/' + id)
  }, [s, id, go])
  if (!r || r.id !== id) return <Empty>Sesi tidak aktif.</Empty>
  const q = items[r.pos]
  if (!q || !r.ids.includes(q.id)) return <Empty>Memuat soal…</Empty>
  const selected = r.answers[q.id]
  const flag = r.flags.includes(q.id)
  const move = (value: number) => {
    confirm(false)
    send({ op: 'move', value, run: id })
    window.scrollTo(0, 0)
  }
  const group = items.filter((x) => x.group === q.group)
  const blank = items.filter((x) => r.answers[x.id] === undefined).length
  async function submit() {
    confirm(false)
    const v = await send({ op: 'submit', run: id, value: r!.section })
    const updated = v?.state.runs.find((x) => x.id === id)
    if (updated) go(url(updated))
    window.scrollTo(0, 0)
  }
  return (
    <>
      <div className="between wrap">
        <div>
          <small>
            {r.form ? 'Simulasi ' + r.form : 'Latihan'} · Hari {r.day}
          </small>
          <h1>{categories[q.cat]}</h1>
        </div>
        {!!r.until && <Countdown r={r} />}
        {!r.until && s.last && <Elapsed id={s.last} />}
        {!r.form && s.last && (
          <Button variant="outline" onClick={() => send({ op: s.active ? 'pause' : 'open', id: s.last })}>
            {s.active ? 'Jeda' : 'Lanjut'}
          </Button>
        )}
      </div>
      <div className={q.passage ? 'grid2' : 'stack'}>
        {q.passage && (
          <div className="panel pad passage" lang="en">
            {q.passage}
          </div>
        )}
        <section className="panel pad stack">
          <div className="between wrap">
            <b>
              Soal {r.pos + 1} / {items.length}
            </b>
            <div className="row">
              <Button
                variant={flag ? 'default' : 'outline'}
                onClick={() => send({ op: 'flag', run: id, id: q.id })}
              >
                <Flag />
                Ragu
              </Button>
              {!r.form && (
                <Button
                  aria-label="Simpan soal"
                  variant={s.saved.includes('q:' + q.id) ? 'default' : 'outline'}
                  onClick={() => send({ op: 'save', id: 'q:' + q.id })}
                >
                  <Bookmark />
                </Button>
              )}
            </div>
          </div>
          {q.sound && (
            <>
              <Player key={q.group} q={q} r={r} />
              {group.length > 1 && (
                <p>
                  Rekaman untuk {group.length} soal · {group.map((x) => items.indexOf(x) + 1).join(', ')}
                </p>
              )}
            </>
          )}
          <h2 lang="en">{q.text}</h2>
          {q.segments && (
            <div className="segments" lang="en">
              {q.segments.map((segment, i) => (
                <u key={i}>
                  {segment}
                  <sup>{letters[i]}</sup>{' '}
                </u>
              ))}
            </div>
          )}
          <div className="answers">
            {q.choices.map((option, i) => (
              <button
                key={i}
                disabled={!r.form && selected !== undefined}
                onClick={() => send({ op: 'answer', id: q.id, run: id, value: i })}
                className={
                  'option ' + (q.key === i ? 'right' : selected === i ? (r.form ? 'chosen' : 'wrong') : '')
                }
                lang="en"
              >
                <b>{letters[i]}</b>
                {option}
              </button>
            ))}
          </div>
          <Feedback q={q} choice={selected} />
          <div className="between controls">
            <Button variant="outline" disabled={!r.pos} onClick={() => move(r.pos - 1)}>
              <ChevronLeft />
              Kembali
            </Button>
            {r.pos < items.length - 1 ? (
              <Button onClick={() => move(r.pos + 1)}>
                Berikutnya
                <ChevronRight />
              </Button>
            ) : (
              <Button onClick={() => confirm(true)}>Selesai</Button>
            )}
          </div>
        </section>
      </div>
      <section className="panel pad stack">
        <div className="between wrap">
          <h3>Navigasi soal</h3>
          <Button variant="outline" onClick={() => confirm(true)}>
            {r.form ? 'Kirim bagian' : 'Akhiri latihan'}
          </Button>
        </div>
        {check && (
          <div className="notice stack">
            <b>
              {blank} belum dijawab.{' '}
              {r.form ? 'Bagian yang dikirim tidak dapat dibuka kembali.' : 'Kirim dan lihat hasil?'}
            </b>
            <div className="row">
              <Button onClick={submit}>Ya, kirim</Button>
              <Button variant="outline" onClick={() => confirm(false)}>
                Batal
              </Button>
            </div>
          </div>
        )}
        <div className="numbers">
          {items.map((x, i) => (
            <button
              key={x.id}
              onClick={() => move(i)}
              className={[
                i === r.pos ? 'here' : '',
                r.answers[x.id] !== undefined ? 'chosen' : '',
                r.flags.includes(x.id) ? 'flagged' : '',
              ].join(' ')}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
