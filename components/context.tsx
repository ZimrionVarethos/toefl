'use client'
import { createContext, useContext } from 'react'
import type { View } from '@/lib/model'
import type { Cmd } from '@/lib/engine'
import { Button } from './ui/button'
import Link from 'next/link'
type Request = Cmd | { op: 'login' | 'register' | 'logout'; email?: string; password?: string }
export type Send = (c: Request) => Promise<View | undefined>
export const Context = createContext<
  (View & { send: Send; go: (url: string) => void; start: (id: string, day?: number) => void }) | null
>(null)
export const useStudy = () => useContext(Context)!
export function Action({
  href,
  children,
  outline = false,
}: {
  href: string
  children: React.ReactNode
  outline?: boolean
}) {
  return (
    <Button asChild variant={outline ? 'outline' : 'default'}>
      <Link href={href}>{children}</Link>
    </Button>
  )
}
export function Bar({ value }: { value: number }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={value} aria-label="Progres">
      <div style={{ width: Math.min(100, value) + '%' }} />
    </div>
  )
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="empty">{children}</p>
}
