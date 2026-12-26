import { useStudy } from './context'
import { Button } from './ui/button'

type Video = { youtube: string; title: string; objective: string; minutes: number }
// Only add videos after confirming the exact ID and embedding permission.
const videos: Record<string, Video> = {}
export function VideoLesson({ lessonId }: { lessonId: string }) {
  const { state, send } = useStudy()
  const video = videos[lessonId]
  if (!video) return null
  const { title, minutes, objective, youtube } = video
  const id = 'video:' + lessonId
  return (
    <section className="stack">
      <h3>
        {title} · {minutes} menit
      </h3>
      <p>{objective}</p>
      <iframe
        className="w-full aspect-video"
        loading="lazy"
        allowFullScreen
        title={title}
        src={'https://www.youtube-nocookie.com/embed/' + youtube}
      />
      <a href={'https://www.youtube.com/watch?v=' + youtube} target="_blank" rel="noreferrer">
        Buka di YouTube
      </a>
      <Button variant="outline" onClick={() => send({ op: 'complete', id })}>
        {state.done.includes('l:' + id) ? 'Video selesai' : 'Tandai video selesai'}
      </Button>
    </section>
  )
}
