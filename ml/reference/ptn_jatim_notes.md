# PTN Jatim sample: notes

CSV: /home/claude/research_notes/PTN/ptn_jatim.csv (88 rows: UNAIR 24, ITS 15, UB 25, UNESA 24). No earlier CSV existed, so it was built from scratch. All cities are in Jawa Timur: UNAIR, ITS, UNESA in Surabaya; UB in Malang.

## Key caveat
No official program-level table was retrieved for any of the four universities. This session could not read the official SNPMB portal pages, and the third-party mirror domains (a `run.app` site and mediaedukasi.id) were blocked by the proxy. I did not try to work around that. Every program-level number comes from a secondary source or a faculty site, each named per row in `source_url`. Re-verify against snpmb.id or the university admission pages before final use.

## Sources and years
- **UNAIR (2026/2027, SNBP + SNBT, 24 programs):** [GNFI, 2026-05-26](https://www.goodnewsfromindonesia.id/2026/05/26/daya-tampung-unair-2026-lengkap-untuk-jalur-snbp-snbt-dan-mandiri), citing PPMB UNAIR. Figures are labelled "(Minimum)". The article lists 44 programs; 24 were sampled. No peminat.
- **ITS:**
  - [Tirto (2025-10-08)](https://tirto.id/daftar-jurusan-terfavorit-di-its-dan-cek-daya-tampungnya-g8nZ), citing ITS Instagram data: SNBT 2025 daya tampung and peminat for 10 programs. SNBP quota not available.
  - [Tirto hqnT](https://tirto.id/daya-tampung-snbp-snbt-2026-its-ipb-unesa-link-cek-hqnT): SNBT 2025 peminat for 4 more programs (Teknik Mesin, Teknik Elektro, Sistem Informasi, Teknik Sipil S1), no quota.
  - [ITS News](https://www.its.ac.id/news/its-targetkan-terima-7-160-mahasiswa-baru-pada-snpmb-2026/) gives 2026 campus totals only (see below).
  - [ITS SNBT page](https://www.its.ac.id/admission/snbt/): confirms the program name S1 Studi Pembangunan, with no quota.
- **UB (2026, SNBT only, 25 programs):** [Jambi provincial portal, updated 2026-04-19](https://portalbpsdm.jambiprov.go.id/artikel/pekerjaan-pendidikan/cek-daya-tampung-snbt-2026-ub-dengan-total-5-833-kursi/), which says it draws on the UB site. No SNBP and no peminat found.
- **UNESA:**
  - [Mamikos](https://mamikos.com/info/daya-tampung-dan-peminat-unesa-surabaya-mhs/), citing Sipenmaru UNESA, 2026/2027: SNBP and SNBT for Fakultas Ilmu Pendidikan only (8 programs).
  - [FISIPOL UNESA site, 2026-03-31](https://ips.fisipol.unesa.ac.id/post/peluang-besar-masuk-universitas-negeri-surabaya-pendidikan-ips-fisipol-hadirkan-90-kuota-pada-snbt-2026): SNBT 2026 for 10 FISIPOL programs.
  - [Kampus 5 Magetan page](https://akuntansi.kampus5.unesa.ac.id/post/daya-tampung-program-studi-kampus-5-unesa-tahun-2026-diumumkan): program names only, no quotas.
  - Tirto hqnT: SNBT 2025 peminat for Teknik Sipil, Teknik Informatika, Gizi (no quota). Peminat for Psikologi and PGSD sit in the `note` column because their quota year is 2026.

## Campus totals (ITS 2026, from ITS News)
- SNBP: 1,639 seats.
- SNBT: 2,503 seats.
- Mandiri: 3,018 seats.
- Total regular S1/D4: 7,160 seats. The 380 IUP seats are separate.
- No per-program breakdown is given.

## Cluster coverage
- **UNAIR:** KES, AGR, EKB, HSK, PSP, HBS, SNS, KOM, TEK (all 9).
- **ITS:** TEK, KOM, SNS, KES, EKB, HSK (via the Studi Pembangunan name). AGR, PSP and HBS were not checked or found, so they are not claimed.
- **UB:** all 9.
- **UNESA:** PSP, HSK, EKB, SNS (one row, a judgement call), plus TEK, KOM and KES with peminat only. AGR and HBS were not found. UNESA's language and arts, sports, MIPA, engineering, economics and vocational faculties had headings only in the Mamikos page text.

## Gaps
- No SNBP quotas for ITS, UB, or the UNESA FISIPOL programs.
- Peminat for UNAIR, UB and most UNESA programs not found. Peminat values only exist for ITS and a few UNESA rows, all SNBT 2025.
- Degree level (S1 vs D4) is not stated in the UNAIR, UB or UNESA sources and was set to S1 from the program names, which are all sarjana programs. Only the ITS ranking states D4 explicitly.
- The `peminat_snbt` column is filled only when its year equals `quota_year`.

## Discrepancies
- **UB article totals:** the article headline says 5,833 seats, but the listed programs sum to about 5,333. Faculty subtotals also disagree with their program lists: Pertanian is stated as 511 vs 567 summed, and FPIK as 328 vs 448 summed. It also says seven Teknik programs but lists eight. Treat UB program figures as unverified.
- **ITS Teknik Sipil:** Tirto lists it as D4 with peminat 2,433 in one article. Another article gives Teknik Sipil SNBT 2025 peminat 1,350. These are probably the D4 and S1 programs, but the source does not say so. Both appear as separate rows.
- **ITS ranking:** Tirto does not state in the ranking itself that the figures are SNBT. The year and SNBT label come from its keketatan section. Teknik Industri peminat 1,515 matches the other Tirto article.
- **UNAIR:** SNBP is higher than SNBT for some programs (e.g. Fisika 32/24, Akuakultur 64/48). This is as published, but these are "minimum" figures and may not equal final quotas.
- **UNESA SNBP data:** the Mamikos article is titled "SNBP 2026" but carries both SNBP and SNBT columns. The Tirto article said UNESA and ITS 2026 quotas were still "sedang dalam proses" on SNPMB at its writing, so figures may have been updated since.
- **Blocked sources:** the SNPMB-mirror links in the Tirto article (`sidatagrun-...run.app`) were blocked by the proxy, so SNPMB-sourced 2026 ITS and UNESA tables were not checked.
