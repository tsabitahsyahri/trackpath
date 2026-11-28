# TrackPath

**Sistem Pendukung Keputusan Pemetaan Pendidikan Tinggi dan Analisis Skill Gap Siswa SMA Menggunakan Hybrid Machine Learning**

TrackPath adalah proyek inovasi sistem informasi dari **Kelompok 11, S1 Sistem Informasi, Universitas Airlangga (2026)**. Platform web ini dirancang untuk membantu siswa SMA memahami tren akademik semester 1–5, memperoleh rekomendasi program studi dan perguruan tinggi, serta mengenali keterampilan yang perlu dikembangkan untuk target karier mereka. Guru BK dapat memantau siswa dan mendukung proses bimbingan.

> **Status proyek:** dalam pengembangan. Frontend saat ini memakai **data simulasi**. Autentikasi, verifikasi email/akun guru, REST API, database, dan model machine learning belum terintegrasi sebagai sistem produksi. Nilai rekomendasi bukan peluang penerimaan yang tervalidasi.

## Fitur

**Siswa:** registrasi dan login (demo), profil dan ekstrakurikuler, input nilai rapor 5 semester, prediksi program studi (demo), rekomendasi universitas (demo), target karier, dan analisis skill gap (demo).

**Guru BK:** dashboard, monitoring siswa, detail profil/akademik/hasil rekomendasi siswa, perbarui nilai (demo), dan catatan bimbingan (demo). Akses guru wajib diverifikasi saat backend diimplementasikan.

## Teknologi

| Bagian | Teknologi | Status |
|---|---|---|
| Frontend | React, Vite, JavaScript, CSS | Starter tersedia |
| Backend REST API | Python (Flask atau FastAPI) | Rencana |
| Database | MySQL | Rencana |
| Prediksi jurusan | XGBoost/LightGBM | Rencana |
| Rekomendasi universitas | K-NN | Rencana |
| Analisis kebutuhan skill | NLP / embedding | Rencana |
| Deployment | Belum ditentukan | Rencana |

## Struktur repository

```text
trackpath/
├── frontend/       # Aplikasi web React + Vite
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── index.html
├── backend/        # REST API (dikembangkan berikutnya)
├── ml/             # Dataset/pipeline/model ML (dikembangkan berikutnya)
├── database/       # Skema dan migrasi database
├── docs/           # Dokumentasi sistem
├── deployment/     # Konfigurasi deployment
├── .gitignore
└── README.md
```

## Cara menjalankan frontend

Pastikan **Git**, **Node.js versi LTS**, dan **npm** sudah terinstal.

```bash
git clone https://github.com/USERNAME/trackpath.git
cd trackpath/frontend
npm install
npm run dev
```

Ganti `USERNAME` dengan pemilik repository. Buka alamat lokal yang ditampilkan Vite (biasanya `http://localhost:5173`).

Untuk memeriksa hasil build:

```bash
npm run build
```

Perintah tersebut dijalankan di folder `frontend/`. Backend dan ML **belum** dapat dijalankan melalui instruksi ini.

## Alur kerja Git bersama

Jangan langsung mengerjakan fitur di branch `main`. Buat branch berdasarkan pekerjaan masing-masing, contohnya:

```bash
git checkout main
git pull origin main
git checkout -b feat/student-pages
# Kerjakan file sesuai fitur
git add .
git commit -m "feat: tambah halaman siswa"
git push -u origin feat/student-pages
```

Setelah itu, buat **Pull Request** ke `main` dan minta anggota tim melakukan review sebelum merge. Gunakan awalan `feat/`, `fix/`, `style/`, `docs/`, atau `chore/` pada nama branch.

## Pembagian area pengerjaan

- **UI/Design System:** komponen bersama, layout, sidebar, warna, dan responsivitas.
- **Halaman publik & autentikasi:** landing page, login, registrasi, dan verifikasi (demo).
- **Halaman siswa:** dashboard, profil, data akademik, prediksi, universitas, karier, dan skill gap.
- **Halaman Guru BK:** dashboard, monitoring, detail siswa, perbarui nilai, dan catatan bimbingan.

## Catatan data dan keamanan

- Gunakan **data dummy/sintetis** untuk pengembangan dan presentasi.
- Jangan memasukkan data pribadi siswa asli ke repository.
- Jangan commit `.env`, API key, password, atau model/dataset berukuran besar.
- Mekanisme login demo pada starter **bukan autentikasi sungguhan**; frontend tidak boleh menjadi sumber penentu hak akses Guru BK.
- Saat backend dibuat, terapkan autentikasi, verifikasi Guru BK, pembatasan akses per sekolah, dan pencatatan perubahan nilai di server.

## Tim pengembang

**Kelompok 11 — S1 Sistem Informasi, Universitas Airlangga**

- Tsabitah Syahri
- Baari Muhammad
- Fauzan Ega Rasendriya
- Ivan Raditya Prisetyo

---

*TrackPath — Kenali Potensimu, Rancang Masa Depanmu.*
