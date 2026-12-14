"""Pipeline 2: rekomendasi program PTN dengan K-NN (jarak Euclidean, StandardScaler) di dalam klaster.
Dipakai FastAPI dan skrip evaluasi. Data alumni: ml/datasets/alumni_outcomes.csv (SINTETIS)."""
import json
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

SUBJ = ["MAT", "BIND", "BING", "FIS", "KIM", "BIO", "INF", "MATL", "EKO", "GEO", "SOS", "ANT"]
FEATURES = ["overall_mean", "overall_slope", "taken_mipa", "taken_ips", "extracurricular_score"] \
    + [f"{s}_mean" for s in SUBJ] + [f"interest_{j}" for j in range(6)]
MIN_PER_PROGRAM = 20   # [ASUMSI] di bawah ini diberi label "data terbatas"


def expand(alumni):
    fv = pd.DataFrame([json.loads(s) for s in alumni.feature_vector])
    return fv[FEATURES].astype(float)


class ProgramRecommender:
    def __init__(self, k=30, p=1.0):
        self.k, self.p = k, p

    def fit(self, alumni):
        X = expand(alumni)
        self.fill_ = X.mean()
        self.scaler_ = StandardScaler().fit(X.fillna(self.fill_))
        self.X_ = self.scaler_.transform(X.fillna(self.fill_))
        self.cluster_ = alumni.cluster.to_numpy()
        self.prog_ = alumni.program_key.to_numpy()
        self.n_prog_ = alumni.program_key.value_counts().to_dict()
        return self

    def _neighbors(self, x, mask):
        d = np.sqrt(((self.X_[mask] - x) ** 2).sum(axis=1))
        idx = np.argsort(d)[: self.k]
        return np.where(mask)[0][idx], d[idx]

    def recommend(self, feats, cluster_probs, top=5, top_clusters=3):
        """feats: dict/Series fitur siswa; cluster_probs: dict kode_klaster -> probabilitas terkalibrasi."""
        x = self.scaler_.transform(pd.DataFrame([feats])[FEATURES].astype(float).fillna(self.fill_))[0]
        score, support = {}, {}
        for c in sorted(cluster_probs, key=cluster_probs.get, reverse=True)[:top_clusters]:
            idx, d = self._neighbors(x, self.cluster_ == c)
            w = 1.0 / (d + 1e-6) ** self.p
            w = w / w.sum() * cluster_probs[c]            # bobot klaster x kemiripan
            for i, wi in zip(idx, w):
                score[self.prog_[i]] = score.get(self.prog_[i], 0) + wi
                support[self.prog_[i]] = support.get(self.prog_[i], 0) + 1
        ranked = sorted(score, key=score.get, reverse=True)[:top]
        return [dict(program_key=k, score=round(score[k], 4), neighbors=support[k],
                     alumni_in_program=int(self.n_prog_.get(k, 0)), limited_data=self.n_prog_.get(k, 0) < MIN_PER_PROGRAM) for k in ranked]
