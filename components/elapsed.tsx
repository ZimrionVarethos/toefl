import { useEffect, useState } from 'react'
import { clock } from '@/lib/model'
import { useStudy } from './context'
export function Elapsed({ id }: { id: string }) {
  const { state: s } = useStudy()
  const [now, set] = useState(0)
  const running = s.active === id
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => set(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [running])
  const live = running ? Math.max(0, Math.min(25, Math.floor((now - s.tick) / 1000))) : 0
  return <b className="tabular-nums">{clock((s.seconds[id] ?? 0) + live)}</b>
}
