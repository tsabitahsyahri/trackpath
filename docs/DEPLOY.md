# Deploy TrackPath di Vercel (gratis, tanpa kartu kredit)

Dua proyek Vercel dari repo yang sama: **frontend** dan **backend**.

## 1. Backend (FastAPI + model)
1. Vercel → Add New → Project → impor repo `trackpath`.
2. **Root Directory:** biarkan root repo. **Framework Preset:** Other.
3. Environment Variables (Production dan Preview):
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY` (`sb_secret_...`, hanya di sini, tidak di repo)
   - `SUPABASE_PUBLISHABLE_KEY`
   - `CORS_ORIGINS` = alamat frontend, mis. `https://trackpath.vercel.app` (pisahkan koma bila lebih dari satu; tambahkan `http://localhost:5173` untuk uji lokal)
4. Deploy. Tambahkan `VERCEL_ANALYZE_BUILD_OUTPUT=1` bila build gagal karena ukuran, untuk melihat paket terbesar.
5. Uji: buka `https://<backend>.vercel.app/health/models`. Harus `models_loaded: true` dan `supabase_configured: true`. Dokumentasi: `/docs`.

Model yang dipakai server ada di `backend/model_release/` (di-commit). Perbarui bila model dilatih ulang: jalankan `python -m ml.train`, lalu salin isi `backend/artifacts/` ke `backend/model_release/`. Versi numpy/pandas/scipy/scikit-learn/xgboost di `requirements.txt` harus sama dengan lingkungan yang melatih model, karena file `.joblib` sensitif terhadap versi.

## 2. Frontend
1. Add New → Project → repo yang sama. **Root Directory:** `frontend`. Preset Vite (build `npm run build`, output `dist`).
2. Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_API_BASE_URL` = alamat backend di atas. Jangan isi secret key.
3. `frontend/vercel.json` mengarahkan semua path ke `index.html` agar refresh di halaman React Router tidak 404.

## 3. Supabase
Authentication → URL Configuration: isi **Site URL** dan **Redirect URLs** dengan alamat frontend.

## 4. Verifikasi
```
python -m ml.try_api --access-suite --password "<pw>" --api https://<backend>.vercel.app
```
Lima skenario harus LOLOS (200, 403, 200, 403, 401).

## Catatan
- Fungsi serverless "dingin" pada request pertama (memuat model beberapa detik). Buka `/health/models` sebelum demo.
- Batas Hobby (per dokumentasi Vercel): memori 2 GB, durasi 300 detik, paket Python 500 MB. Dependensi kita ±330 MB terpasang.
- Hobby plan untuk penggunaan non-komersial; periksa kebijakan fair use Vercel.
