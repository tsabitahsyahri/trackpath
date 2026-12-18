# Panduan integrasi frontend ke backend TrackPath

Alamat produksi (Vercel, akun ZannEga): frontend `https://trackpath-mu.vercel.app`, backend `https://trackpath-api.vercel.app` (dokumentasi interaktif: `/docs`).
Halaman diagnostik koneksi: `https://trackpath-mu.vercel.app/status`.

## Menyiapkan
1. `cd frontend && npm ci`
2. Salin `frontend/.env.example` menjadi `frontend/.env`, isi `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`), dan `VITE_API_BASE_URL` (`http://localhost:8000` untuk backend lokal, atau alamat produksi di atas). Minta nilainya ke Ega lewat pesan pribadi.
3. **Jangan pernah** memakai secret key (`sb_secret_...`) di frontend. Halaman `/status` menandai merah bila `VITE_SUPABASE_PUBLISHABLE_KEY` berisi secret key.
4. `npm run dev`, lalu buka `/status`. Semua lampu hijau berarti variabel, backend, CORS, dan Supabase Auth tersambung. Bagian "Uji menyeluruh" menguji login akun demo dan satu panggilan prediksi.

Klien siap pakai ada di `frontend/src/lib/api.ts`: `getSupabase()`, `predictStudyProgram`, `recommendUniversities`, `analyzeSkillGap`, beserta tipe respons. Variabel `VITE_*` dibaca saat build; setelah mengubahnya di Vercel, deploy ulang.

## Yang perlu diganti dari data simulasi
| Bagian | Ganti dengan |
|---|---|
| Login dan registrasi | `supabase.auth.signInWithPassword`; daftar lewat `supabase.auth.signUp` dengan `options.data = { consent: "true", ... }` (database menolak tanpa `consent`). Role admin tidak dapat dipilih dari frontend. Guru BK baru berstatus `pending` sampai disetujui. |
| Data akademik, profil, ekskul, level skill | Baca dan tulis tabel `students`, `grades`, `activities`, `skill_levels` lewat supabase-js. RLS yang menjaga akses. Skema: `database/migrations/001_schema.sql`. |
| MajorPrediction | `predictStudyProgram(userId)` |
| University | `recommendUniversities(userId)` |
| Skills / Career | `analyzeSkillGap(userId, careerId)` |
| Halaman Guru BK | Sama, dengan id siswa yang dipilih. Backend membalas 403 bila siswa bukan dari sekolah Guru BK yang sudah `approved`. |

## Respons `POST /predict/study-program`
- `recommended`: 1 sampai 3 klaster berpita Sangat cocok, Cocok, atau Cukup cocok, urut probabilitas.
- `uncertain`: `true` bila tidak ada klaster berpita positif; `recommended` lalu berisi peringkat 1 saja. Tampilkan pesan lembut seperti "Data belum cukup untuk rekomendasi yang yakin".
- `all_clusters`: 9 klaster beserta pitanya (halaman detail).
- `near_tie`, `low_data` (kurang dari 3 semester), `semesters_used`, `model_version`, `provenance` (`SYNTHETIC`), `disclaimer`.

## Aturan tampilan
- Tampilkan **pita**, bukan persen. Jangan menyebut probabilitas sebagai peluang diterima.
- Pita Kurang cocok dan Tidak cocok: warna netral dan bahasa lunak, tidak merah, tidak memblokir. Label sebenarnya jatuh di pita ini sekitar 17%.
- `near_tie = true`: beri catatan bahwa dua teratas sangat berdekatan. `low_data = true`: beri peringatan data kurang.
- Teks `disclaimer` dari respons **wajib** tampil di setiap hasil. Semua hasil berasal dari model data sintetis.
- Skor kemiripan universitas hanya untuk mengurutkan, bukan peluang diterima.

## Kode status
`401` belum login atau token kedaluwarsa · `403` tidak berhak mengakses siswa itu · `422` data belum lengkap (mis. belum ada nilai) · `503` backend belum siap.

## Akun demo
`siswa01` sampai `siswa28@demo.example.com`, `bk01@demo.example.com` (sekolah A), `bk02@demo.example.com` (sekolah B). Kata sandi dari Ega.

## Mode live vs demo (frontend)
- **Live** (default bila `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` terisi): login memakai Supabase Auth; peran dan status diambil dari tabel `profiles`/`counselors`. Halaman siswa yang sudah live: Beranda, Data Akademik (nilai rapor per semester), Prediksi Program Studi, Rekomendasi Kampus, Target Karier, Analisis Skill Gap.
- **Demo** (`VITE_DEMO_MODE=true` atau env Supabase kosong): perilaku prototipe lama dengan data simulasi.
- Halaman Guru BK yang live: Dasbor (ringkasan sekolah, distribusi bidang), Direktori Siswa (filter, ekspor CSV), Detail Siswa (nilai, prediksi, program serupa, skill gap, catatan pendampingan), Profil. Data dibatasi RLS ke sekolah yang sama.
- Profil siswa live: nama, NISN, kelas, dan kegiatan ekstrakurikuler.
- Pendaftaran live: siswa dan Guru BK lewat `supabase.auth.signUp` (metadata sesuai trigger `handle_new_user`, `consent: "true"`). Sekolah dipilih dari tabel `schools`. Konfirmasi email mengikuti pengaturan Supabase Auth; akun Guru BK baru berstatus `pending` sampai disetujui admin (`review_counselor`).
- Admin: halaman persetujuan Guru BK (RPC `review_counselor`). Guru BK dapat mengoreksi nilai siswa (tercatat di `grade_change_log`).
- Mode live tidak menampilkan data contoh; teks statis hanya berupa penjelasan (deskripsi rumpun, arti pita, tautan situs resmi kampus).
- Belum ada: jadwal konseling (tidak ada tabelnya), halaman detail program.
- Kode: `src/lib/session.tsx` (sesi), `src/lib/useAsync.ts`, `src/pages/student/live/* dan src/pages/counselor/live/*`.
- Pemulihan kata sandi: `resetPasswordForEmail` (redirect ke origin aplikasi) lalu layar "Buat Kata Sandi Baru" saat event `PASSWORD_RECOVERY`. Pastikan URL aplikasi ada di Authentication → URL Configuration → Redirect URLs.
- Nilai rapor disimpan dengan insert/update/delete terpisah (bukan upsert) karena hak kolom `grades` hanya mengizinkan insert baris dan update `score`.
