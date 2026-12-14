"""Baseline Pipeline 1: regresi logistik vs XGBoost, learning curve, kalibrasi (temperature scaling), ECE.
Jalankan: python -m ml.pipeline1_baseline  (membaca ml/datasets/students.csv)"""
import numpy as np, pandas as pd, yaml, pathlib
from scipy.optimize import minimize_scalar
from scipy.special import softmax
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.metrics import f1_score, log_loss
from xgboost import XGBClassifier
from ml.datagen.generate import generate
from ml.bands import assign_bands, BANDS

cfg = yaml.safe_load(open("ml/datagen/config.yaml"))
d = generate(cfg)
F = d["features"]; ceil = d["info"]
CL = sorted(F.label.unique()); y = F.label.map({c: i for i, c in enumerate(CL)}).to_numpy()
X = F.drop(columns=["label", "elective_group", "school_id"]).to_numpy(float)
Xtv, Xte, ytv, yte = train_test_split(X, y, test_size=0.15, stratify=y, random_state=0)
Xtr, Xcal, ytr, ycal = train_test_split(Xtv, ytv, test_size=0.2, stratify=ytv, random_state=0)

def top3(P, yt): return np.mean([yt[i] in np.argsort(-P[i])[:3] for i in range(len(yt))])
def ece(P, yt, bins=10):
    conf = P.max(1); ok = P.argmax(1) == yt; e = 0
    for lo in np.linspace(0, 1, bins, endpoint=False):
        m = (conf > lo) & (conf <= lo + 1 / bins)
        if m.any(): e += m.mean() * abs(ok[m].mean() - conf[m].mean())
    return e
def xgb(): return XGBClassifier(n_estimators=300, max_depth=3, learning_rate=0.05, subsample=0.8,
                                colsample_bytree=0.7, eval_metric="mlogloss", random_state=0, n_jobs=4)

print(f"Ceiling (setelah noise): top1={ceil['ceiling_top1']:.3f} top3={ceil['ceiling_top3']:.3f}  mayoritas={np.bincount(yte).max()/len(yte):.3f}")
lr = make_pipeline(SimpleImputer(strategy="mean"), StandardScaler(), LogisticRegression(max_iter=2000, C=0.3)).fit(Xtr, ytr)
Plr = lr.predict_proba(Xte)
print(f"LogReg   top1={np.mean(Plr.argmax(1)==yte):.3f} top3={top3(Plr,yte):.3f} macroF1={f1_score(yte,Plr.argmax(1),average='macro'):.3f}")

print("Learning curve XGBoost (top1 / top3):")
for n in [1000, 2000, 3500, len(Xtr)]:
    m = xgb().fit(Xtr[:n], ytr[:n]); P = m.predict_proba(Xte)
    print(f"  n={n:5d}  {np.mean(P.argmax(1)==yte):.3f} / {top3(P,yte):.3f}")

m = xgb().fit(Xtr, ytr)
Pte = m.predict_proba(Xte)
print(f"XGBoost  top1={np.mean(Pte.argmax(1)==yte):.3f} top3={top3(Pte,yte):.3f} macroF1={f1_score(yte,Pte.argmax(1),average='macro'):.3f} logloss={log_loss(yte,Pte):.3f} ECE={ece(Pte,yte):.3f}")
# temperature scaling pada data kalibrasi terpisah
Lcal = np.log(np.clip(m.predict_proba(Xcal), 1e-9, 1)); Lte = np.log(np.clip(Pte, 1e-9, 1))
T = minimize_scalar(lambda t: log_loss(ycal, softmax(Lcal / t, axis=1), labels=range(len(CL))), bounds=(0.3, 5), method="bounded").x
Pc = softmax(Lte / T, axis=1)
print(f"Kalibrasi T={T:.2f}: logloss={log_loss(yte,Pc):.3f} ECE={ece(Pc,yte):.3f}  (argmax tidak berubah)")
print("Pita (placeholder ambang): p_top>=0.50 Sangat cocok:", f"{np.mean(Pc.max(1)>=0.5):.1%}", " 0.25-0.50 Cocok:", f"{np.mean((Pc.max(1)>=0.25)&(Pc.max(1)<0.5)):.1%}")

# Sebaran pita dan posisi label sebenarnya (uji label negatif K2)
cnt = np.zeros(len(BANDS)); true_in = np.zeros(len(BANDS)); allb = np.zeros(len(BANDS))
for i in range(len(yte)):
    b, _ = assign_bands(Pc[i])
    for j in range(len(BANDS)): allb[j] += (b == j).sum()
    true_in[b[yte[i]]] += 1
print("Pita (semua klaster x siswa uji):", {n: f"{a/allb.sum():.1%}" for n, a in zip(BANDS, allb)})
print("Label sebenarnya jatuh di pita:", {n: f"{t/true_in.sum():.1%}" for n, t in zip(BANDS, true_in)})
