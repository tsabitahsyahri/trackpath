"""Evaluasi Pipeline 2 pada alumni sintetis: hit@1/3/5 untuk program sebenarnya. Jalankan: python -m ml.pipeline2_eval"""
import numpy as np, pandas as pd, yaml
from sklearn.model_selection import train_test_split
from ml.recommend import ProgramRecommender, expand, FEATURES
from ml.datagen.alumni import generate_alumni

cfg = yaml.safe_load(open("ml/datagen/config.yaml"))
alumni, prog = generate_alumni(cfg)
tr, te = train_test_split(alumni, test_size=0.2, random_state=0, stratify=alumni.cluster)
te = te.reset_index(drop=True)
Xte = expand(te)
clusters = sorted(alumni.cluster.unique())

def run(k, oracle_cluster=True, n=600):
    rec = ProgramRecommender(k=k).fit(tr)
    hits = {1: 0, 3: 0, 5: 0}
    for i in range(n):
        probs = {c: (1.0 if c == te.cluster[i] else 0.0) for c in clusters} if oracle_cluster else None
        out = rec.recommend(Xte.iloc[i], probs, top=5, top_clusters=1)
        keys = [o["program_key"] for o in out]
        for h in hits: hits[h] += te.program_key[i] in keys[:h]
    return {h: v / n for h, v in hits.items()}

# baseline populer: program paling sering di klaster itu
pop = tr.groupby("cluster").program_key.agg(lambda s: s.value_counts().index[:5].tolist())
b = {h: np.mean([te.program_key[i] in pop[te.cluster[i]][:h] for i in range(len(te))]) for h in (1, 3, 5)}
print("Baseline populer-per-klaster hit@1/3/5:", {h: round(v, 3) for h, v in b.items()})
for k in (10, 20, 30, 50, 80):
    r = run(k)
    print(f"K-NN k={k:3d} (klaster benar) hit@1/3/5:", {h: round(v, 3) for h, v in r.items()})
cells = alumni.program_key.value_counts()
print(f"alumni={len(alumni)} program={len(cells)} median/program={cells.median():.0f} <20: {(cells<20).sum()}")
