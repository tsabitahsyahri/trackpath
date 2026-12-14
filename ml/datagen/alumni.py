"""Generator alumni (spec bagian 6): siswa sintetis -> klaster -> program PTN -> jalur masuk.
Semua bobot kuota yang kosong dan tingkat selektivitas PTN adalah [ASUMSI] (lihat TIER dan fill_quota)."""
import json, pathlib
import numpy as np
import pandas as pd
from .generate import generate
from .constants import CLUSTER_CODES

REF = pathlib.Path(__file__).resolve().parents[1] / "reference" / "ptn_sample.csv"
# [ASUMSI] tingkat selektivitas kasar per PTN (tinggi=+1 ... lebih rendah=-0.5)
TIER = {"UI": 1.0, "ITB": 1.0, "UGM": 1.0, "ITS": 0.5, "UNAIR": 0.5, "IPB": 0.5, "UB": 0.0, "UNDIP": 0.0, "UNESA": -0.5}
TAU = 1.5          # [ASUMSI] lebar preferensi kecocokan kemampuan-selektivitas
P_MANDIRI = 0.10   # [ASUMSI]


def load_programs(path=REF):
    d = pd.read_csv(path)
    d = d[~d.program_name.str.contains("aggregate", case=False, na=False)].copy()   # buang total fakultas ITB
    d = d.drop_duplicates(["university_abbr", "program_name", "degree"]).reset_index(drop=True)
    # kuota kosong -> median kuota klaster (ASUMSI), ditandai
    tot = d[["quota_snbp", "quota_snbt"]].sum(axis=1, min_count=1)
    med = tot.groupby(d.cluster_code).transform("median").fillna(tot.median())
    d["quota_weight"] = tot.fillna(med)
    d["quota_assumed"] = tot.isna()
    ratio = np.log(d.peminat_snbt / d[["quota_snbt"]].iloc[:, 0])
    d["selectivity"] = d.university_abbr.map(TIER) + 0.5 * ((ratio - ratio.mean()) / ratio.std()).fillna(0)
    d["program_key"] = d.university_abbr + "|" + d.program_name + "|" + d.degree
    return d


def generate_alumni(cfg, n=6000, seed=1042):
    d = generate(cfg, seed=seed, n=n)
    F = d["features"].copy()
    prog = load_programs()
    rng = np.random.default_rng(seed + 1)
    ability = (F.overall_mean + 0.2 * F.extracurricular_score / 10)
    ability = ((ability - ability.mean()) / ability.std()).to_numpy()
    chosen, route = [], []
    for i in range(n):
        cand = prog[prog.cluster_code == F.label.iloc[i]]
        if cand.empty:
            chosen.append(None); route.append(None); continue
        w = cand.quota_weight.to_numpy() * np.exp(-((cand.selectivity.to_numpy() - ability[i]) ** 2) / TAU)
        r = cand.iloc[rng.choice(len(cand), p=w / w.sum())]
        chosen.append(r.program_key)
        qa, qt = (r.quota_snbp if pd.notna(r.quota_snbp) else 0), (r.quota_snbt if pd.notna(r.quota_snbt) else 0)
        u = rng.random()
        route.append("MANDIRI" if u < P_MANDIRI else "SNBP" if rng.random() < (qa / (qa + qt) if qa + qt else 0.3) else "SNBT")
    out = pd.DataFrame({
        "alumni_id": range(n), "school_idx": F.school_id.to_numpy(),
        "cohort_year": rng.integers(2023, 2026, size=n), "cluster": F.label.to_numpy(),
        "program_key": chosen, "route": route,
        "elective_groups": F.elective_group.map({0: "mipa", 1: "ips", 2: "mipa|ips"}).to_numpy(),
        "extracurricular_score": F.extracurricular_score.to_numpy(),
        "feature_vector": [json.dumps({k: (None if pd.isna(v) else round(float(v), 3)) for k, v in row.items()})
                           for row in F.drop(columns=["label", "elective_group", "school_id"]).to_dict("records")],
    })
    out = out.dropna(subset=["program_key"]).reset_index(drop=True)
    return out, prog


if __name__ == "__main__":
    import yaml
    cfg = yaml.safe_load(open(pathlib.Path(__file__).with_name("config.yaml")))
    out, prog = generate_alumni(cfg)
    cells = out.program_key.value_counts()
    print(f"alumni={len(out)} program_dipakai={len(cells)}/{len(prog)}  median/sel={cells.median():.0f}  sel<20: {(cells<20).sum()}")
    print("kuota diasumsikan:", int(prog.quota_assumed.sum()), "dari", len(prog), "| rute:", out.route.value_counts(normalize=True).round(2).to_dict())
    outdir = pathlib.Path("ml/datasets"); outdir.mkdir(exist_ok=True)
    out.to_csv(outdir / "alumni_outcomes.csv", index=False)
    prog.to_csv(outdir / "reference_programs.csv", index=False)
