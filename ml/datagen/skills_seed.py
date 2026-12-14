"""Gabungkan hasil riset skill menjadi ml/reference/career_skills_final.csv dan ml/seed/career_skills_seed.sql.
Pakai: python -m ml.datagen.skills_seed <skills_IT_bisnis.csv> <skills_nonIT.csv> <deskripsi.json>"""
import sys, json, pathlib
import pandas as pd

NAMES = {"SWE": "Software Engineer", "DA": "Data Analyst", "UX": "UI/UX Designer", "DM": "Digital Marketing Specialist",
         "BA": "Business Analyst", "ACC": "Akuntan/Auditor", "TCH": "Guru/Pendidik", "NRS": "Perawat", "LAW": "Hukum", "CIV": "Teknik Sipil"}
q = lambda s: "NULL" if s is None or s != s else "'" + str(s).replace("'", "''") + "'"
num = lambda v: "NULL" if v != v else f"{float(v):.2f}"


def main(a, b, desc_json):
    d = pd.concat([pd.read_csv(a), pd.read_csv(b)], ignore_index=True)
    d["kind"] = d["kind"].replace({"tool": "hard"})
    d["career_name"] = d.career_key.map(NAMES)
    desc = json.load(open(desc_json))
    ref = pathlib.Path("ml/reference"); ref.mkdir(parents=True, exist_ok=True)
    d[["career_key", "career_name", "skill_name", "kind", "required_level", "demand_share_pct", "n_postings_basis", "basis", "confidence", "source_url", "note"]].to_csv(ref / "career_skills_final.csv", index=False)
    L = ["-- Dibuat oleh ml/datagen/skills_seed.py dari ml/reference/career_skills_final.csv. Jalankan setelah 001_schema.sql.",
         "-- required_level: pita 25/50/75 (penilaian/judgement, lihat kolom basis di CSV). demand_share hanya diisi bila dihitung dari dataset.", "begin;"]
    L.append("insert into public.careers (name, description) values\n" + ",\n".join(
        f"  ({q(NAMES[k])}, {q(desc.get(k))})" for k in NAMES) + "\non conflict (name) do nothing;")
    sk = d.drop_duplicates("skill_name")
    L.append("insert into public.skills (name, kind) values\n" + ",\n".join(
        f"  ({q(r.skill_name)}, {q(r.kind)}::public.skill_kind)" for r in sk.itertuples()) + "\non conflict (name) do nothing;")
    L.append("insert into public.career_skill_requirements (career_id, skill_id, required_level, demand_share)\nselect c.id, s.id, v.lvl, v.ds from (values\n" + ",\n".join(
        f"  ({q(r.career_name)}, {q(r.skill_name)}, {int(r.required_level)}::smallint, {num(r.demand_share_pct)}::numeric)" for r in d.drop_duplicates(['career_key', 'skill_name']).itertuples())
        + "\n) as v(cname, sname, lvl, ds) join public.careers c on c.name = v.cname join public.skills s on s.name = v.sname\non conflict (career_id, skill_id) do nothing;")
    L.append("commit;")
    out = pathlib.Path("ml/seed"); out.mkdir(exist_ok=True)
    (out / "career_skills_seed.sql").write_text("\n".join(L) + "\n", encoding="utf-8")
    print(len(d), "baris,", d.skill_name.nunique(), "skill unik,", d.career_key.nunique(), "karier")


if __name__ == "__main__":
    main(*sys.argv[1:4])
