# TOEFL 500

Program pribadi untuk latihan TOEFL ITP Level 1 selama tujuh hari. Aplikasi ini dikembangkan secara independen dan bukan produk resmi ETS. Hasil berupa skor mentah dan akurasi. Tidak ada tabel konversi resmi untuk soal yang dibuat di sini.

## Menjalankan di komputer sendiri

Gunakan Node.js 22.13+ atau 24 dan npm. Dari root proyek jalankan perintah berikut.

```powershell
npm ci
npm run dev -- --hostname 127.0.0.1
```

Buka [aplikasi lokal](http://127.0.0.1:3000). Tanpa variabel Supabase, server menyimpan progres di `.local/<id>.json` dengan ID acak dalam cookie HttpOnly per profil browser. Pertahankan alamat host dan cookie yang sama untuk melanjutkan. Jangan gunakan penyimpanan file ini pada hosting publik. Di Vercel mode lokal mati otomatis. Riwayat lokal tidak dipindahkan otomatis ke akun Supabase.

Isi profil dan tanggal ujian. Dari Dashboard buka Learning, hari 1, lalu Latihan diagnostik. Aktivitas strategi dan contoh juga bisa dibuka langsung. Masing-masing hari berisi 16 tugas dengan total standar 330 menit. Target pribadi di Pengaturan menjadi pembanding waktu. Opsi ringan mempersingkat hari ketujuh.

- Dashboard menghitung status dari aktivitas dan jawaban tersimpan. Grafik mengelompokkan waktu menurut hari kurikulum. Kartu waktu hari ini mengikuti tanggal zona waktu profil.
- Materials mengelompokkan 77 materi. Gunakan pencarian, cek pemahaman, simpan, dan buka latihan terkait.
- Learning memuat jadwal, refleksi, simulasi di hari 4 dan 6, serta bank kesalahan. Selesaikan atau akhiri sesi terbuka sebelum berpindah ke set lain.
- Timer sesi menyinkronkan waktu setiap 10 detik. Aktivitas reguler dijeda setelah tiga menit tanpa interaksi. Jeda sinkronisasi lebih dari 25 detik tidak dihitung. Tenggat ujian berjalan terus di server. Jika browser ditutup, status kedaluwarsa diproses pada permintaan berikutnya.
- Kesalahan dijadwalkan ulang setelah 1, 2, lalu 4 hari, dibatasi tanggal ujian. Soal tuntas setelah tiga ulasan benar yang jatuh tempo. Label kekuatan subtopik memerlukan tiga upaya dengan sedikitnya dua soal berbeda.

## Struktur

| Lokasi | Isi |
| --- | --- |
| app | Next.js App Router, API sesi, konfirmasi email dan CSS adaptasi portal Wero |
| components | Dashboard, Materials, Learning, kuis, pemutar, laporan dan kontrol gaya shadcn/ui |
| lib | Validasi, akun, progres, pemilihan soal, timer, penilaian dan analitik |
| content | Kurikulum, strategi, 175 soal reguler, dua simulasi masing-masing 140 soal |
| audio | 105 rekaman WAV untuk 90 dialog pendek dan 15 kelompok dialog panjang atau ceramah |
| supabase/migrations | Skema, izin, RLS dan view PostgreSQL |
| scripts | Seed, validasi isi, PGlite, Playwright dan pembuatan suara |

## Supabase

1. Salin `.env.example` menjadi `.env.local` jika belum ada. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dan `SUPABASE_SERVICE_ROLE_KEY`. Variabel terakhir menerima secret key Supabase dan hanya digunakan di server serta skrip seed.
2. Untuk menjalankan `npm run migrate`, isi `SUPABASE_DB_PASSWORD` di komputer lokal. Jika jaringan tidak mendukung koneksi langsung, isi juga `SUPABASE_POOLER_HOST` dengan hostname Session Pooler dari menu Connect. Alternatifnya, jalankan `supabase/migrations/001_bootcamp.sql` di SQL Editor. Migrasi memeriksa konflik nama tabel dan memakai skema auth serta role bawaan Supabase di PostgreSQL 15+.
3. Jalankan `npm run seed`. Skrip melakukan upsert dengan ID tetap. Mulai ulang aplikasi setelah mengubah environment.
4. Aktifkan provider Email dan Password. Atur Site URL ke domain aplikasi. Di Redirect URLs tambahkan `http://127.0.0.1:3000/auth/confirm` serta URL produksi dengan path yang sama. Sesuaikan port bila perlu. Gunakan browser yang sama untuk membuka tautan konfirmasi PKCE.
5. Uji registrasi dan masuk melalui `/login`. Buat dua akun berbeda, kerjakan satu latihan dan pastikan catatan terpisah. Uji lokal PGlite tidak mencakup email atau gateway Supabase.

Katalog relasional menyimpan hari, aktivitas, kategori, topik, materi, stimulus, paket, soal, dan kunci. Tabel profiles terhubung ke auth.users. Progres per akun memakai satu dokumen JSONB berversi agar jawaban, timer, jadwal ulasan dan progres diperbarui bersama. View question_attempts, exam_sessions dan mistake_bank mewarisi RLS pengguna. Hanya server menulis progres setelah memeriksa identitas. Pembaruan bersamaan memakai pemeriksaan versi. Muat ulang bila ada konflik.

Sumber konten runtime adalah modul TypeScript di server. Seed menyalin katalog ke PostgreSQL untuk inspeksi dan pengembangan. Edit konten melalui source lalu build dan seed ulang. Perubahan langsung di tabel katalog tidak menimpa soal aplikasi. Versi ini ditujukan untuk satu program pribadi per akun.

## Konten dan audio

- Tambahkan materi di `content/rules.ts` dengan format grup, judul, strategi, contoh dan jebakan dipisahkan tanda pipa. Tambahkan indeksnya ke `paths` dalam `content/catalog.ts`. Pertahankan ID dan urutan konten lama untuk menjaga riwayat.
- Gunakan `make` dari `content/question.ts` dengan empat pilihan, jawaban benar di urutan pertama, alasan dan tiga penjelasan distraktor. Pilihan diacak deterministik. Untuk Written Expression, tentukan segmen serta kunci sesuai urutan kalimat. Pertahankan pemisahan form 0, 1 dan 2. Sesuaikan pengujian jumlah jika bank latihan diperbesar.
- Dialog dan ceramah berada di `content/dialogs.ts` dan `content/talks.ts`. Ganti rekaman dengan WAV bernama sesuai group di folder audio. Untuk membuat ulang semua rekaman dengan Windows Speech, jalankan `npx tsx scripts/voices.ts` lalu `powershell -File scripts/voices.ps1` pada Windows dengan dua suara Inggris. Browser memakai SpeechSynthesis bila aset tidak ditemukan. Pemutaran simulasi dibatasi satu kali lewat API.
- Untuk video opsional isilah pemetaan videos pada `components/video.tsx` berdasarkan ID materi. Masukkan youtube, title, objective, minutes setelah memastikan video relevan dan boleh disematkan. Versi awal menggunakan materi teks dan audio tanpa video eksternal.

## Verifikasi dan deployment

```powershell
npm run check
npm run lint
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3050
```

Di terminal kedua jalankan `npm run browser` untuk menguji mode lokal dengan Microsoft Edge terpasang. Playwright menyimpan bukti ke `.local`. Tes mengirim bagian simulasi lebih awal. Tes mesin memajukan jam untuk memeriksa kedaluwarsa. Pemeriksaan otomatis tidak menilai semua nuansa bahasa atau kesetaraan tingkat kesulitan dengan ujian resmi.

Untuk Vercel, impor repo sebagai proyek Next.js dengan root folder ini. Tambahkan ketiga variabel Supabase pada environment tujuan, jalankan migrasi dan seed, lalu deploy dengan build command `npm run build`. Tambahkan domain dan redirect produksi di Supabase. Coba login, audio dan penyimpanan progres setelah deploy.
