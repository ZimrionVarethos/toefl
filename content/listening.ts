import { listeningFollowups } from './analysis-questions'
import { make } from './question'
import { dialogs } from './dialogs'
import { talks, cues } from './talks'
const short = dialogs.split('\n').map((line, i) => {
  const [s, a, b, right, x, y, z, r] = line.split('|')
  const text =
    +s === 12
      ? 'Where does the conversation most likely take place?'
      : +s === 8
        ? 'What does the second speaker suggest?'
        : 'What can be understood from the conversation?'
  return make(
    Math.floor(i / 30),
    0,
    i,
    +s,
    text,
    [right, x, y, z],
    r,
    [x, y, z].map((v) => '“' + v + '” tidak didukung oleh respons “' + b + '”. ' + r),
    { audio: a + ' / ' + b },
  )
})
const rows = talks.split('\n').map((row) => row.split('|'))
const longer = rows.flatMap(([audio, title, a, b, c, d], i) => {
  const group = 'L' + i
  const [one, two] = cues.split('\n')[i].split('|')
  const chat = i % 5 < 2
  const [question, right, x, y, z, why] = listeningFollowups.split('\n')[i].split('|')
  const evidence = (term: string) =>
    audio
      .split(chat ? ' / ' : '. ')
      .find((line) => line.toLowerCase().includes(term.toLowerCase().replace(/^(an?|the) /, ''))) ?? audio
  const titles = [1, 2, 3].map((j) => rows[(i + j * 3) % rows.length][1])
  const prompts = [
    [chat ? 13 : 18, 'What is the main topic?', title, ...titles],
    [chat ? 15 : 19, one, a, c, d, b],
    [chat ? 17 : 21, two, b, d, a, c],
    [chat ? (i % 5 ? 14 : 16) : i % 5 === 2 ? 22 : 20, question, right, x, y, z],
  ] as const
  return prompts.map(([s, text, ...options], j) => {
    const r = [
      'Pokok pembicaraan dirangkum oleh ' +
        title +
        '. Perhatikan pembuka “' +
        audio.split(chat ? ' / ' : '. ')[0] +
        '”.',
      'Bukti untuk ' + a + ' terdapat pada “' + evidence(a) + '”.',
      'Rekaman mendukung ' + b + '. “' + evidence(b) + '”',
      why,
    ][j]
    return make(
      Math.floor(i / 5),
      0,
      100 + i * 4 + j,
      s,
      text,
      options,
      r,
      options.slice(1).map((v) => '“' + v + '” tidak menjawab fokus pertanyaan. ' + r),
      { audio, group },
    )
  })
})
export const listeningBank = short.concat(longer)
