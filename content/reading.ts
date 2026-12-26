import { analysisQuestions } from './analysis-questions'
import { make } from './question'
import { studies } from './studies'
const strategy = [
  '2|What is the main function of paragraph 2?|To describe the experimental groups|To report damage to leaves|To recommend a new tree species|To explain the cost of watering|Kelompok dengan peneduh dan tanpa peneduh dijelaskan di sini.|Hasil muncul di paragraf ketiga.|Rekomendasi spesies tidak diberikan.|Biaya air tidak dibahas.',
  '11|Which term best describes the author’s tone?|Cautious|Mocking|Angry|Triumphant|Penulis meminta pengulangan sebelum memberi saran umum.|Tidak ada ejekan.|Tidak ada protes emosional.|Hasil belum digeneralisasi.',
  '14|How does the prefix in “untreated” affect the meaning of “treated”?|It negates it.|It signals repetition.|It indicates a location.|It intensifies it.|Un- menandai permukaan yang tidak diberi perlakuan.|Pengulangan biasanya memakai re-.|Awalan ini tidak menunjukkan tempat.|Tidak ada perubahan derajat.',
  '15|What does “data” in the last paragraph refer to?|Recorded visitor behavior|Museum admission rules|An exhibit catalog|A proposal for a new building|Data adalah pengamatan yang dicatat, yaitu durasi kunjungan.|Peraturan bukan hasil observasi.|Katalog tidak digunakan.|Rencana gedung tidak dibahas.',
  '16|Where should a reader look for the measured effect of compost?|Paragraph 3|Paragraph 1|Paragraph 2|Paragraph 4|Paragraf ketiga menyatakan perubahan kelembapan.|Pembuka berisi masalah.|Paragraf kedua memaparkan metode.|Penutup menafsirkan hasil.',
]
const skills = [[4, 0, 3], [1, 5, 17], [8], [6, 18], [7, 13, 12], [9], [10], [9, 10, 17], [17, 5], [19, 5]]
export const readingBank = studies.split('\n').flatMap((row, k) => {
  const [title, intro, units, test, control, result, method, limit, claim, other, word, syn] = row.split('|')
  const form = k < 6 ? 0 : k < 11 ? 1 : 2
  const group = 'R' + k
  const subject = units[0].toUpperCase() + units.slice(1)
  const design = [
    `The researchers selected several ${units}. They were divided into two groups of equal size. The first group was assigned to a condition involving ${test}. For comparison, the second group experienced ${control}. The team tried to keep other conditions similar.`,
    `${subject} were central to the investigation. They were split into two sets. One set served as a reference, with ${control}. In the other, the researchers introduced ${test}. An assistant checked that both sets were observed for an equal length of time.`,
    `To explore the question, a team chose comparable ${units}. They were assigned to either a trial or a comparison group. The trial involved ${test}, whereas the comparison involved ${control}. A written procedure helped observers apply the same rules to both groups.`,
  ][k % 3]
  const observation = `By ${method}, observers found ${result} in the trial with ${test}. A second observer checked the records independently. Both described the difference as ${word}.`
  const discussion = [
    `This pattern suggests that ${claim}. However, the evidence comes from ${limit}. The authors warned against treating the finding as universal. A follow-up project would need a broader range of conditions.`,
    `Can the finding be applied elsewhere? The data suggest that ${claim}, but the study covered only ${limit}. Before issuing general advice, the team would like to repeat the comparison in other settings.`,
  ][k % 2]
  const passage = [intro, design, observation, discussion].join('\n\n')
  const rows = [
    [
      'Which title best represents the passage?',
      title,
      other,
      'The history of field observation',
      'How to publish a study',
      'Judul ini mencakup perlakuan dan hasil yang diukur.',
      'Faktor ini tidak diuji.',
      'Tidak ada kronologi perkembangan riset.',
      'Publikasi bukan fokus teks.',
    ],
    [
      'What did the researchers introduce in the trial group?',
      test,
      control,
      other,
      limit,
      'Kelompok uji mendapat ' + test + '.',
      'Ini kondisi pembanding.',
      'Variabel ini tidak diuji.',
      'Ini batas cakupan penelitian.',
    ],
    [
      'What does “They” in paragraph 2 refer to?',
      units,
      'the researchers',
      'the observations',
      'the conditions',
      'Yang dibagi dalam dua kelompok ialah ' + units + '.',
      'Peneliti melakukan pembagian.',
      'Data pengamatan baru diperoleh kemudian.',
      'Kondisi diberikan kepada kelompok.',
    ],
    [
      'All of the following are mentioned EXCEPT',
      other,
      units,
      control,
      method,
      'Tidak ada bukti tentang ' + other + '.',
      'Paragraf kedua menyebut objek ini.',
      'Kondisi pembanding disebut langsung.',
      'Paragraf ketiga menjelaskan pengukuran ini.',
    ],
    [
      'The word “' + word + '” is closest in meaning to',
      syn,
      'unrelated',
      'inaccurate',
      'imaginary',
      'Dalam konteks perbedaan yang diamati, ' + word + ' sepadan dengan ' + syn + '.',
      'Tidak terkait menggambarkan relasi dua hal.',
      'Tidak akurat menilai mutu data.',
      'Khayalan bertentangan dengan hasil observasi.',
    ],
    [
      'Which inference is best supported?',
      claim,
      'the finding holds in every setting',
      'the two groups had identical outcomes',
      'the comparison group was never observed',
      'Temuan ' + result + ' mendukung kemungkinan ini.',
      'Generalisasi dibatasi oleh ' + limit + '.',
      'Pengamat justru melaporkan perbedaan.',
      'Kedua kelompok dibandingkan.',
    ],
    [
      'Why does the author mention ' + limit + '?',
      'To limit what can be concluded about ' + title.toLowerCase(),
      'To present ' + test + ' as a proven solution',
      'To dispute the observation of ' + result,
      'To explain the technique of ' + method,
      'Cakupan sempit membatasi penerapan hasil.',
      'Perlakuannya adalah ' + test + '.',
      'Penulis masih menerima bukti lokal.',
      'Metode dijelaskan di paragraf sebelumnya.',
    ],
    analysisQuestions.split('\n')[k].split('|'),
    [
      'What did the observers do to collect evidence?',
      method,
      'estimating purchase prices',
      'interviewing the authors',
      'reviewing earlier publications',
      'Setelah By, penulis menjelaskan cara memperoleh bukti melalui ' + method + '.',
      'Biaya tidak diukur.',
      'Wawancara penulis tidak dilaporkan.',
      'Pengamatan langsung digunakan.',
    ],
    [
      'Which finding was reported for the trial condition?',
      result,
      'no detectable change',
      'a disagreement between observers',
      'a reduction in research costs',
      'Paragraf ketiga mengaitkan ' + test + ' dengan ' + result + '.',
      'Ada perubahan yang tercatat.',
      'Kedua pengamat sepakat.',
      'Biaya tidak diteliti.',
    ],
  ]
  const focus = skills.map((ids) => ids[k % ids.length])
  if (k < 5) {
    const [skill, ...question] = strategy[k].split('|')
    rows[8] = question
    focus[8] = +skill
  }
  return rows.map(([text, a, b, c, d, r, ...errors], i) =>
    make(form, 2, k * 10 + i, focus[i], text, [a, b, c, d], r, errors, { group, passage }),
  )
})
