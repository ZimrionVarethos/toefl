import { VideoLesson } from './video'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Bookmark, CheckCircle2, Circle, CircleDot, Search } from 'lucide-react'
import { categories, paths, topics } from '@/content/catalog'
import { lessons, lesson } from '@/content/lessons'
import { useStudy, Action, Empty } from './context'
import { Button } from './ui/button'
export function Library() {
  const { state: s, start } = useStudy()
  const [query, search] = useState('')
  const [saved, filter] = useState(false)
  const rows = lessons.filter(
    (l) =>
      (!saved || s.saved.includes(l.id)) &&
      [l.title, l.rule, l.topic, categories[l.cat]].join(' ').toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <>
      <section className="panel intro">
        <div>
          <h1>Materials</h1>
          <p>
            {lessons.filter((l) => s.done.includes('l:' + l.id)).length} dari {lessons.length} materi selesai
          </p>
        </div>
        <Button variant={saved ? 'default' : 'outline'} onClick={() => filter(!saved)}>
          <Bookmark />
          Tersimpan
        </Button>
      </section>
      <label className="search">
        <Search />
        <input
          type="search"
          placeholder="Cari topik, strategi, atau materi…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {saved &&
        s.saved
          .filter((x) => x.startsWith('q:'))
          .map((x) => (
            <Button key={x} variant="outline" onClick={() => start(x)}>
              Ulangi soal {x.slice(2)}
            </Button>
          ))}
      {!rows.length && <Empty>Tidak ada materi yang cocok.</Empty>}
      {topics.map(
        (list, c) =>
          rows.some((l) => l.cat === c) && (
            <details key={c + query + saved} open={!!query || saved || c === 0} className="panel pad tree">
              <summary>
                {categories[c]} · {rows.filter((l) => l.cat === c).length} materi
              </summary>
              {list.map((topic) => {
                const group = rows.filter((l) => l.topic === topic)
                return (
                  group.length > 0 && (
                    <details key={topic} open={!!query || saved} className="blockrow">
                      <summary>{topic}</summary>
                      {group.map((l) => {
                        const Icon = s.done.includes('l:' + l.id)
                          ? CheckCircle2
                          : s.seen.includes(l.id)
                            ? CircleDot
                            : Circle
                        return (
                          <Link className="row" key={l.id} href={'/materials/' + l.id}>
                            <Icon className={Icon === CheckCircle2 ? 'good' : ''} />
                            {l.title}
                            {s.saved.includes(l.id) && <Bookmark />}
                          </Link>
                        )
                      })}
                    </details>
                  )
                )
              })}
            </details>
          ),
      )}
    </>
  )
}
export function Lesson({ id }: { id: string }) {
  const { state: s, send, start } = useStudy()
  const [choice, pick] = useState('')
  const l = lesson(id)
  useEffect(() => {
    if (l) void send({ op: 'see', id })
  }, [id, l, send])
  if (!l) return <Empty>Materi tidak ditemukan.</Empty>
  const day = paths.findIndex((d) => d[l.cat].includes(l.index)) + 1
  const done = s.done.includes('l:' + id)
  const options = l.index % 2 ? [l.trap, l.example] : [l.example, l.trap]
  return (
    <article className="panel pad stack article">
      <Link href="/materials" className="inline">
        ← {categories[l.cat]} / {l.topic}
      </Link>
      <div>
        <small>5 menit · Hari {day}</small>
        <h1>{l.title}</h1>
      </div>
      <p>
        Tujuan belajar —{' '}
        {['Tafsirkan maksud penutur', 'Pilih pola kalimat yang tepat', 'Temukan jawaban berbasis teks'][l.cat]}{' '}
        dengan menerapkan {l.title.toLowerCase()}.
      </p>
      <h2>Strategi</h2>
      <p>{l.rule}</p>
      <VideoLesson lessonId={id} />
      <h2>Cek pemahaman</h2>
      <p>Pilih contoh atau penafsiran yang sesuai dengan aturan tadi.</p>
      {options.map((x) => (
        <button
          key={x}
          onClick={() => pick(x)}
          className={'option ' + (choice === x ? (choice === l.example ? 'right' : 'wrong') : '')}
        >
          {x}
        </button>
      ))}
      {choice && (
        <div className="notice">
          {choice === l.example ? 'Tepat.' : 'Periksa lagi.'} {l.rule}
        </div>
      )}
      <details>
        <summary>Contoh dan jebakan</summary>
        <p className="good">✓ {l.example}</p>
        <p className="bad">✗ {l.trap}</p>
      </details>
      <div className="row wrap">
        <Button onClick={() => start('lesson:' + id, day)}>Latihan terkait</Button>
        <Button variant="outline" onClick={() => send({ op: 'complete', id })}>
          {done ? '✓ Selesai' : 'Tandai selesai'}
        </Button>
        <Button variant="outline" onClick={() => send({ op: 'save', id })}>
          <Bookmark />
          {s.saved.includes(id) ? 'Hapus simpanan' : 'Simpan'}
        </Button>
      </div>
      <h3>Materi terkait</h3>
      {lessons
        .filter((x) => x.topic === l.topic && x.id !== id)
        .slice(0, 3)
        .map((x) => (
          <Link className="inline" key={x.id} href={'/materials/' + x.id}>
            {x.title} →
          </Link>
        ))}
      <Action outline href={'/learning/day/' + day}>
        Jadwal hari {day}
      </Action>
    </article>
  )
}
