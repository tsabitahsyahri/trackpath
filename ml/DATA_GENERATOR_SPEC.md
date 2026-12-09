# Spesifikasi Generator Data Sintetis TrackPath (draf v0.1)

Dokumen ini menjelaskan cara membuat data dummy untuk MVP yang **selaras dengan skema `001_schema.sql`** dan struktur Kurikulum Merdeka. Letakkan di `ml/` bersama kode generator.

Legenda: **[Keputusan]** = perlu disepakati tim. **[Asumsi]** = angka yang belum punya sumber dan harus ditulis sebagai asumsi di laporan.

---

## 1. Prinsip

1. **Struktur nyata, isi sintetis.** Mapel, program studi, PTN, kuota, dan skill diambil dari sumber nyata. Hanya nilai siswa, profil alumni, dan self-assessment yang dibangkitkan.
2. **Semua baris ditandai `provenance = 'SYNTHETIC'`.**
3. **Reproduksibel.** Satu `seed` menghasilkan dataset identik. Semua parameter ada di satu file konfigurasi (`ml/datagen/config.yaml`).
4. **Label tidak deterministik.** Label prodi disampel dari distribusi peluang, bukan dihitung dari aturan pasti. Generator mencetak **batas atas akurasi (Bayes ceiling)** supaya hasil model dapat dibaca jujur (lihat bagian 5).
5. **Satu generator untuk siswa dan alumni**, supaya fitur keduanya berdistribusi sama (penting untuk K-NN).

## 2. Keputusan yang harus dikunci sebelum coding

| # | Keputusan | Usulan |
|---|---|---|
| K1 | Tingkat label Pipeline 1 | **10 kelompok prodi** (bagian 5.1). Nama prodi di UI diperoleh dari tetangga K-NN di dalam kelompok teratas |
| K2 | Arti "persen kecocokan" di UI | Keluaran XGBoost (softmax) berjumlah 100%, sedangkan mockup menampilkan 92%, 88%, 84% sekaligus. Pilih: (a) tampilkan peluang asli, atau (b) skor = peluang kelas ÷ peluang kelas teratas × 100. Usulan: (b) dengan label "skor kecocokan relatif" |
| K3 | Skala level skill | 0 sampai 100 (mengikuti frontend). Mockup 1 sampai 5 dikonversi di tampilan |
| K4 | Daftar karier | Data Analyst, Software Engineer, UI/UX Designer, Digital Marketing Specialist, Business Analyst (frontend lama) ditambah Data Scientist (dipakai di UI baru) |
| K5 | Jumlah data | 4.000 siswa latih/uji, 3.000 alumni, 30 akun demo (2 sekolah) |

## 3. Keluaran dan pemetaan ke tabel

| Berkas (`ml/datasets/`, di-gitignore) | Tabel tujuan |
|---|---|
| `students.csv`, `activities.csv` | `profiles`, `students`, `student_activities` (hanya akun demo yang dimuat ke Supabase) |
| `grades_long.csv` | `grades` |
| `alumni_outcomes.csv` | `alumni_outcomes` (`feature_vector` jsonb) |
| `reference_universities.csv`, `reference_programs.csv` | `universities`, `study_programs`, `university_programs`, `program_clusters` |
| `careers.csv`, `skills.csv`, `career_skill_requirements.csv` | `careers`, `skills`, `career_skill_requirements` |
| `student_skill_levels.csv` | `student_skill_levels` |

Siswa latih (4.000) **tidak dimuat ke Supabase**; cukup dipakai di notebook. Hanya akun demo yang masuk database, supaya kuota gratis tidak terbuang.

## 4. Generator siswa

### 4.1 Profil laten
Setiap siswa punya vektor kemampuan laten `z` berdimensi 6 dan faktor umum `g`:

- `z = [kuantitatif, sains_alam, teknologi, verbal, sosial, kreatif]`
- `z ~ MVN(0, Σ)` dengan korelasi positif yang wajar: kuantitatif-sains 0,5; kuantitatif-teknologi 0,6; verbal-sosial 0,4; kreatif relatif independen.
- `g ~ N(0, 1)`: kemampuan umum, membuat nilai antarmapel berkorelasi positif.

