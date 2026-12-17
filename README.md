# TrackPath

**Sistem Pendukung Keputusan Pemetaan Pendidikan Tinggi dan Analisis Skill Gap Siswa SMA Menggunakan Hybrid Machine Learning**

TrackPath adalah proyek inovasi sistem informasi dari **Kelompok 11, S1 Sistem Informasi, Universitas Airlangga (2026)**. Platform web ini dirancang untuk membantu siswa SMA memahami tren akademik semester 1–5, memperoleh rekomendasi program studi dan perguruan tinggi, serta mengenali keterampilan yang perlu dikembangkan untuk target karier mereka. Guru BK dapat memantau siswa dan mendukung proses bimbingan.

> **Status proyek:** dalam pengembangan. **Backend (FastAPI), model ML, dan skema database (Supabase/Postgres) sudah tersedia dan teruji**, tetapi **frontend belum terhubung** dan masih memakai data simulasi. Seluruh data dan model saat ini **sintetis**; nilai rekomendasi bukan peluang penerimaan yang tervalidasi.

## Fitur

**Siswa:** registrasi dan login (demo), profil dan ekstrakurikuler, input nilai rapor 5 semester, prediksi program studi (demo), rekomendasi universitas (demo), target karier, dan analisis skill gap (demo).

**Guru BK:** dashboard, monitoring siswa, detail profil/akademik/hasil rekomendasi siswa, perbarui nilai (demo), dan catatan bimbingan (demo). Akses guru wajib diverifikasi saat backend diimplementasikan.

## Teknologi

| Bagian | Teknologi | Status |
|---|---|---|
| Frontend | React, Vite, TypeScript, CSS | UI siswa dan Guru BK tersedia; **belum terhubung ke API** (data simulasi) |
| Database dan autentikasi | Supabase (Postgres, Auth, Row Level Security) | Skema `001_schema.sql` dan tes RLS tersedia |
| Backend ML (inferensi) | Python, FastAPI | 3 endpoint tersedia, 12 tes |
| Prediksi klaster program studi | XGBoost + temperature scaling (9 klaster) | Dilatih pada data sintetis |
| Rekomendasi prodi/PTN | K-NN dalam klaster | Dilatih pada data sintetis |
| Analisis skill gap | Aturan berbasis level skill (sumber: O*NET 31.0) | 10 karier, 118 skill |
| Deployment | Belum ditentukan | Rencana |

## Struktur repository

```text
trackpath/
├── frontend/       # Aplikasi web React + Vite
├── backend/        # FastAPI: endpoint prediksi, rekomendasi, skill gap (lihat backend/README.md)
├── ml/             # Generator data sintetis, pelatihan model, seed (lihat ml/README.md)
├── database/       # Skema Postgres (migrations) dan tes RLS
├── docs/           # Dokumentasi sistem
├── deployment/     # Konfigurasi deployment
├── .github/        # CI (GitHub Actions)
├── .gitignore
└── README.md
```

## Arsitektur singkat

```text
Frontend (React) ──login──▶ Supabase Auth ──JWT──┐
        │                                          ▼
        └──────── Bearer JWT ───────▶ FastAPI (backend/) ──▶ model ML (backend/artifacts/)
                                          │
                                          └─ secret key ─▶ Supabase Postgres (data siswa, hasil rekomendasi)
```

- Frontend hanya memakai **publishable key**. **Secret key** hanya ada di `backend/.env` di sisi server.
- FastAPI memakai secret key (melewati RLS), sehingga aturan akses (siswa hanya miliknya sendiri; Guru BK hanya yang berstatus `approved`, aktif, dan satu sekolah) diterapkan ulang di `authorize()`.

## Menjalankan frontend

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

Perintah tersebut dijalankan di folder `frontend/`.

## Menjalankan backend dan ML dari awal

Butuh Python 3.12 atau lebih baru, dan proyek Supabase milik sendiri. Dari root repository (contoh PowerShell/bash):

