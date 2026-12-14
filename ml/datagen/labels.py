"""Label klaster: softmax -> sampel, noise, Bayes ceiling setelah noise."""
import numpy as np
from .constants import P, PRIOR, TREND_W, ACT_AFFINITY, ACT_NAMES, CLUSTER_CODES


def eks_match(act, n):
    """Afinitas ekskul siswa ke tiap klaster (rata-rata)."""
    M = np.zeros((n, len(CLUSTER_CODES)))
    if len(act):
        ci = act["category"].map({a: i for i, a in enumerate(ACT_NAMES)}).to_numpy()
        np.add.at(M, act["student_id"].to_numpy(), ACT_AFFINITY[ci])
        cnt = np.bincount(act["student_id"], minlength=n).clip(min=1)[:, None]
        M = M / cnt
    return M


def probs(z, trend_z, eks, beta, bias, cfg):
    lc = cfg["labels"]
    logit = beta * (z @ P.T) + lc["gamma_trend"] * trend_z[:, None] * TREND_W[None, :] \
        + lc["gamma_eks"] * eks + bias[None, :]
    e = np.exp(logit - logit.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)


def ceilings(Pm, noise):
    K = Pm.shape[1]
    Pn = (1 - noise) * Pm + noise / K          # peluang label teramati
    s = np.sort(Pn, axis=1)[:, ::-1]
    return float(s[:, 0].mean()), float(s[:, :3].sum(axis=1).mean())


def fit_beta_bias(z, trend_z, eks, cfg, iters=40):
    """Cari beta (menurut target ceiling top-1) dan bias klaster (menurut prior) bergantian."""
    lc = cfg["labels"]
    bias = np.log(PRIOR)
    lo, hi = 0.1, 40.0
    for _ in range(iters):
        for _ in range(25):                    # sesuaikan bias ke prior
            m = probs(z, trend_z, eks, (lo + hi) / 2, bias, cfg).mean(axis=0)
            bias = bias + 0.7 * (np.log(PRIOR) - np.log(m))
        mid = (lo + hi) / 2
        c1, _ = ceilings(probs(z, trend_z, eks, mid, bias, cfg), lc["noise_rate"])
        if c1 < lc["target_ceiling_top1"]:
            lo = mid
        else:
            hi = mid
    beta = (lo + hi) / 2
    for _ in range(50):
        m = probs(z, trend_z, eks, beta, bias, cfg).mean(axis=0)
        bias = bias + 0.7 * (np.log(PRIOR) - np.log(m))
    return beta, bias


def sample_labels(Pm, noise, rng):
    n, K = Pm.shape
    u = rng.random(n)[:, None]
    clean = (Pm.cumsum(axis=1) > u).argmax(axis=1)
    flip = rng.random(n) < noise
    return np.where(flip, rng.integers(0, K, size=n), clean), clean