### 4.2 Pemilihan mapel (kelompok)
- Semester 1 sampai 2 (kelas X): semua siswa mendapat nilai mapel umum (MAT, BIND, BING) dan mapel sains/sosial dasar. **[Asumsi]** disederhanakan: sebagian sekolah mengajarkan IPA dan IPS terintegrasi, di data dummy semua mapel tetap bernilai terpisah.
- Semester 3 sampai 5: siswa memilih elektif. Kecenderungan dihitung dari `softmax(z)`:
  - cenderung MIPA: 4 elektif dari {FIS, KIM, BIO, INF, MATL}
  - cenderung IPS: 3 sampai 4 elektif dari {EKO, GEO, SOS, ANT}
  - campuran: 2 MIPA + 2 IPS
- Mapel yang tidak diambil **tidak menghasilkan baris** di `grades`.

### 4.3 Nilai
Untuk siswa `i`, mapel `m`, semester `t` (1 sampai 5):

```
base[i,m]   = mu_m + sd_g * g_i + sum_k W[m,k] * z_ik
slope[i,m]  = slope_i + N(0, 0.3)        # tren per siswa; slope_i ~ N(mu_slope, 0.6)
score[i,m,t]= clip( base[i,m] + slope[i,m]*(t-1) + N(0, 2), 0, 100 )
```

- `W[m,k]` (muatan) contoh: MAT -> kuantitatif 4; FIS -> sains_alam 3, kuantitatif 2; INF -> teknologi 4, kuantitatif 1; BIND -> verbal 3; BING -> verbal 2,5; EKO -> sosial 2, kuantitatif 1; SOS/ANT/GEO -> sosial 3.
- **[Asumsi]** `mu_m` sekitar 80 sampai 85, `sd_g` sekitar 3, `mu_slope` sekitar +0,6 per semester. Nilai rapor SMA cenderung terkonsentrasi di 75 sampai 95. Kalau ada 5 sampai 10 contoh rapor nyata dari alumni di lingkaran tim, **sesuaikan `mu_m` dan sebaran** dengan contoh itu dan catat di laporan.
- Pembulatan: 1 desimal (kolom `numeric(5,2)`).

### 4.4 Ekstrakurikuler
- Jumlah kegiatan `~ Poisson(1,5)`, minimal 0.
- Kategori dipilih dengan peluang bergantung `z` (contoh: kreatif tinggi lebih sering ke seni; teknologi tinggi ke Coding Club/Robotik).
- Atribut mengikuti tabel `student_activities`: `name`, `category`, `role` (Anggota/Pengurus/Ketua), `period`, `description`.
- `extracurricular_score = min(100, 12*jumlah + 15*ada_ketua + 20*ada_prestasi)` **[Asumsi]**. Skor ini tidak punya kolom di `students`; disimpan di `feature_vector` dan, untuk alumni, juga di kolom `alumni_outcomes.extracurricular_score`.

### 4.5 Minat dan target karier
- `academic_interests`: dua kemampuan laten teratas, dipetakan ke nama minat UI (Teknologi, Matematika, Bisnis, dst.), dengan 15% diganti acak.
- Target karier: dipilih dari kemampuan laten dominan dengan noise (bisa dikosongkan untuk sebagian siswa).

### 4.6 Self-assessment skill (`student_skill_levels`)
`A(s) = clip( 25 + 0,45 * rata_nilai_mapel_relevan + 8*z_relevan + N(0, 6), 0, 100 )`, dengan pemetaan skill -> mapel relevan (misal Python/SQL -> INF, MAT). **[Asumsi]**: ini hanya untuk akun demo. Pengguna sungguhan mengisi sendiri.

## 5. Label program studi

### 5.1 Daftar kelompok (usulan, **[Keputusan K1]**)

1. Informatika dan Ilmu Komputer
2. Sistem Informasi dan Sains Data
3. Teknik (Elektro, Mesin, Sipil, Industri, dsb.)
4. Sains Murni dan Matematika
5. Kedokteran dan Kesehatan
6. Ekonomi, Manajemen, dan Bisnis
7. Hukum, Sosial, dan Politik
8. Pendidikan dan Keguruan
9. Bahasa, Sastra, dan Komunikasi
10. Seni, Desain, dan Arsitektur