```bash
# 1. Pasang dependensi
pip install -r ml/requirements.txt -r backend/requirements.txt

# 2. Database: jalankan di Supabase SQL Editor, berurutan
#    database/migrations/001_schema.sql
#    ml/seed/reference_seed.sql
#    ml/seed/career_skills_seed.sql

# 3. Latih model (membuat backend/artifacts/, tidak di-commit)
python -m ml.train

# 4. Isi backend/.env (salin dari backend/.env.example), lalu jalankan server
python -m uvicorn backend.app.main:app --port 8000
```

Dokumentasi interaktif API tersedia di `http://localhost:8000/docs`. Untuk akun demo (2 sekolah fiktif, 2 Guru BK, 28 siswa), uji endpoint, dan uji kontrol akses, lihat `backend/README.md` dan `ml/README.md`. Menjalankan tes:

```bash
python -m ml.train && python -m pytest backend/tests -q
```

Model dan data **sintetis**. Hasil pelatihan tidak boleh dianggap performa pada siswa nyata.

## Alamat demo (Vercel)

| Bagian | Alamat |
|---|---|
| Frontend | https://trackpath-mu.vercel.app |
| Status koneksi | https://trackpath-mu.vercel.app/status |
| Backend (API) | https://trackpath-api.vercel.app (dokumentasi: `/docs`) |

Panduan deploy: `docs/DEPLOY.md`. Panduan integrasi frontend: `docs/FRONTEND_INTEGRATION.md`.

## Integrasi (kontrak API)

| Endpoint | Fungsi |
|---|---|
| `POST /predict/study-program` | `recommended` (maks. 3 klaster berpita Cukup cocok ke atas), `uncertain`, dan `all_clusters` (9 klaster, 5 pita) |
| `POST /recommend/universities` | Rekomendasi prodi dan PTN dalam klaster teratas |
| `POST /analyze/skill-gap` | Selisih level skill siswa terhadap target karier, dengan prioritas high/medium/low |

Semua endpoint memerlukan header `Authorization: Bearer <JWT Supabase>`. Rincian ada di `backend/README.md`.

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
- Mekanisme login demo di frontend **bukan autentikasi sungguhan**; frontend tidak boleh menjadi sumber penentu hak akses Guru BK. Penegakan akses ada di Supabase RLS dan `authorize()` di backend.
- **Secret key Supabase (`sb_secret_...`) hanya boleh ada di `backend/.env`** dan dikirim lewat header `apikey`. Jangan masukkan ke frontend, chat, atau commit.
- Skrip `ml/seed_demo.py` hanya dijalankan dari komputer sendiri; kata sandi demo lewat `--password` atau `DEMO_PASSWORD`, tidak ditulis ke file.
- Pencatatan perubahan nilai di server masih perlu diimplementasikan.

## Lisensi dan atribusi data

- Level skill karier diturunkan dari **O*NET 31.0** (U.S. Department of Labor, Employment and Training Administration), dilisensikan **CC BY 4.0**. O*NET® adalah merek dagang U.S. Department of Labor. Perubahan dan penyesuaian dilakukan oleh tim.
- Data program studi dan PTN (`ml/reference/ptn_sample.csv`) adalah **sampel dari sumber sekunder** dengan kolom `confidence`; verifikasi ke sumber resmi (snpmb.id) sebelum dipakai di luar demo.
- Semua data siswa dan alumni di basis data demo adalah **sintetis** dan bertanda `provenance = 'SYNTHETIC'`.

## Tim pengembang

**Kelompok 11 — S1 Sistem Informasi, Universitas Airlangga**

- Tsabitah Syahri
- Baari Muhammad
- Fauzan Ega Rasendriya
- Ivan Raditya Prisetyo

---

*TrackPath — Kenali Potensimu, Rancang Masa Depanmu.*
