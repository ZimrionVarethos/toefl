import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts'
import Link from 'next/link'
import { lessons, lesson } from '@/content/lessons'
import { categories, themes } from '@/content/catalog'
import { accuracy, percent, ranking, url, duration } from '@/lib/model'
import { Empty, useStudy } from './context'
import { progress } from './dashboard'

export function Analytics() {
  const { state: s } = useStudy()
  const rows = ranking(s)
  const usable = rows.filter((x) => isFinite(x.rank))
  const byScore = usable.slice().sort((a, b) => a.score! - b.score!)
  const a = s.attempts.filter((x) => x.mode !== 'exam')
  const data = themes.map((_, i) => ({
    day: 'H' + (i + 1),
    Akurasi: accuracy(a.filter((x) => x.day === i + 1)),
    Menit: Math.round(progress(s, i + 1).seconds / 60),
  }))
  const exams = s.runs.filter((r) => r.form && r.ended)
  return (
    <div className="stack">
      <div className="columns">
        <section className="panel pad stack">
          <h2>Tren latihan</h2>
          {!a.length && !Object.keys(s.seconds).length ? (
            <Empty>Durasi dan akurasi akan muncul setelah kamu mulai belajar.</Empty>
          ) : (
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data}>
                  <XAxis dataKey="day" />
                  <YAxis yAxisId="a" width={35} />
                  <YAxis yAxisId="b" domain={[0, 100]} orientation="right" width={35} />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="a" dataKey="Menit" fill="#6492a4" radius={4} />
                  <Line dataKey="Akurasi" yAxisId="b" stroke="#dd570c" unit="%" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
          {categories.slice(0, 3).map((c, i) => (
            <div className="between" key={c}>
              {c}
              <b>{percent(accuracy(a.filter((x) => +x.skill[0] === i)))}</b>
            </div>
          ))}
        </section>
        <section className="panel pad stack">
          <h2>Fokus berikutnya</h2>
          {usable.length ? (
            <>
              <p>Terkuat · {lesson(byScore.at(-1)!.skill).title}</p>
              <p>Terendah · {lesson(byScore[0].skill).title}</p>
              {usable.slice(0, 3).map((x) => (
                <Link key={x.skill} className="inline" href={'/materials/' + x.skill}>
                  {lesson(x.skill).title} · {x.status} →
                </Link>
              ))}
            </>
          ) : (
            <Empty>
              Kerjakan sedikitnya tiga soal dari dua butir berbeda per subtopik untuk melihat prioritas.
            </Empty>
          )}
          <Link href="/learning/review" className="inline">
            Buka bank kesalahan →
          </Link>
        </section>
      </div>
      <details className="panel pad">
        <summary>Akurasi per topik dan subtopik · semua sesi</summary>
        {!rows.length && <Empty>Belum ada jawaban.</Empty>}
        {[...new Set(lessons.map((l) => l.topic))].map((topic) => {
          const group = rows.filter((x) => lesson(x.skill).topic === topic)
          return group.length ? (
            <div className="blockrow" key={topic}>
              <h3>
                {topic} · {percent(accuracy(s.attempts.filter((a) => lesson(a.skill).topic === topic)))}
              </h3>
              {group.map((x) => (
                <Link key={x.skill} className="between" href={'/materials/' + x.skill}>
                  {lesson(x.skill).title}
                  <span>
                    {percent(x.score)} · {x.status}
                  </span>
                </Link>
              ))}
            </div>
          ) : null
        })}
      </details>
      <section className="panel pad stack">
        <h2>Perbandingan simulasi</h2>
        {!exams.length && <Empty>Hasil simulasi hari 4 dan 6 akan tampil di sini.</Empty>}
        {exams.map((r) => {
          const list = s.attempts.filter((x) => x.run === r.id)
          return (
            <Link key={r.id} href={url(r)} className="blockrow">
              <b>
                Paket {r.form} · {list.filter((x) => x.key === x.choice).length}/140 · {percent(accuracy(list))}
              </b>
              <p>
                {categories
                  .slice(0, 3)
                  .map(
                    (c, i) =>
                      c +
                      ' ' +
                      percent(accuracy(list.filter((x) => +x.skill[0] === i))) +
                      ' (' +
                      duration(r.times[i]) +
                      ')',
                  )
                  .join(' · ')}
              </p>
            </Link>
          )
        })}
      </section>
    </div>
  )
}
