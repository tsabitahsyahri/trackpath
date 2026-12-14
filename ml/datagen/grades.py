"""Pemilihan elektif dan nilai rapor semester 1-5."""
import numpy as np
import pandas as pd
from .constants import SUBJECTS, MIPA, IPS, BASE_SEM12, W_MAT, SUBJECT_GROUP


def _softmax(x):
    e = np.exp(x - x.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)


def choose_electives(z, cfg, rng):
    """Kembalikan list set mapel elektif (semester 3-5) per siswa, dan kelompok pilihan."""
    n = len(z)
    a = cfg["electives"]["group_logit_scale"]
    mipa_s = a * (z[:, 0] + z[:, 1] + z[:, 2]) / 1.7
    ips_s = a * (z[:, 3] + z[:, 4]) / 1.4
    mixed_s = np.full(n, 0.2 * a)
    pg = _softmax(np.stack([mipa_s, ips_s, mixed_s], axis=1))
    grp = np.array([rng.choice(3, p=p) for p in pg])  # 0 MIPA, 1 IPS, 2 campuran
    idx = {s: i for i, s in enumerate(SUBJECTS)}

    def pick(zi, pool, k):
        score = np.array([W_MAT[idx[s]] @ zi * 0.3 for s in pool]) + rng.gumbel(size=len(pool))
        return [pool[j] for j in np.argsort(-score)[:k]]

    out = []
    for i in range(n):
        if grp[i] == 0:
            e = pick(z[i], MIPA, 4)
        elif grp[i] == 1:
            e = pick(z[i], IPS, rng.choice([3, 4]))
        else:
            e = pick(z[i], MIPA, 2) + pick(z[i], IPS, 2)
        out.append(set(e) | {"MAT", "BIND", "BING"})
    return out, grp


def generate_grades(z, g, school, u_school, electives, cfg, rng):
    """Tabel long: student_id, semester, subject, score."""
    gc = cfg["grades"]
    n = len(z)
    idx = {s: i for i, s in enumerate(SUBJECTS)}
    mu_m = gc["mu_m"] + rng.normal(0, gc["mu_m_jitter_sd"], size=len(SUBJECTS))
    slope_i = rng.normal(gc["mu_slope"], gc["slope_sd_student"], size=n)
    rows = []
    for m in SUBJECTS:
        k = idx[m]
        base = mu_m[k] + gc["sd_g"] * g + gc["w_scale"] * (z @ W_MAT[k]) + u_school[school]
        slope = slope_i + rng.normal(0, gc["slope_sd_subject"], size=n)
        for t in range(1, cfg["semesters"] + 1):
            if t <= 2:
                taken = np.full(n, m in BASE_SEM12)
            else:
                taken = np.array([m in e for e in electives]) if SUBJECT_GROUP[m] != "umum" else np.ones(n, bool)
            if not taken.any():
                continue
            sc = np.clip(base + slope * (t - 1) + rng.normal(0, gc["noise_sd"], size=n), 0, 100)
            rows.append(pd.DataFrame({"student_id": np.where(taken)[0], "semester": t,
                                      "subject": m, "score": np.round(sc[taken], 1)}))
    df = pd.concat(rows, ignore_index=True)
    return df.sort_values(["student_id", "semester", "subject"]).reset_index(drop=True)
