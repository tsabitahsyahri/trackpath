# Deploy TrackPath di Vercel (gratis, tanpa kartu kredit)

Dua proyek Vercel di akun ZannEga (Hobby): **backend** `trackpath-api` (https://trackpath-api.vercel.app) dan **frontend** `trackpath` (https://trackpath-mu.vercel.app).
Repo dimiliki akun GitHub lain, jadi proyek **tidak** dihubungkan ke Git. Deploy dilakukan dengan Vercel CLI dari folder lokal; tidak ada auto-deploy saat merge, jadi setiap pembaruan perlu `vercel --prod`.

## Prasyarat
- Node.js dan Vercel CLI: `npm i -g vercel`, lalu `vercel login`.
- Windows: aktifkan **Developer Mode** (Settings, Privacy & security, For developers) atau jalankan PowerShell sebagai Administrator, karena CLI membuat symlink. Tanpa itu muncul `EPERM ... symlink`. Bila perlu hapus cache: `Remove-Item -Recurse -Force "$env:LOCALAPPDATA\com.vercel.cli\Cache\builders-vlt"`.
- `main` terbaru sudah di-pull dan memuat perbaikan routing (`api/index.py`, `vercel.json`).

## 1. Backend (FastAPI + model)
Dari **root repo**:
```powershell
vercel          # pertama kali: Create a new project -> nama trackpath-api; Connect Git: N; directory ./ ; modify settings: N
vercel --prod
```
Environment Variables (dashboard, proyek `trackpath-api`, Settings, Environment Variables, Production):

| Key | Type | Isi |
|---|---|---|
| `SUPABASE_URL` | Config | URL proyek Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Config | `sb_publishable_...` |
| `SUPABASE_SECRET_KEY` | **Secret** | `sb_secret_...` (hanya di proyek backend) |
| `CORS_ORIGINS` | Config | `https://trackpath-mu.vercel.app,http://localhost:5173` (pisahkan koma, tanpa spasi, tanpa garis miring akhir) |

Variabel baru berlaku setelah `vercel --prod` berikutnya.

Cara kerja routing: `vercel.json` merutekan semua jalur ke `/api/index?path=<jalur asli>`, dan `api/index.py` memulihkan jalur itu sebelum FastAPI memilih rute. Ini diperlukan karena pada proyek backend, Vercel merutekan memakai jalur tujuan rewrite; tanpa pembungkus itu semua alamat menjawab `{"detail":"Not Found"}`.

Python dikunci ke 3.12 lewat `.python-version`. Dependensi runtime dikunci di `requirements.txt` karena model (`.joblib`) peka terhadap versi numpy, pandas, scipy, scikit-learn, dan xgboost. Model yang dilayani ada di `backend/model_release/` (di-commit). Saat melatih ulang: `python -m ml.train`, salin isi `backend/artifacts/` ke `backend/model_release/`, perbarui versi paket bila berubah.

## 2. Frontend
Dari folder `frontend`:
```powershell
vercel          # Create a new project -> nama trackpath; Connect Git: N; directory ./ ; modify settings: N
vercel --prod
```
Environment Variables (proyek `trackpath`, semuanya Config):

| Key | Isi |
|---|---|
| `VITE_SUPABASE_URL` | URL proyek Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |
| `VITE_API_BASE_URL` | `https://trackpath-api.vercel.app` (tanpa garis miring akhir) |

Jangan pernah mengisi `SUPABASE_SECRET_KEY` di proyek frontend. Variabel `VITE_*` dibaca saat build: setelah mengubahnya, jalankan `vercel --prod` lagi. `frontend/vercel.json` mengarahkan semua path ke `index.html` agar refresh di halaman React Router tidak 404.

## 3. Supabase
Authentication, URL Configuration: isi **Site URL** dan **Redirect URLs** dengan alamat frontend.

## 4. Verifikasi
- `https://trackpath-api.vercel.app/health/models` harus `models_loaded: true` dan `supabase_configured: true`.
- Dari browser di situs frontend: `fetch("https://trackpath-api.vercel.app/health")` harus `{status: "ok"}` (bila diblokir CORS, periksa `CORS_ORIGINS`). Atau buka `https://trackpath-mu.vercel.app/status`.
- Uji kontrol akses:
```powershell
python -m ml.try_api --access-suite --password "<pw>" --api https://trackpath-api.vercel.app
```
Lima skenario harus LOLOS (200, 403, 200, 403, 401).

## Pemecahan masalah
| Gejala | Penyebab dan perbaikan |
|---|---|
| Semua alamat `{"detail":"Not Found"}` | Rewrite memakai jalur tujuan. Pastikan `vercel.json` dan `api/index.py` versi `?path=` yang ter-deploy. |
| Halaman login Vercel / 401 dari alamat publik | Deployment Protection aktif. Matikan untuk Production di Settings, Deployment Protection. |
| "blocked by CORS policy" | `CORS_ORIGINS` belum memuat alamat frontend (eksak, tanpa spasi atau garis miring akhir). Perbarui lalu `vercel --prod` di root repo. |
| `EPERM ... symlink` di Windows | Developer Mode atau Administrator (lihat Prasyarat). |
| Frontend tidak membaca variabel `VITE_*` | Variabel dibaca saat build; deploy ulang dari folder `frontend`. |
| `models_loaded: false` | Versi paket atau Python tidak cocok dengan model di `backend/model_release/`. Lihat log: `vercel inspect <alamat> --logs`. |
| Request pertama lambat | Fungsi serverless memuat model. Buka `/health/models` sebelum demo. |

## Catatan
- Hobby plan untuk penggunaan non-komersial; periksa kebijakan fair use Vercel.
- Batas Hobby (per dokumentasi Vercel): memori 2 GB, durasi 300 detik, paket Python 500 MB. Bundel kita ±313 MB.
- Kunci "Protection Bypass for Automation" yang dibuat `vercel curl` bisa dicabut di Settings, Deployment Protection.
