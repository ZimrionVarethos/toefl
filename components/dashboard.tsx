import {
  ArrowRight,
  CalendarDays,
  Timer,
  ChartNoAxesCombined,
  ListChecks,
  BookOpenCheck,
  Headphones,
  PenLine,
  BookOpen,
  RotateCcw,
  ChevronRight,
  Target,
} from 'lucide-react'
import Link from 'next/link'
import { categories, dayTasks, objectives, tasks, themes, mock } from '@/content/catalog'
import {
  accuracy,
  dayOf,
  diff,
  duration,
  errors,
  current,
  pct,
  percent,
  today,
  total,
  url,
  type State,
} from '@/lib/model'
import { Action, Bar, useStudy } from './context'
import { Analytics } from './reports'

export const icons = [Headphones, PenLine, BookOpen, RotateCcw]
export function progress(s: State, day: number, cat?: number) {
  const rows = dayTasks(day, s.profile?.light).filter((t) => cat === undefined || t.cat === cat)
  const count = rows.filter((t) => s.done.includes(t.id)).length
  const seconds = total(rows.map((t) => s.seconds[t.id] ?? 0))
  return { count, seconds, ratio: pct(count, rows.length), minutes: total(rows.map((t) => t.min)) }
}
export function resume(s: State, d: number) {
  const r = current(s)
  if (r) return url(r)
  const next = dayTasks(d).find((t) => !s.done.includes(t.id))
  const id = s.last && !s.done.includes(s.last) ? s.last : next?.id
  return id ? '/learning/session/' + id : '/learning/day/' + d
}
export function Missions({ day }: { day: number }) {
  const { state: s } = useStudy()
  return (
    <section className="panel missions">
      <div className="heading">
        <div>
          <h2>Misi {day === dayOf(s) ? 'hari ini' : 'hari ' + day}</h2>
          <p>{themes[day - 1]}</p>
        </div>
        <Link className="inline" href={'/learning/day/' + day}>
          Lihat jadwal <ArrowRight />
        </Link>
      </div>
      {categories.map((name, c) => {
        const Icon = icons[c]
        const { count, seconds, ratio, minutes } = progress(s, day, c)
        const next = tasks(day, c).find((t) => !s.done.includes(t.id))
        const started = !!(count || seconds)
        return (
          <div key={c} className="mission">
            <div className="stamp">
              <Icon />
            </div>
            <div className="min-w-0">
              <h3>
                {name} <span>· {minutes} m</span>
              </h3>
              <p>{objectives[day - 1][c]}</p>
              <Bar value={ratio} />
              <p>
                {count}/4 tugas · {duration(seconds)} belajar · sisa{' '}
                {Math.max(0, minutes - Math.floor(seconds / 60))} m
              </p>
            </div>
            <Action outline href={next ? '/learning/session/' + next.id : '/learning/day/' + day}>
              {!next ? 'Selesai' : started ? 'Lanjut' : 'Mulai'} <ChevronRight />
            </Action>
          </div>
        )
      })}
    </section>
  )
}
export function Dashboard() {
  const { state: s } = useStudy()
  const p = s.profile!
  const d = dayOf(s)
  const date = today(p.zone)
  const left = diff(p.exam, date)
  const { ratio, count } = progress(s, d)
  const a = s.attempts.filter((x) => x.mode !== 'exam')
  const latest = s.runs.find((r) => r.form && r.ended)
  const raw = latest ? s.attempts.filter((x) => x.run === latest.id && x.key === x.choice).length : null
  const tiles = [
    ['Waktu hari ini', duration(s.daily[date] ?? 0), 'dari ' + p.minutes + ' menit', Timer],
    ['Total belajar', duration(total(Object.values(s.seconds))), 'dari 38 j 30 m', CalendarDays],
    ['Soal dijawab', s.attempts.filter((x) => x.choice >= 0).length, 'Semua sesi', ListChecks],
    ['Akurasi latihan', percent(accuracy(a)), a.length + ' jawaban', ChartNoAxesCombined],
    ['Perlu diulang', errors(s).length, 'Bank kesalahan', RotateCcw],
    [
      'Simulasi terakhir',
      raw === null ? '—' : raw + '/140',
      latest ? 'Paket ' + latest.form : 'Belum dikerjakan',
      BookOpenCheck,
    ],
  ] as const
  return (
    <>
      <section className="panel intro">
        <div>
          <h1>Halo, {p.name}!</h1>
          <p>
            Hari {d} dari 7 · {themes[d - 1]} ·{' '}
            {left > 0 ? left + ' hari menuju ujian' : left === 0 ? 'Ujian hari ini' : 'Tanggal ujian telah lewat'}
          </p>
        </div>
        <Action href={resume(s, d)}>
          {s.last || current(s) ? 'Lanjutkan belajar' : mock(d) ? 'Mulai simulasi' : 'Mulai belajar'}{' '}
          <ArrowRight />
        </Action>
      </section>
      <div className="metrics">
        {tiles.map(([label, value, desc, Icon], i) => {
          const inner = (
            <>
              <div className="row">
                {label}
                <span className="stamp ml-auto">
                  <Icon />
                </span>
              </div>
              <strong>{value}</strong>
              <p>{desc}</p>
            </>
          )
          return i >= 4 ? (
            <Link
              className="metric"
              href={i === 4 ? '/learning/review' : latest ? url(latest) : '/learning/day/4'}
              key={label}
            >
              {inner}
            </Link>
          ) : (
            <div className="metric" key={label}>
              {inner}
            </div>
          )
        })}
      </div>
      <div className="columns">
        <Missions day={d} />
        <div className="stack">
          <section className="panel">
            <div className="heading">
              <h2>Progres harian</h2>
              <small>Hari {d}</small>
            </div>
            <div
              className="ring"
              style={{ background: 'conic-gradient(var(--orange) ' + ratio + '%, var(--soft) 0)' }}
            >
              <div>
                <strong>{ratio}%</strong>
                <p>{count} / 16 tugas</p>
              </div>
            </div>
            <div className="days">
              {themes.map((title, i) => (
                <Link
                  title={title}
                  key={title}
                  className={i + 1 === d ? 'chosen' : progress(s, i + 1).ratio === 100 ? 'good' : ''}
                  href={'/learning/day/' + (i + 1)}
                >
                  {i + 1}
                </Link>
              ))}
            </div>
          </section>
          <section className="panel pad stack">
            <h2 className="row">
              <Target />
              Target skor {p.target}
            </h2>
            <p>
              Untuk mencapai 500, bidik sekitar 50 poin skala per bagian. Jumlah tiga skor skala dikalikan 10 lalu
              dibagi 3.
            </p>
            <p>
              Hasil simulasi di sini berupa jumlah benar dan persentase. Paket ini tidak memiliki tabel konversi
              resmi.
            </p>
          </section>
        </div>
      </div>
      <Analytics />
    </>
  )
}
