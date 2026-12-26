'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      Halaman gagal dimuat. <button onClick={reset}>Coba lagi</button>
    </div>
  )
}
