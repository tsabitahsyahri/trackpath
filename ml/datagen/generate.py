"""CLI: python -m ml.datagen.generate --seed 42 [--n 6000] [--out ml/datasets]"""
import argparse, hashlib, pathlib, yaml
import numpy as np
import pandas as pd
from .latent import sample_latent
from .grades import choose_electives, generate_grades
from .activities import generate_activities, generate_interests
from .labels import eks_match, fit_beta_bias, probs, ceilings, sample_labels
from .features import build_features
from .checks import run_checks, report
from .constants import CLUSTER_CODES


def generate(cfg, seed=None, n=None):
    seed = cfg["seed"] if seed is None else seed
    n = n or cfg["n_students"]
    rng = np.random.default_rng(seed)
    z, g, school, u_school = sample_latent(n, cfg, rng)
    electives, grp = choose_electives(z, cfg, rng)
    grades = generate_grades(z, g, school, u_school, electives, cfg, rng)
    act, eks = generate_activities(z, cfg, rng)
    interests = generate_interests(z, cfg, rng)
    F = build_features(grades, electives, eks, interests, school, n)
    trend = F["overall_slope"].to_numpy()
    trend_z = (trend - trend.mean()) / trend.std()
    em = eks_match(act, n)
    beta, bias = fit_beta_bias(z, trend_z, em, cfg)
    Pm = probs(z, trend_z, em, beta, bias, cfg)
    noise = cfg["labels"]["noise_rate"]
    c1, c3 = ceilings(Pm, noise)
    y, y_clean = sample_labels(Pm, noise, rng)
    info = dict(beta=beta, ceiling_top1=c1, ceiling_top3=c3)
    F["label"] = [CLUSTER_CODES[i] for i in y]
    F["elective_group"] = grp
    return dict(z=z, grades=grades, activities=act, features=F, y=y, P=Pm, info=info)


def save(d, out):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    d["grades"].to_csv(out / "grades_long.csv", index=False)
    d["activities"].to_csv(out / "activities.csv", index=False)
    d["features"].to_csv(out / "students.csv")
    return {f: hashlib.sha256((out / f).read_bytes()).hexdigest()[:12] for f in ["grades_long.csv", "activities.csv", "students.csv"]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(pathlib.Path(__file__).with_name("config.yaml")))
    ap.add_argument("--seed", type=int); ap.add_argument("--n", type=int)
    ap.add_argument("--out", default="ml/datasets")
    a = ap.parse_args()
    cfg = yaml.safe_load(open(a.config))
    d = generate(cfg, a.seed, a.n)
    ok = report(run_checks(d["grades"], d["features"], d["y"], d["info"], cfg))
    print("hash:", save(d, a.out))
    raise SystemExit(0 if ok else 1)


if __name__ == "__main__":
    main()
