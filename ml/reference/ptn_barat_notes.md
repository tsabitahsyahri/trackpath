# PTN Barat (UI, ITB, UGM, IPB, UNDIP) - sample quota data

CSV: /home/claude/research_notes/PTN/ptn_barat.csv (115 rows: UI 26, UGM 25, IPB 24, UNDIP 22, ITB 18). No earlier CSV existed when this run started, so everything was collected fresh. No number was estimated; empty cell = not found.

## Sources used
- UGM (best): official page "Daya Tampung SNBP dan SNBT, Tahun Akademik 2025/2026", 93 rows - https://admissions.ugm.ac.id/v26/pendaftaran-mahasiswa-baru-wni/sarjana-sarjana-terapan/daya-tampung/ . Peminat 2025 (30 programs) from secondary Portal BPSDM Jambi - https://portalbpsdm.jambiprov.go.id/?p=2298
- UI: SNBT 2026 quota + 2025 peminat, 80 programs, from Portal BPSDM Jambi (secondary, says it follows SNPMB) - https://portalbpsdm.jambiprov.go.id/artikel/pekerjaan-pendidikan/daya-tampung-snbt-2026-ui-peluang-masuk-universitas-indonesia/ ; same figures for 8 programs match Gebrak.id https://www.gebrak.id/2026/03/daya-tampung-ui-jalur-snbt-2026-prodi.html . SNBP 2026 (only 10 programs) from Brain Academy, which cites snpmb.bppp.kemdikbud.go.id/snbp/daftar-ptn-snbp - https://www.brainacademy.id/blog/jurusan-ui-unpad-ugm-itb-ipb
- ITB: SNBT 2026 by faculty/school (24 units) from Portal BPSDM Jambi - https://portalbpsdm.jambiprov.go.id/artikel/pekerjaan-pendidikan/strategi-memilih-dan-daya-tampung-snbt-2026-itb-24-fakultas/ (cites no official document). SNBP 2026 for 10 faculties from Brain Academy (above).
- IPB: SNBP 2025, 44 S1 + 21 D4 programs, ANTARA - https://jabar.antaranews.com/berita/579751/daya-tampung-snbp-ipb-2025-lihat-daftar-lengkap-program-studi-dan-kuotanya . SNBP 2026 for 10 programs from Brain Academy. SNBT: only one program-level figure (IDN Times).
- UNDIP: SNBT 2026 quota + 2025 peminat for about 28 of 69 programs, Portal BPSDM Jambi - https://portalbpsdm.jambiprov.go.id/artikel/pekerjaan-pendidikan/kenali-69-prodi-daya-tampung-snbt-2026-undip-sebelum-memilih-program-studi/

## Years
- UI, ITB, UNDIP: 2026 quotas; peminat is 2025 (previous cycle).
- UGM: official page is labelled TA 2025/2026 (quota_year = "2025/2026"). A secondary article gives the identical SNBT numbers as "2026". Year label is ambiguous.
- IPB: mixed per row. 2026 for 10 programs, otherwise 2025 (see quota_year per row).

## Gaps
- No official SNPMB / university page could be read directly (snpmb.id, penerimaan.ui.ac.id, admission.itb.ac.id, pmb.undip.ac.id were not fetched or had no tables in fetched content; tirto and kabar24 pages failed). All UI, ITB, IPB and UNDIP figures are secondary. Verify against SNPMB before relying on them.
- ITB: no program-level quotas found, except Arsitektur and Perencanaan Wilayah dan Kota. Other rows are faculty/school aggregates (named "(aggregate)"), and their cluster code is a best fit for the faculty. SITH-R might fit AGR instead of TEK. Cirebon campus units were left out.
- ITB peminat: not found (the Brain Academy peminat is SNBP, not SNBT, so it was not used).
- UI: SNBP found for only 10 programs; no AGR cluster (UI has none).
- UGM: no program-level SNBP/SNBT peminat for programs outside the 30 listed.
- IPB: SNBT per program missing (only Agronomi dan Hortikultura = 68, from IDN Times, weak). Peminat missing. No HBS or PSP rows chosen (Ilmu Keluarga dan Konsumen exists; cluster is ambiguous, so skipped).
- UNDIP: no SNBP; no TEK/KOM S1 programs in the retrieved list (only one D4 TEK row), so these clusters are underrepresented, not necessarily absent. Degree "S1" is inferred for non-D4 rows (source did not state it). PSP is Psikologi only.

## Discrepancies / things to check
- UGM: official page shows SNBP = SNBT for every one of the 93 rows. This looks like a single shared figure, or a display or extraction artifact. Both columns were recorded as shown. Check the page by eye.
- IPB: SNBP 2025 vs 2026 differ for the same program (Agribisnis 72 vs 60; Manajemen 60 vs 52; Komunikasi Digital dan Media D4 112 (+24 Sukabumi) vs 84; Bisnis 92 vs 96). IPB's Agronomi dan Hortikultura SNBT 68 comes from an article whose year is not explicit.
- ITB: SNBP 2025 faculty figures (Akurat: FITB 165, FTTM 140, FTI-SP 140, FMIPA-IPA 136...) differ much from the SNBP 2026 figures (FITB 90, FTTM 80, FTI-SP 75...). Totals reported for 2025: SNBP 1,911 admitted (ITB news) and SNBT 1,740 (JPNN, Detik) vs 1,752 (Akurat). The 2026 SNBT faculty table sums to 1,528 per the retrieved summary, which may be lower than 2025 admits. Treat ITB numbers as low-confidence.
- UNDIP: the source's total of 4,352 seats could not be reconciled with the listed rows. Kedokteran Gigi = 15 looks low; this was copied as published.
- Peminat columns come from the 2025 cycle while quotas are 2026 (UI, UNDIP, UGM secondary).
