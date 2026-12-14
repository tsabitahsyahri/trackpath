"""Hasilkan ml/seed/reference_seed.sql: program_clusters, universities, study_programs, university_programs.
Tempel di Supabase SQL Editor SETELAH 001_schema.sql. Aman dijalankan ulang (ON CONFLICT DO NOTHING)."""
import pathlib
from .alumni import load_programs
from .constants import CLUSTERS

q = lambda s: "NULL" if s is None or s != s else "'" + str(s).replace("'", "''") + "'"
n = lambda v: "NULL" if v != v or v is None else str(int(float(v)))
import re
yr = lambda v: (lambda m: m[-1] if m else "NULL")(re.findall(r"\d{4}", str(v)))
d = load_programs()
L = ["-- Dibuat oleh ml/datagen/seed_sql.py. Sumber dan keyakinan per baris: ml/reference/ptn_sample.csv", "begin;"]
L.append("insert into public.program_clusters (code, name) values\n" + ",\n".join(f"  ({q(c[0])}, {q(c[1])})" for c in CLUSTERS) + "\non conflict (code) do nothing;")
u = d.drop_duplicates("university_abbr")
L.append("insert into public.universities (name, abbr, city, province) values\n" + ",\n".join(
    f"  ({q(r.university_name)}, {q(r.university_abbr)}, {q(r.city)}, {q(r.province)})" for r in u.itertuples()) + "\non conflict (name) do nothing;")
sp = d.drop_duplicates("program_name")      # study_programs.name unik; klaster = kemunculan pertama
L.append("insert into public.study_programs (name, cluster_id)\nselect v.name, c.id from (values\n" + ",\n".join(
    f"  ({q(r.program_name)}, {q(r.cluster_code)})" for r in sp.itertuples()) + "\n) as v(name, code) join public.program_clusters c on c.code = v.code\non conflict (name) do nothing;")
L.append("insert into public.university_programs (university_id, study_program_id, quota_snbp, quota_snbt, quota_year)\nselect u.id, s.id, v.qa, v.qt, v.yr from (values\n" + ",\n".join(
    f"  ({q(r.university_abbr)}, {q(r.program_name)}, {n(r.quota_snbp)}::int, {n(r.quota_snbt)}::int, {yr(r.quota_year)}::smallint)" for r in d.drop_duplicates(["university_abbr", "program_name"]).itertuples())
    + "\n) as v(abbr, pname, qa, qt, yr) join public.universities u on u.abbr = v.abbr join public.study_programs s on s.name = v.pname\non conflict (university_id, study_program_id) do nothing;")
L.append("commit;")
out = pathlib.Path("ml/seed"); out.mkdir(exist_ok=True)
(out / "reference_seed.sql").write_text("\n".join(L) + "\n", encoding="utf-8")
print("tertulis", out / "reference_seed.sql", len(d), "baris")
