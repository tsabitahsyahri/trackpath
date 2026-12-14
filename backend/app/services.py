"""Logika tiga endpoint. Probabilitas -> pita lewat ml.bands; semua hasil ditandai provenance sesuai artefak model."""
import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from scipy.special import softmax
from xgboost import XGBClassifier
import ml.bands as bands
from ml.features_online import build_student_features

DISCLAIMER = ("Hasil ini perkiraan dari model yang dilatih dengan data simulasi (sintetis), bukan penilaian resmi dan bukan jaminan "
              "keberhasilan. Pakai sebagai bahan diskusi dengan Guru BK.")


class ModelStore:
    def __init__(self, directory):
        d = Path(directory)
        self.meta = json.load(open(d / "meta.json"))
        self.xgb = XGBClassifier(); self.xgb.load_model(d / "p1_xgb.json")
        self.rec = joblib.load(d / "p2_recommender.joblib")      # hanya muat artefak buatan sendiri (pickle)
        self.version = self.meta["model_version"]; self.provenance = self.meta["provenance"]


class DataError(Exception):
    pass


def _features(repo, models, student_id):
    grades = repo.get_grades(student_id)
    if not grades:
        raise DataError("Belum ada data nilai rapor untuk siswa ini.")
    st = repo.get_student(student_id) or {}
    F = build_student_features(grades, repo.get_activities(student_id), st.get("academic_interests"), models.meta["feature_names"])
    n_sem = len({g["semester"] for g in grades})
    return F, n_sem


def cluster_probs(models, F):
    p = models.xgb.predict_proba(F.to_numpy(float))[0]
    return softmax(np.log(np.clip(p, 1e-9, 1)) / models.meta["temperature"])


POSITIVE = ("Sangat cocok", "Cocok", "Cukup cocok")


def select_recommended(ranked):
    """Maksimal 3 klaster berpita positif. Bila tidak ada satu pun, tampilkan peringkat 1 saja dan tandai tidak pasti."""
    pos = [r for r in ranked if r["band"] in POSITIVE][:3]
    return (pos, False) if pos else (ranked[:1], True)


def predict_study_program(repo, models, student_id):
    F, n_sem = _features(repo, models, student_id)
    p = cluster_probs(models, F)
    ex = bands.explain(p)
    names, codes = models.meta["class_names"], models.meta["classes"]
    ranked = [dict(rank=r["rank"], cluster_code=codes[r["cluster_idx"]], cluster_name=names[r["cluster_idx"]],
                   band=r["band"], probability=round(r["probability"], 4)) for r in ex["ranked"]]
    recommended, uncertain = select_recommended(ranked)
    return dict(recommended=recommended, uncertain=uncertain, all_clusters=ranked, near_tie=ex["near_tie"], semesters_used=n_sem,
                low_data=n_sem < 3, model_version=models.version, provenance=models.provenance, disclaimer=DISCLAIMER), \
        dict(features_nan=int(F.isna().sum().sum()), semesters=n_sem), p


def recommend_universities(repo, models, student_id):
    F, n_sem = _features(repo, models, student_id)
    p = cluster_probs(models, F)
    codes = models.meta["classes"]
    recs = models.rec.recommend(F.iloc[0], {c: float(v) for c, v in zip(codes, p)}, top=5, top_clusters=3)
    out = []
    for r in recs:
        info = models.meta["programs"].get(r["program_key"], {})
        out.append(dict(program=info.get("program"), degree=info.get("degree"), university=info.get("university"),
                        university_abbr=info.get("university_abbr"), city=info.get("city"), cluster_code=info.get("cluster"),
                        similarity_score=r["score"], neighbors=r["neighbors"], limited_data=r["limited_data"]))
    res = dict(programs=out, semesters_used=n_sem, low_data=n_sem < 3, model_version=models.version, provenance=models.provenance,
               note="Skor kemiripan hanya untuk mengurutkan, bukan peluang diterima. Kuota dan peminat berasal dari sumber sekunder dan perlu dicek ke snpmb.id.",
               disclaimer=DISCLAIMER)
    return res, dict(semesters=n_sem)


def _priority(gap):
    return "high" if gap >= 50 else "medium" if gap >= 25 else "low" if gap > 0 else "none"


def analyze_skill_gap(repo, student_id, career_id, provenance="SYNTHETIC"):
    career = repo.get_career(career_id)
    if not career:
        raise DataError("Karier tidak ditemukan.")
    levels = repo.get_skill_levels(student_id)
    items = []
    for rq in career["requirements"]:
        cur = levels.get(rq["skill"])
        gap = max(0, rq["required_level"] - (cur or 0))
        items.append(dict(skill=rq["skill"], kind=rq["kind"], required_level=rq["required_level"], current_level=cur,
                          assessed=cur is not None, gap=gap, priority=_priority(gap), demand_share=rq["demand_share"]))
    order = {"high": 0, "medium": 1, "low": 2, "none": 3}
    items.sort(key=lambda i: (order[i["priority"]], -i["gap"], -(i["demand_share"] or 0)))
    cnt = {k: sum(i["priority"] == k for i in items) for k in order}
    unassessed = sum(not i["assessed"] for i in items)
    res = dict(career=dict(id=career["id"], name=career["name"]), items=items, summary=cnt, unassessed=unassessed,
               readiness_pct=round(100 * (1 - sum(i["gap"] for i in items) / max(1, sum(i["required_level"] for i in items))), 1),
               provenance=provenance,
               note="Level target adalah penilaian penyusun (pita 25/50/75) dari sumber O*NET, SKKNI, dan lowongan; bukan standar resmi." +
                    (" Beberapa skill belum dinilai dan dihitung sebagai level 0." if unassessed else ""),
               disclaimer=DISCLAIMER)
    return res, dict(levels_given=len(levels))
