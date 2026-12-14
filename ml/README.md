# ml/ — data sintetis, model, dan seed

Semua data di sini **sintetis** (`provenance = 'SYNTHETIC'`). Detail rancangan generator: `ml/DATA_GENERATOR_SPEC.md`. Perintah dijalankan dari **root repository**.

## Urutan kerja

| Langkah | Perintah | Hasil |
|---|---|---|
| 1. Pasang dependensi | `pip install -r ml/requirements.txt` | |
| 2. Hasilkan data sintetis (opsional, untuk dilihat) | `python -m ml.datagen.generate --seed 42` | `ml/datasets/` (tidak di-commit) |
| 3. Bangun ulang SQL seed referensi | `python -m ml.datagen.seed_sql` dan `python -m ml.datagen.skills_seed` | `ml/seed/*.sql`, `ml/reference/career_skills_final.csv` |
| 4. Latih model | `python -m ml.train` | `backend/artifacts/` (tidak di-commit) |
| 5. Isi akun demo ke Supabase | `python -m ml.seed_demo --password "<pw>"` (`--dry-run` untuk simulasi) | akun demo, nilai, ekskul; `ml/seed/demo_accounts.csv` (tidak di-commit) |
| 6. Coba API | `python -m ml.try_api --password "<pw>"` | lihat opsi di bawah |

Langkah 5 membutuhkan `SUPABASE_URL` dan `SUPABASE_SECRET_KEY` di `backend/.env`, dan hanya dijalankan dari komputer sendiri.

## Uji API dan kontrol akses

Server harus berjalan (`python -m uvicorn backend.app.main:app --port 8000`) dan `SUPABASE_PUBLISHABLE_KEY` terisi di `backend/.env`.

```bash
python -m ml.try_api --password "<pw>"                       # tiga endpoint sebagai siswa01
python -m ml.try_api --access-suite --password "<pw>"        # 5 skenario akses, semua harus LOLOS
python -m ml.try_api --password "<pw>" --no-token            # harus 401
```

## Isi folder

- `datagen/` — generator siswa dan alumni, fitur, label, pemeriksaan kualitas, pembuat SQL seed.
- `bands.py` — pemetaan probabilitas ke 5 pita kecocokan (ambang masih placeholder).
- `recommend.py` — K-NN prodi/PTN dalam klaster. `features_online.py` — fitur dari data Supabase (harus konsisten dengan `datagen/features.py`).
- `pipeline1_baseline.py`, `pipeline2_eval.py` — evaluasi pembanding.
- `reference/` — sampel PTN (sumber sekunder, ada kolom `confidence`) dan skill karier (turunan O*NET 31.0, CC BY 4.0).
- `seed/` — SQL seed idempoten (`reference_seed.sql`, `career_skills_seed.sql`).

## Keterbatasan

- Model dilatih pada data sintetis; metrik (top-1 ≈ 0,52, top-3 ≈ 0,84) tidak mencerminkan siswa nyata.
- Ambang pita, level skill, dan target karier bersifat asumsi dan perlu direview.
- Fitur prestasi memakai heuristik regex pada deskripsi ekskul (selisih kecil antara data latih dan data serving).
