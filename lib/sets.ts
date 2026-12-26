import { bank, byId } from '@/content/bank'
import { lesson } from '@/content/lessons'
import { paths, mock } from '@/content/catalog'
import { errors, ranking, taskById, type State } from './model'
export function select(s: State, source: string, day: number) {
  const t = taskById(source)
  const form = t && mock(day) && t.cat < 3 && !t.i ? (day === 4 ? 1 : 2) : 0
  if (form) return { form, ids: bank.filter((q) => q.form === form).map((q) => q.id) }
  const missed = errors(s)
  if (source === 'review' || (t?.cat === 3 && t.i === 1)) return { form, ids: missed.slice(0, 20) }
  if (source.startsWith('q:')) {
    const id = source.slice(2)
    return { form, ids: s.attempts.some((a) => a.id === id) ? [id] : [] }
  }
  const target = source.startsWith('lesson:') ? source.slice(7) : undefined
  const cat = target ? lesson(target)?.cat : t?.cat
  const weak = ranking(s, cat === 3 ? undefined : cat)
    .filter((x) => isFinite(x.rank))
    .map((x) => x.skill)
  const focus = target
    ? [target]
    : cat === 3
      ? missed.map((id) => byId.get(id)!.skill)
      : (paths[day - 1][cat ?? 0]?.map((i) => cat + '-' + i) ?? [])
  if (!target && (day >= 4 || cat === 3)) focus.unshift(...weak.slice(0, 3))
  const used = new Set(s.attempts.map((a) => a.id))
  const cost = (q: (typeof bank)[number]) => {
    const index = focus.indexOf(q.skill)
    const related = focus.some((id) => lesson(id)?.topic === lesson(q.skill).topic)
    return (
      (index >= 0 ? index : related ? 25 : 50) +
      (used.has(q.id) ? (target ? 8 : 35) : 0) +
      (missed.includes(q.id) ? 60 : 0)
    )
  }
  const items = bank.filter((q) => !q.form && (cat === 3 || q.cat === cat)).sort((a, b) => cost(a) - cost(b))
  const count = target ? 3 : t?.i === 1 && cat !== 3 ? 3 : cat === 3 ? 10 : cat === 2 ? 20 : 15
  const chosen = items.slice(0, count)
  const groups = [...new Set(chosen.map((q) => q.group))]
  return { form, ids: groups.flatMap((group) => chosen.filter((q) => q.group === group).map((q) => q.id)) }
}