Tiap kelompok `k` punya **vektor prototipe** `p_k` di ruang `z` (contoh: kelompok 1 = teknologi 1,0 + kuantitatif 0,7; kelompok 5 = sains_alam 1,0 + verbal 0,3).

### 5.2 Penyampelan label
```
logit[i,k] = beta * dot(z_i, p_k) + gamma_trend * slope_cluster_i + gamma_eks * eks_match[i,k]
P[i,k]     = softmax_k(logit[i,k])
label_i    ~ Categorical(P[i,:])     # DISAMPEL, bukan argmax
10% label diganti acak seragam (noise label)
```
- Pilih `beta` dengan pencarian sederhana sampai **Bayes ceiling** kira-kira 0,70 sampai 0,80, dengan Bayes ceiling = `E[max_k P[i,k]]` (akurasi terbaik yang mungkin diraih model).
- Generator **wajib mencetak** ceiling ini. Di laporan: "F1 model pada data sintetis dibatasi sekitar X karena label disampel secara probabilistik".
- Syarat distribusi: tiap kelompok minimal 5% dari data, tidak ada kelompok di atas 25%.

## 6. Generator alumni

1. Bangkitkan alumni dengan generator siswa yang sama (4.1 sampai 4.4), `cohort_year` acak dalam 3 tahun terakhir.
2. Label kelompok disampel seperti bagian 5.2.
3. **Pilih program PTN** dalam kelompok itu:
   ```
   P(program p | kelompok k) ∝ quota_p * exp( -(selektivitas_p - kemampuan_i)^2 / tau )
   kemampuan_i = z-score dari (rata_nilai + 0,2*ekskul_score)
   ```
   `selektivitas_p` diturunkan dari rasio peminat per kuota. Jika datanya tidak tersedia, pakai tingkatan kasar PTN (tinggi/sedang) dan tulis sebagai **[Asumsi]**.
4. **Jalur masuk:** `P(SNBP) = quota_snbp / (quota_snbp + quota_snbt)` dari program terpilih; sisanya SNBT. `MANDIRI` hanya sebagian kecil (misal 10%) **[Asumsi]**.
5. Simpan `feature_vector` dengan definisi yang sama dengan siswa (bagian 7).

### 6.1 Data referensi PTN (disusun manual dari sumber nyata)
- Mulai dari 8 sampai 10 PTN yang muncul di UI dan sekitar Jawa Timur: UI, ITB, UGM, ITS, UNAIR, UB, UNDIP, IPB, dan sejenisnya.
- Isi `university_programs.quota_snbp/quota_snbt/quota_year` dari leaflet SNPMB atau halaman resmi universitas. **Catat sumber dan tahunnya per baris** (kolom tambahan di CSV). Angka yang tidak ditemukan dibiarkan kosong, jangan dikarang.
- Cukup 3 sampai 5 prodi per kelompok per PTN untuk MVP.

## 7. Fitur turunan (dipakai Pipeline 1 dan 2)

Untuk setiap mapel `m` dari 12 mapel di tabel `subjects`:

- `m_mean`, `m_slope` (regresi linear terhadap semester), `m_last` (nilai semester terakhir yang ada); **kosong (NaN)** bila mapel tidak diambil. XGBoost menangani NaN secara native.

Fitur gabungan:

- `overall_mean`, `overall_slope`, `overall_std`
- `taken_mipa`, `taken_ips` (jumlah elektif per kelompok)
- `extracurricular_score`

Untuk **K-NN**: isi NaN dengan rata-rata kelompok (atau 0 setelah `StandardScaler`), lalu pakai subset fitur numerik yang dibakukan. Simpan `feature_vector` dalam bentuk yang sama.

## 8. Data skill: bukan sintetis

Bagian ini memakai data nyata:

