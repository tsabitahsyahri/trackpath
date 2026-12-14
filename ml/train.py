"""Latih Pipeline 1 (XGBoost + temperature scaling) dan Pipeline 2 (K-NN) pada data SINTETIS, simpan ke backend/artifacts/.
Jalankan dari root repo: python -m ml.train"""
import datetime, json, pathlib
import joblib, numpy as np, yaml
from scipy.optimize import minimize_scalar
from scipy.special import softmax
from sklearn.metrics import log_loss
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier
from ml.datagen.alumni import generate_alumni, load_programs
from ml.datagen.constants import CLUSTERS
from ml.datagen.generate import generate
from ml.recommend import ProgramRecommender
import ml.bands as bands

OUT = pathlib.Path("backend/artifacts")


def main():
    cfg = yaml.safe_load(open("ml/datagen/config.yaml"))
    d = generate(cfg)
    F = d["features"]
    codes = [c[0] for c in CLUSTERS]
    feats = [c for c in F.columns if c not in ("label", "elective_group", "school_id")]
    X = F[feats].to_numpy(float); y = F.label.map({c: i for i, c in enumerate(codes)}).to_numpy()
    Xtv, Xte, ytv, yte = train_test_split(X, y, test_size=0.15, stratify=y, random_state=0)
    Xtr, Xcal, ytr, ycal = train_test_split(Xtv, ytv, test_size=0.2, stratify=ytv, random_state=0)
    m = XGBClassifier(n_estimators=300, max_depth=3, learning_rate=0.05, subsample=0.8, colsample_bytree=0.7,
                      eval_metric="mlogloss", random_state=0, n_jobs=4).fit(Xtr, ytr)
    Lcal = np.log(np.clip(m.predict_proba(Xcal), 1e-9, 1))
    T = float(minimize_scalar(lambda t: log_loss(ycal, softmax(Lcal / t, axis=1), labels=range(len(codes))), bounds=(0.3, 5), method="bounded").x)
    Pte = softmax(np.log(np.clip(m.predict_proba(Xte), 1e-9, 1)) / T, axis=1)
    top3 = float(np.mean([yte[i] in np.argsort(-Pte[i])[:3] for i in range(len(yte))]))
    version = f"p1-xgb-synth-{datetime.date.today():%Y%m%d}-seed{cfg['seed']}"
    alumni, prog = generate_alumni(cfg)
    rec = ProgramRecommender(k=30).fit(alumni)
    OUT.mkdir(parents=True, exist_ok=True)
    m.save_model(OUT / "p1_xgb.json")
    joblib.dump(rec, OUT / "p2_recommender.joblib")
    meta = dict(model_version=version, provenance="SYNTHETIC", classes=codes, class_names=[c[1] for c in CLUSTERS],
                feature_names=feats, temperature=T, metrics=dict(top1=float(np.mean(Pte.argmax(1) == yte)), top3=top3, n_test=int(len(yte))),
                ceiling_top1=d["info"]["ceiling_top1"], ceiling_top3=d["info"]["ceiling_top3"], n_students=len(F), n_alumni=len(alumni),
                bands=dict(thresholds=bands.THRESH, margin_sangat=bands.MARGIN_SANGAT, near_tie=bands.NEAR_TIE),
                programs={r.program_key: dict(university_abbr=r.university_abbr, university=r.university_name, program=r.program_name,
                                              degree=r.degree, cluster=r.cluster_code, city=r.city) for r in prog.itertuples()})
    json.dump(meta, open(OUT / "meta.json", "w"), ensure_ascii=False, indent=1)
    print(version, "T=%.2f" % T, meta["metrics"], "artifacts ->", OUT)


if __name__ == "__main__":
    main()
