import { topics } from './catalog'
import { listening, structure, reading } from './rules'
export const lessons = [listening, structure, reading].flatMap((rows, cat) =>
  rows
    .trim()
    .split('\n')
    .map((row, index) => {
      const [group, title, rule, example, trap] = row.split('|')
      return { id: cat + '-' + index, cat, index, topic: topics[cat][+group], title, rule, example, trap }
    }),
)
export const lesson = (id: string) => lessons.find((x) => x.id === id)!
