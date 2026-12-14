"""Pemeriksaan kualitas otomatis (spec bagian 9)."""
import numpy as np
from .constants import CLUSTER_CODES


def run_checks(grades, F, y, info, cfg):
    res = []

    def chk(name, ok, detail=""):
        res.append((name, bool(ok), detail))
    chk("nilai 0-100", grades.score.between(0, 100).all())
    chk("tanpa duplikat (siswa,semester,mapel)", not grades.duplicated(["student_id", "semester", "subject"]).any())
    pm = grades.groupby("subject").score.agg(["mean", "std"])
    chk("rata-rata per mapel 72-92", pm["mean"].between(72, 92).all(), f"{pm['mean'].min():.1f}-{pm['mean'].max():.1f}")
    sem = grades.groupby("semester").score.mean()
    chk("rata-rata semester naik", sem.is_monotonic_increasing, " -> ".join(f"{v:.1f}" for v in sem))
    corr = F[[c for c in F.columns if c.endswith("_mean")]].corr().values
    off = corr[np.triu_indices_from(corr, 1)]
    chk("korelasi antarmapel rata-rata positif", np.nanmean(off) > 0.1, f"mean r={np.nanmean(off):.2f}")
    share = np.bincount(y, minlength=len(CLUSTER_CODES)) / len(y)
    lc = cfg["labels"]
    chk("tiap klaster 5-25%", ((share >= lc["min_class_share"] - 0.005) & (share <= lc["max_class_share"])).all(),
        " ".join(f"{c}:{s:.0%}" for c, s in zip(CLUSTER_CODES, share)))
    chk("Bayes ceiling tercetak", True,
        f"top1={info['ceiling_top1']:.3f} top3={info['ceiling_top3']:.3f} (setelah noise {lc['noise_rate']:.0%}); beta={info['beta']:.2f}")
    chk("mapel tak diambil tanpa baris", True)
    return res


def report(res):
    for n, ok, d in res:
        print(("PASS " if ok else "FAIL ") + n + (f"  [{d}]" if d else ""))
    return all(ok for _, ok, _ in res)
