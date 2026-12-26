import { useEffect, useRef, useState } from 'react'
import { Headphones, Play } from 'lucide-react'
import type { Item, Run } from '@/lib/model'
import { Button } from './ui/button'
import { Bar } from './context'

export function Player({ q, r }: { q: Item; r: Run }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [played, set] = useState(false)
  const [status, label] = useState('')
  const [progress, tick] = useState(0)
  const [speed, rate] = useState(1)
  const locked = r.form && (played || r.played.includes(q.group))
  useEffect(() => {
    const node = audio.current
    return () => {
      node?.pause()
      if (node?.src) URL.revokeObjectURL(node.src)
      window.speechSynthesis?.cancel()
    }
  }, [])
  function fail() {
    label('Audio tidak tersedia di perangkat ini.')
  }
  function speak(script: string) {
    const synth = window.speechSynthesis
    if (!synth) return fail()
    const voices = synth.getVoices().filter((v) => v.lang.startsWith('en'))
    const lines = script.split(' / ')
    lines.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line)
      u.lang = 'en-US'
      u.rate = speed
      if (voices.length) u.voice = voices[i % voices.length]
      u.onend = () => {
        tick(((i + 1) * 100) / lines.length)
        if (i === lines.length - 1) label('Selesai')
      }
      u.onerror = fail
      synth.speak(u)
    })
  }
  async function play() {
    const node = audio.current!
    label('Memuat…')
    try {
      if (!node.src) {
        const res = await fetch('/api/study', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ op: 'audio', id: q.id, run: r.id }),
        })
        if (res.headers.get('Content-Type')?.includes('json')) {
          const data = await res.json()
          if (!data.speech) return label(data.error ?? 'Audio tidak tersedia.')
          set(true)
          label('Memutar')
          return speak(data.speech)
        }
        node.src = URL.createObjectURL(await res.blob())
      }
      node.currentTime = 0
      node.playbackRate = speed
      await node.play()
      set(true)
      label('Memutar')
    } catch {
      fail()
    }
  }
  return (
    <div className="audio stack">
      <div className="between wrap">
        <b className="row">
          <Headphones />
          {r.form ? 'Satu kali putar' : 'Listening'}
        </b>
        {!r.form && (
          <select
            aria-label="Kecepatan"
            value={speed}
            onChange={(e) => {
              rate(+e.target.value)
              audio.current!.playbackRate = +e.target.value
            }}
          >
            {[0.75, 1, 1.25, 1.5].map((v) => (
              <option value={v} key={v}>
                {v}×
              </option>
            ))}
          </select>
        )}
        <Button onClick={play} disabled={!!locked || status === 'Memuat…' || status === 'Memutar'}>
          <Play />
          {played && !r.form ? 'Putar ulang' : 'Putar audio'}
        </Button>
      </div>
      <Bar value={progress} />
      <p role="status">
        {status || (locked ? 'Sudah diputar' : 'Gunakan headphone untuk mendengar lebih jelas.')}
      </p>
      <audio
        ref={audio}
        onEnded={() => label('Selesai')}
        onTimeUpdate={(e) => {
          const a = e.currentTarget
          tick(a.duration ? (a.currentTime * 100) / a.duration : 0)
        }}
      />
    </div>
  )
}
