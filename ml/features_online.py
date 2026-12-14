"""Bangun fitur satu siswa dari data Supabase (nilai, ekskul, minat) dengan fungsi yang sama dengan data latih.
KETIDAKSELARASAN yang diketahui (train/serve skew): di data latih `extracurricular_score` memakai kolom 'prestasi';
tabel student_activities tidak punya kolom itu, jadi prestasi diduga dari kata kunci di deskripsi."""
import re
import numpy as np
import pandas as pd
from ml.datagen.features import build_features
from ml.datagen.constants import INTEREST_NAMES, SUBJECTS

_ACH = re.compile(r"juara|prestasi|medali|olimpiade|finalis|peringkat", re.I)


def interests_vector(academic_interests):
    v = np.zeros((1, len(INTEREST_NAMES)))
    for s in academic_interests or []:
        s = s.lower().strip()
        for j, name in enumerate(INTEREST_NAMES):
            if s == name.lower() or s in name.lower() or name.lower() in s:
                v[0, j] = 1
    return v


def eks_score(activities):
    if not activities:
        return 0.0
    n = len(activities)
    chair = any(str(a.get("role") or "").lower() in ("ketua", "chair") for a in activities)
    ach = any(_ACH.search(str(a.get("description") or "")) for a in activities)
    return float(min(100, 12 * n + 15 * chair + 20 * ach))


def build_student_features(grades, activities, academic_interests, feature_names):
    """grades: list of {semester, code, score}. Mengembalikan DataFrame 1 baris berurutan sesuai feature_names."""
    g = pd.DataFrame(grades).rename(columns={"code": "subject"})
    g = g[g.subject.isin(SUBJECTS)].copy()
    g["student_id"] = 0
    g["score"] = g["score"].astype(float); g["semester"] = g["semester"].astype(int)
    elect = {s for s in g[g.semester >= 3].subject.unique()} | {"MAT", "BIND", "BING"}
    F = build_features(g, [elect], np.array([eks_score(activities)]), interests_vector(academic_interests), np.array([0]), 1)
    return F.reindex(columns=feature_names)
