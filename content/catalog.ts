export const categories = ['Listening', 'Structure', 'Reading', 'Mistake Review']
export const topics = [
  [
    'Listening Fundamentals',
    'Part A · Short Conversations',
    'Part B · Longer Conversations',
    'Part C · Talks and Lectures',
  ],
  [
    'Sentence Fundamentals',
    'Verb and Grammar Rules',
    'Clauses and Sentence Patterns',
    'Written Expression',
    'TOEFL Grammar Strategies',
  ],
  ['Reading Fundamentals', 'Question Types', 'Academic Vocabulary', 'Reading Strategies'],
]
export const themes = [
  'Diagnostik dan fondasi',
  'Keterampilan inti',
  'Pendalaman konsep',
  'Simulasi lengkap 1',
  'Perbaikan kelemahan',
  'Simulasi lengkap 2',
  'Persiapan akhir',
]
export const objectives = [
  [
    'Kenali kata kunci dan parafrasa',
    'Temukan subjek dan predikat',
    'Bedakan gagasan utama dan detail',
    'Petakan akurasi awal dan catat kendala',
  ],
  [
    'Tafsirkan sinonim dan negasi',
    'Pilih tense dan bentuk pasif',
    'Buktikan detail dan arti kata',
    'Ulangi kesalahan diagnostik',
  ],
  [
    'Pahami maksud dan idiom',
    'Hubungkan klausa secara paralel',
    'Simpulkan makna dan rujukan',
    'Latih ulang konsep yang sering keliru',
  ],
  [
    'Uji pemahaman percakapan',
    'Uji ketepatan pola kalimat',
    'Uji kecepatan membaca',
    'Urutkan prioritas perbaikan',
  ],
  [
    'Telusuri detail kuliah dan dialog',
    'Kuasai inversi dan reduksi',
    'Perkuat inferensi dan kosakata',
    'Uji konsep lemah dengan soal lain',
  ],
  [
    'Pertajam fokus saat menyimak',
    'Kurangi kesalahan tata bahasa',
    'Jaga ritme per bacaan',
    'Bandingkan hasil dan pemakaian waktu',
  ],
  [
    'Waspadai pengecoh bunyi',
    'Tinjau pola yang masih sulit',
    'Terapkan strategi waktu',
    'Nilai kesiapan dan baca ulang catatan',
  ],
]
export const paths = [
  [
    [3, 5, 0, 1, 2],
    [0, 1, 2, 3, 4, 5],
    [0, 1, 4, 5],
  ],
  [
    [5, 6, 7, 4],
    [5, 6, 9, 7, 8],
    [5, 6, 7, 17, 13],
  ],
  [
    [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    [12, 13, 14, 15, 16, 17, 20],
    [8, 9, 10, 12, 14, 15],
  ],
  [
    [18, 19, 20],
    [23, 24, 25, 26, 27],
    [2, 3, 11],
  ],
  [
    [16, 17, 18, 19, 20, 21, 22],
    [18, 19, 21, 22, 28, 10, 11],
    [7, 9, 16, 18],
  ],
  [
    [13, 14, 15],
    [29, 30, 31, 32, 33],
    [17, 18, 19],
  ],
  [
    [4, 8, 10, 20, 22],
    [5, 19, 27, 32, 33],
    [4, 7, 12, 19],
  ],
]
export const mock = (day: number) => day === 4 || day === 6
export function tasks(day: number, cat: number, light = false) {
  const exam = mock(day) && cat < 3
  const names =
    cat === 3
      ? ['Analisis kesalahan', 'Jawab ulang', 'Latihan sejenis', 'Refleksi harian']
      : exam
        ? ['Simulasi lengkap', 'Analisis jawaban', 'Penguatan konsep', 'Latihan terarah']
        : [
            'Pelajari strategi',
            'Contoh terpandu',
            day === 1 ? 'Latihan diagnostik' : cat === 2 ? 'Latihan berwaktu' : 'Latihan aktif',
            'Tinjau jawaban',
          ]
  const mins =
    cat === 3
      ? [15, 25, 15, 5]
      : exam
        ? [
            [35, 20, 15, 20],
            [25, 20, 20, 25],
            [55, 10, 10, 15],
          ][cat]
        : [
            [20, 15, 35, 20],
            [25, 15, 35, 15],
            [20, 15, 40, 15],
          ][cat]
  return names.map((name, i) => ({
    id: [day, cat, i].join('-'),
    name,
    min: light && day === 7 ? Math.ceil(mins[i] / 2) : mins[i],
    day,
    cat,
    i,
  }))
}
export const dayTasks = (day: number, light = false) => categories.flatMap((_, cat) => tasks(day, cat, light))
