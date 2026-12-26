import '@fontsource-variable/dm-sans'
import './globals.css'
import { Shell } from '@/components/shell'
export const metadata = {
  title: 'TOEFL 500 · Program Intensif',
  description: 'Latihan TOEFL ITP selama tujuh hari.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
