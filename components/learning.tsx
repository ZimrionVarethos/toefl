import { CheckCircle2, Circle, Pause, Play, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { categories, mock, objectives, paths, tasks, themes } from '@/content/catalog'
import { lesson } from '@/content/lessons'
import { accuracy, current, dayOf, duration, errors, percent, ranking, taskById, url } from '@/lib/model'
import { Action, Bar, Empty, useStudy } from './context'
import { Button } from './ui/button'
import { icons, progress, resume } from './dashboard'
import { Analytics } from './reports'
import { Elapsed } from './elapsed'
import { useState } from 'react'

export function Roadmap({ day: d }: { day: number }) {
  const { state: s } = useStudy()
  if (!themes[d - 1]) return <Empty>Hari tidak ditemukan.</Empty>
  const { ratio, seconds, minutes } = progress(s, d)
  const attempts = s.attempts.filter((a) => a.day === d)
  return (
    <>
      <div className="panel intro">
        <div>
          <small>Learning · {minutes} menit</small>
          <h1>
            Hari {d} · {themes[d - 1]}
          </h1>
          <p>
            {ratio}% selesai · {duration(seconds)} belajar · Akurasi {percent(accuracy(attempts))}
          </p>
        </div>
        <Action href={resume({ ...s, last: undefined }, d)}>
          Lanjut belajar <ArrowRight />
        </Action>
      </div>
      <div className="days roadmap">
        {themes.map((title, i) => (
          <Link
            key={title}
            title={title}
            href={'/learning/day/' + (i + 1)}
            className={d === i + 1 ? 'chosen' : ''}
          >
            <span>Hari </span>
            {i + 1}
          </Link>
        ))}
      </div>
      <div className="between wrap">
        <p>Mulai berurutan dari hari pertama. Hari program saat ini · {dayOf(s)}</p>
        <Link className="inline" href="/learning/review">
          Bank kesalahan →
        </Link>
      </div>
      {mock(d) && (
        <div className="notice">
          Satu simulasi berisi 140 soal. Listening 35 menit, Structure 25 menit, Reading 55 menit. Waktu tetap
          berjalan saat tab ditutup. Setelah ujian, lanjutkan analisis tiap bagian.
        </div>
      )}
      <div className="grid2">
        {categories.map((name, c) => {
          const Icon = icons[c]
          const { ratio, minutes, seconds } = progress(s, d, c)
          return (
            <section key={name} className="panel pad stack">
              <h2 className="row">
                <Icon />
                {name}
              </h2>
              <p>{objectives[d - 1][c]}</p>
              <Bar value={ratio} />
              <p>
                {duration(seconds)} dari {minutes} menit · {ratio}% tugas selesai
              </p>
              <div>
                {tasks(d, c, s.profile?.light).map((t) => {
                  const Done = s.done.includes(t.id) ? CheckCircle2 : Circle
                  return (
                    <Link key={t.id} className="row task" href={'/learning/session/' + t.id}>
                      <Done className={Done === CheckCircle2 ? 'good' : ''} />
                      {t.name}
                      <span className="ml-auto">{t.min} m</span>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
      <section className="panel pad stack">
        <h2>Evaluasi hari {d}</h2>
        {categories.slice(0, 3).map((name, i) => (
          <p key={name}>
            {name} · {percent(accuracy(attempts.filter((a) => +a.skill[0] === i)))}
          </p>
        ))}
        <p>{s.notes[d + '-3-3'] || 'Catat strategi dan kendala setelah menyelesaikan misi.'}</p>
        <Action outline href={'/learning/session/' + d + '-3-3'}>
          Tulis refleksi
        </Action>
      </section>
      {[4, 5, 6, 7].includes(d) && <Analytics />}
    </>
  )
}
export function Session({ id }: { id: string }) {
  const { state: s, send, go, start } = useStudy()
  const [note, set] = useState(s.notes[id] ?? '')
  const t = taskById(id)
  if (!t) return <Empty>Aktivitas tidak ditemukan.</Empty>
  const { day, cat, i } = t
  const review = cat === 3
  const exam = mock(day) && !review
  const trial = exam && i === 0
  const analyze = review ? i === 0 : exam ? i === 1 : i === 3
  const practice = review ? i === 1 || i === 2 : exam ? i === 3 : i === 2
  const reflection = review && i === 3
  const running = s.active === id
  const ranks = ranking(s, review ? undefined : cat).filter((x) => isFinite(x.rank))
  const list = review
    ? []
    : [
        ...new Set([
          ...(day >= 4 ? ranks.slice(0, 2).map((x) => x.skill) : []),
          ...paths[day - 1][cat].map((n) => cat + '-' + n),
        ]),
      ]
  const finished = s.runs.filter((r) => r.ended && (review || r.ids.some((x) => +x.split('.')[1] === cat)))
  const open = current(s)
  const minute = tasks(day, cat, s.profile?.light)[i].min
  async function finish() {
    if (reflection && !(await send({ op: 'note', id, text: note }))) return
    if (await send({ op: 'finish', id })) go('/learning/day/' + day)
  }
  return (
    <>
      <section className="panel intro">
        <div>
          <Link className="inline" href={'/learning/day/' + day}>
            ← Hari {day} · {categories[cat]}
          </Link>
          <h1>{t.name}</h1>
          <p>
            {objectives[day - 1][cat]} · {minute} menit
          </p>
        </div>
        {!trial && (
          <div className="row wrap">
            <Elapsed id={id} />
            <Button disabled={!!open?.form} onClick={() => send({ op: running ? 'pause' : 'open', id })}>
              {running ? <Pause /> : <Play />}
              {running ? 'Jeda' : s.seconds[id] ? 'Lanjut' : 'Mulai'}
            </Button>
          </div>
        )}
      </section>
      <section className="panel pad stack article">
        {trial && (
          <>
            <h2>Simulasi {day === 4 ? 1 : 2} · 115 menit</h2>
            <p>
              Siapkan headphone. Dengarkan tiap rekaman sekali untuk seluruh kelompok. Kamu hanya bisa mengubah
              jawaban dalam bagian yang masih berlangsung. Setelah dimulai, waktu berjalan terus.
            </p>
          </>
        )}
        {analyze && (
          <>
            <h2>Telusuri jawaban</h2>
            {finished.length === 0 && <Empty>Kerjakan latihan untuk membuka pembahasan.</Empty>}
            {finished.slice(0, 5).map((r) => (
              <Link key={r.id} className="inline" href={url(r)}>
                Hari {r.day} · {r.form ? 'Simulasi ' + r.form : 'Latihan'} ·{' '}
                {percent(accuracy(s.attempts.filter((a) => a.run === r.id)))} →
              </Link>
            ))}
            <Action outline href="/learning/review">
              Analisis {errors(s).length} kesalahan
            </Action>
          </>
        )}
        {reflection && (
          <>
            <h2>{day === 7 ? 'Kesiapan ujian' : 'Refleksi harian'}</h2>
            <p>Apa yang sudah dikuasai? Aturan apa yang perlu ditinjau lagi?</p>
            <textarea
              value={note}
              onChange={(e) => set(e.target.value)}
              placeholder="Catatan belajar…"
              onBlur={() => send({ op: 'note', id, text: note })}
            />
          </>
        )}
        {!trial && !analyze && !reflection && (
          <>
            <h2>{practice ? 'Latihan terarah' : 'Fokus materi'}</h2>
            {list.map((key) => (
              <div key={key} className="blockrow">
                <Link className="inline" href={'/materials/' + key}>
                  {lesson(key).title} →
                </Link>
                <p>{i === 1 ? lesson(key).example : lesson(key).rule}</p>
              </div>
            ))}
            {review && (
              <p>
                {i === 1
                  ? errors(s).length + ' soal perlu diulang.'
                  : 'Prioritas mengikuti riwayat kesalahan dan keraguanmu.'}
              </p>
            )}
          </>
        )}
        {(practice || trial || (!exam && i === 1 && !review)) && (
          <Button disabled={review && i === 1 && !errors(s).length} onClick={() => start(id, day)}>
            {open
              ? 'Lanjutkan sesi aktif'
              : trial
                ? 'Mulai simulasi'
                : i === 1 && !review
                  ? 'Coba contoh soal'
                  : 'Kerjakan soal'}
            <ArrowRight />
          </Button>
        )}
        {!trial && (
          <Button variant="outline" onClick={finish}>
            Selesaikan aktivitas
          </Button>
        )}
      </section>
      {(analyze || reflection || day === 5) && <Analytics />}
    </>
  )
}
