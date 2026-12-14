"""Pita kecocokan (K2, revisi: dengan label negatif). Ambang adalah PLACEHOLDER [ASUMSI]; turunkan dari data validasi.
Input: probabilitas terkalibrasi (K klaster). Keluaran per klaster: band + peringkat."""
import numpy as np

BANDS = ["Sangat cocok", "Cocok", "Cukup cocok", "Kurang cocok", "Tidak cocok"]
# batas bawah p untuk tiap pita (urut menurun); "Tidak cocok" = sisanya
THRESH = dict(sangat=0.50, cocok=0.25, cukup=0.10, kurang=0.03)
MARGIN_SANGAT = 0.15   # Sangat cocok juga butuh selisih >= ini terhadap peringkat 2
NEAR_TIE = 0.05        # selisih top1-top2 di bawah ini -> penanda "hampir setara"


def assign_bands(p):
    p = np.asarray(p, float)
    order = np.argsort(-p)
    out = []
    for k in range(len(p)):
        v = p[k]
        b = 0 if v >= THRESH["sangat"] else 1 if v >= THRESH["cocok"] else 2 if v >= THRESH["cukup"] else 3 if v >= THRESH["kurang"] else 4
        if b == 0 and p[order[0]] - p[order[1]] < MARGIN_SANGAT:
            b = 1
        out.append(b)
    return np.array(out), order


def explain(p):
    b, order = assign_bands(p)
    near_tie = (p[order[0]] - p[order[1]]) < NEAR_TIE
    return dict(ranked=[dict(rank=i + 1, cluster_idx=int(k), probability=float(p[k]), band=BANDS[b[k]]) for i, k in enumerate(order)],
                near_tie=bool(near_tie))
