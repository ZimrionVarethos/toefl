import { categories, dayTasks, paths, themes, objectives, topics } from '../content/catalog'
import { lessons } from '../content/lessons'
import { bank } from '../content/bank'
const resources = bank
  .filter((q) => q.audio || q.passage)
  .map((q) => ({
    id: q.group,
    passage: q.passage ?? null,
    transcript: q.audio ?? null,
    recording: q.audio ? q.group + '.wav' : null,
  }))
export const tables = {
  categories: categories.map((title, id) => ({ id, title })),
  learning_days: themes.map((theme, i) => ({ id: i + 1, theme, objectives: objectives[i] })),
  topics: topics.flatMap((group, category_id) =>
    group.map((title, i) => ({ id: category_id + '-' + i, category_id, title })),
  ),
  lessons: lessons.map(({ id, cat, topic, title, rule, example, trap }) => ({
    id,
    topic_id: cat + '-' + topics[cat].indexOf(topic),
    title,
    rule,
    example,
    trap,
  })),
  learning_activities: themes.flatMap((_, i) =>
    dayTasks(i + 1).map((t) => ({
      id: t.id,
      day_id: t.day,
      category_id: t.cat,
      name: t.name,
      minutes: t.min,
      lesson_ids: paths[i][t.cat]?.map((j) => t.cat + '-' + j) ?? [],
    })),
  ),
  stimuli: [...new Map(resources.map((r) => [r.id, r])).values()],
  practice_sets: ['Reguler', 'Simulasi 1', 'Simulasi 2'].map((name, id) => ({ name, id })),
  questions: bank.map((q, position) => ({
    id: q.id,
    position,
    set_id: q.form,
    lesson_id: q.skill,
    stimulus_id: q.audio || q.passage ? q.group : null,
    prompt: q.text,
    options: q.choices,
    segments: q.segments ?? null,
    difficulty: q.level,
    seconds: q.seconds,
  })),
  question_answer_keys: bank.map((q) => ({ id: q.id, correct: q.key, explanations: q.why })),
}
