"""Ekstrakurikuler, skor ekskul, minat."""
import numpy as np
import pandas as pd
from .constants import ACT_NAMES, ACT_DIM, INTEREST_NAMES


def generate_activities(z, cfg, rng):
    ac = cfg["activities"]
    n = len(z)
    cnt = rng.poisson(ac["poisson_mean"], size=n)
    rows = []
    for i in range(n):
        if cnt[i] == 0:
            continue
        logit = np.array([1.0 * z[i, d] if d is not None else 0.0 for d in ACT_DIM])
        logit[ACT_NAMES.index("Organisasi dan OSIS")] += 0.0
        p = np.exp(logit - logit.max()); p /= p.sum()
        cats = rng.choice(len(ACT_NAMES), size=cnt[i], replace=True, p=p)
        for c in cats:
            r = rng.random()
            role = "Ketua" if r < ac["p_chair"] else "Pengurus" if r < ac["p_chair"] + ac["p_officer"] else "Anggota"
            rows.append(dict(student_id=i, category=ACT_NAMES[c], name=ACT_NAMES[c], role=role,
                             achievement=bool(rng.random() < ac["p_achievement"])))
    act = pd.DataFrame(rows, columns=["student_id", "category", "name", "role", "achievement"])
    g = act.groupby("student_id")
    score = (12 * g.size() + 15 * g["role"].apply(lambda s: int((s == "Ketua").any()))
             + 20 * g["achievement"].apply(lambda s: int(s.any()))).clip(upper=100)
    eks = pd.Series(0.0, index=range(n)); eks.loc[score.index] = score
    return act, eks.to_numpy()


def generate_interests(z, cfg, rng):
    """Dua dimensi laten teratas -> minat; sebagian diganti acak. Kembalikan matriks 0/1 (n,6)."""
    n = len(z)
    top2 = np.argsort(-z, axis=1)[:, :2]
    M = np.zeros((n, len(INTEREST_NAMES)))
    for i in range(n):
        M[i, top2[i]] = 1
        if rng.random() < cfg["interests"]["random_replace_rate"]:
            M[i] = 0
            M[i, rng.choice(len(INTEREST_NAMES), 2, replace=False)] = 1
    return M
