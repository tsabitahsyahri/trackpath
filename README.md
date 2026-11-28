# TrackPath — Frontend Starter

Frontend demonstrasi TrackPath untuk Kelompok 11, Sistem Informasi Universitas Airlangga (2026). **Ini prototype dengan data sintetis, bukan sistem produksi atau model ML yang telah dijalankan.**

## Stack
React 19, Vite 6, React Router 7, CSS, lucide-react.

## Menjalankan

1. Install Node.js 20+.
2. `npm install`
3. `npm run dev`
4. Buka URL localhost yang ditampilkan Vite.
5. Sebelum demo produksi, jalankan `npm run build`.

## Routes

| Path | Halaman |
|---|---|
| `/` | Landing |
| `/pilih-peran` | Pilih peran |
| `/login` | Login demo |
| `/daftar/siswa` | Registrasi siswa |
| `/daftar/guru` | Pengajuan Guru BK |
| `/verifikasi` | Konfirmasi email demo |
| `/menunggu-verifikasi` | Status guru |
| `/siswa` | Dashboard siswa |
| `/siswa/profil` | Profil/ekstrakurikuler |
| `/siswa/akademik` | Input nilai |
| `/siswa/prediksi` | Prediksi prodi demo |
| `/siswa/universitas` | Rekomendasi kampus demo |
| `/siswa/karier` | Target karier |
| `/siswa/skill-gap` | Skill gap demo |
| `/guru` | Dashboard Guru BK |
| `/guru/siswa` | Monitoring siswa |
| `/guru/siswa/:id` | Detail siswa dan catatan BK |
| `/guru/siswa/:id/nilai` | Edit nilai dan riwayat |

## Akun demo
Di login, isi kata sandi apa saja. Email berisi `guru` mengarahkan ke dashboard Guru BK; selain itu ke dashboard siswa. **Ini hanya mekanisme demo yang tidak aman**, bukan autentikasi nyata. Jangan gunakan data pribadi siswa sungguhan.

## Source of truth
- `src/data/demo.js` untuk mock data.
- `src/components/Layout.jsx` untuk sidebar semua halaman.
- `src/pages/Public.jsx`, `Student.jsx`, `Teacher.jsx` untuk tampilan.
- `src/styles/global.css` untuk warna, radius, spacing, dan glass effect.

## Pembagian kerja yang disarankan
- PIC UI & design system: styling, consistency, responsive, components.
- PIC public & auth: landing, login, registrasi, verifikasi.
- PIC student: dashboard, profil, data akademik, hasil prodi/kampus, karier/skill gap.
- PIC counselor: dashboard, monitoring, detail siswa, edit nilai, catatan.

## Aturan kontribusi
`main` harus stabil. Setiap kontributor membuat branch: `feat/auth-pages`, `feat/student-dashboard`, `feat/counselor-monitoring`, `style/design-system` dan membuka pull request. Jangan mengedit `main` bersama-sama.

## Back-end contract (rencana)
Implementasi nanti memerlukan REST API dan autentikasi server untuk siswa serta guru terverifikasi. Integrasi 3 model ML belum termasuk starter ini. Akses siswa, catatan BK, dan perubahan nilai wajib dibatasi di backend.
