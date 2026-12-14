"""Fitur turunan (spec bagian 7)."""
import numpy as np
import pandas as pd
from .constants import SUBJECTS, MIPA, IPS, INTEREST_NAMES


def build_features(grades, electives, eks, interests, school, n):
    rows = {}
    g = grades.copy()
    for m in SUBJECTS:
        gm = g[g.subject == m]
        grp = gm.groupby("student_id")
        mean = grp.score.mean()
        last = gm.sort_values("semester").groupby("student_id").score.last()

        def slope(d):
            return np.polyfit(d.semester, d.score, 1)[0] if d.semester.nunique() > 1 else np.nan
        sl = pd.Series({sid: slope(d) for sid, d in grp}, dtype=float)
        rows[f"{m}_mean"], rows[f"{m}_slope"], rows[f"{m}_last"] = mean, sl, last
    F = pd.DataFrame(rows).reindex(range(n))
    per_sem = g.groupby(["student_id", "semester"]).score.mean().unstack()
    F["overall_mean"] = g.groupby("student_id").score.mean()
    F["overall_slope"] = per_sem.apply(lambda r: np.polyfit(r.dropna().index.astype(float), r.dropna().values, 1)[0] if r.notna().sum() > 1 else np.nan, axis=1)
    F["overall_std"] = g.groupby("student_id").score.std()
    F["taken_mipa"] = [len(e & set(MIPA)) for e in electives]
    F["taken_ips"] = [len(e & set(IPS)) for e in electives]
    F["extracurricular_score"] = eks
    for j, name in enumerate(INTEREST_NAMES):
        F[f"interest_{j}"] = interests[:, j]
    F["school_id"] = school
    F.index.name = "student_id"
    return F