1. **Sumber lowongan:** [Job Skill Requirements, Indonesian IT Sector (Mendeley, CC BY 4.0)](https://data.mendeley.com/datasets/zzy8v7ggkz) untuk karier IT/data; sampel [Glints scraping di Hugging Face](https://huggingface.co/datasets/alflax77/glints-job-scraping/viewer/default/train) untuk bisnis/marketing (periksa lisensi, tidak tertera di halamannya).
2. **Kamus skill:** ESCO/O*NET + alias bahasa Indonesia, dicocokkan dengan regex/kamus (tanpa melatih NER sendiri).
3. **Hitung per karier:** `demand_share(s)` = persen lowongan karier itu yang menyebut skill `s`.
4. **Level dibutuhkan:** `T(s) = min(95, 40 + 0,55 * demand_share(s))` **[Asumsi]**: fungsi monoton sederhana; skill yang makin sering diminta dianggap makin tinggi levelnya. Tulis sebagai heuristik di laporan.
5. **Gap:** `G(s) = max(0, T(s) - A(s))`, prioritas tinggi bila `G >= 20`, sedang bila `G >= 5` (sama dengan logika di `Skills.tsx`).
6. Isi `skills.embedding` (384 dimensi) hanya jika pgvector aktif. Untuk MVP, cosine similarity bisa dihitung di FastAPI dari embedding yang disimpan sebagai berkas.

## 9. Pemeriksaan kualitas (otomatis, dijalankan tiap generate)

- Rentang nilai 0 sampai 100; tidak ada duplikat `(student, semester, subject)`.
- Rata-rata dan simpangan baku per mapel dalam rentang konfigurasi; korelasi antarmapel positif.
- Tren rata-rata semester naik sedikit (sesuai `mu_slope`).
- Proporsi siswa per kelompok elektif sesuai target; mapel tak diambil benar-benar tanpa baris.
- Distribusi label: tiap kelompok 5 sampai 25%.
- **Bayes ceiling tercetak** dan F1 model baseline (mis. regresi logistik) lebih rendah dari ceiling.
- Semua baris `SYNTHETIC`; tidak ada data pribadi nyata.
- Dua kali jalan dengan seed sama menghasilkan berkas identik (hash sama).

## 10. Struktur kode yang disarankan

```
ml/
  datagen/
    config.yaml        # semua parameter di atas
    latent.py          # z, g, Sigma
    grades.py          # elektif, nilai, tren
    activities.py
    labels.py          # prototipe, softmax, Bayes ceiling
    alumni.py
    skills.py          # kamus, demand_share, T(s)
    checks.py          # bagian 9
    generate.py        # CLI: python -m ml.datagen.generate --seed 42
  notebooks/
    01_eda.ipynb
    02_pipeline1_xgboost.ipynb
    03_pipeline2_knn.ipynb
    04_pipeline3_skillgap.ipynb
  datasets/            # di-gitignore
  artifacts/           # model .joblib (ukuran kecil boleh di-commit atau pakai release)
```

## 11. Urutan pengerjaan generator

1. Kunci keputusan K1 sampai K5 (bagian 2).
2. Susun data referensi PTN dan prodi (6.1) serta kamus skill (8), karena label dan alumni bergantung padanya.
3. `latent.py`, `grades.py`, `activities.py`, lalu `checks.py` (uji distribusi).
4. `labels.py` dan kalibrasi `beta` sampai Bayes ceiling tercapai.
5. `alumni.py`.
6. `skills.py` dan pengisian tabel skill.
7. Muat akun demo + referensi ke Supabase dengan skrip seed memakai service role.

## 12. Catatan jujur untuk laporan

- Semua metrik model (F1, akurasi K-NN) adalah metrik pada **data sintetis** dan dibatasi oleh Bayes ceiling yang ditetapkan sendiri. Tidak boleh diklaim sebagai akurasi di dunia nyata.
- Daftar **[Asumsi]** di atas sebaiknya dikutip apa adanya di bab batasan.
- Struktur kurikulum, daftar PTN/prodi, kuota, dan skill berasal dari sumber nyata (cantumkan sumber dan tahun). Hanya angka nilai, profil alumni, dan self-assessment yang sintetis.
- Kebijakan penjurusan SMA diperkirakan berubah mulai tahun ajaran 2027/2028 (masih dalam penyusunan). Karena itu `grades` tidak mengunci "jurusan", cukup mencatat mapel yang diambil.
