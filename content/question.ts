export type Question = {
  id: string
  form: number
  cat: number
  skill: string
  group: string
  text: string
  choices: string[]
  key: number
  why: string[]
  level: string
  seconds: number
  passage?: string
  audio?: string
  segments?: string[]
}
export type PublicQuestion = Omit<Question, 'key' | 'why' | 'audio'> & { sound?: boolean }
export function make(
  form: number,
  cat: number,
  index: number,
  skill: number,
  text: string,
  options: string[],
  reason: string,
  errors: string[],
  extra: Partial<Question> = {},
): Question {
  const id = [form, cat, index].join('.')
  const order = [0, 1, 2, 3]
  let n = (index + 13) * (form + 7) * (cat + 11) * 7919
  for (let i = 3; i > 0; i--) {
    n = (n * 16807) % 2147483647
    const j = n % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const sorted = extra.segments ? [0, 1, 2, 3] : order
  return {
    id,
    form,
    cat,
    group: id,
    skill: cat + '-' + skill,
    text,
    choices: sorted.map((i) => options[i]),
    key: sorted.indexOf(0),
    why: sorted.map((i) => [reason, ...errors][i]),
    level: form ? 'Menengah' : index < 15 ? 'Dasar' : 'Menengah',
    seconds: [42, 38, 66][cat],
    ...extra,
  }
}
