import { auth } from '@/lib/account'
import { NextResponse } from 'next/server'
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get('code')
  if (code) await (await auth()).auth.exchangeCodeForSession(code)
  return NextResponse.redirect(new URL('/dashboard', req.url))
}
