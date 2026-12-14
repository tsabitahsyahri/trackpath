# TrackPath-ML (FastAPI)

Layanan ML saja. Autentikasi, database, dan RLS tetap di Supabase. Semua model dilatih dengan data **sintetis**; respons memuat `provenance` dan `disclaimer`.

## Menjalankan (dari root repo)
```
pip install -r backend/requirements.txt
python -m ml.train                      # melatih dan menulis backend/artifacts/ (tidak di-commit)
python -m pytest backend/tests -q       # tes tanpa jaringan (repo palsu)
python -m uvicorn backend.app.main:app --reload --port 8000   # membaca backend/.env otomatis (restart setelah mengubahnya)
```

## Endpoint (semua POST butuh `Authorization: Bearer <access_token Supabase>`)
| Endpoint | Body | Isi |
|---|---|---|
| `GET /health`, `GET /health/models` | - | status |
| `POST /predict/study-program` | `{student_id}` | `recommended` (maks. 3 klaster berpita Cukup cocok ke atas; bila tak ada, peringkat 1 dengan `uncertain: true`) + `all_clusters` (9 klaster, 5 pita) |
| `POST /recommend/universities` | `{student_id}` | 5 program PTN (K-NN dalam top-3 klaster) |
| `POST /analyze/skill-gap` | `{student_id, career_id}` | gap per skill, prioritas high/medium/low |

## Keamanan (penting)
- Layanan memakai **secret key** Supabase, yang melewati RLS. Karena itu `authorize()` di `main.py` meniru aturan RLS: siswa hanya dirinya sendiri; Guru BK hanya bila `counselors.status = 'approved'`, aktif, dan satu sekolah. Ubah aturan ini di database dan di sini sekaligus.
- Token diverifikasi: tanda tangan (JWKS untuk ES256/RS256, HS256 hanya bila secret diset), `aud=authenticated`, kedaluwarsa, `role=authenticated`. `alg=none` ditolak.
- Artefak `p2_recommender.joblib` adalah pickle; hanya muat berkas hasil `python -m ml.train` sendiri.

## Belum selesai / catatan
- `SupabaseRepo` baru diuji dengan transport tiruan (bentuk URL dan header), **belum** dengan Supabase sungguhan. Uji dengan akun demo setelah data dimuat.
- Beda fitur latih vs layanan: `extracurricular_score` memakai kolom prestasi saat latih, sedangkan layanan menduga prestasi dari kata kunci di `description` (lihat `ml/features_online.py`).
- Ekstraksi skill dari teks bebas (NER/embedding MiniLM) belum dibuat; skill gap memakai level yang diisi siswa/Guru BK.
- Deployment belum ditentukan (artefak model harus ikut dibuat saat build).
