"""Profil laten z (6 dimensi), faktor umum g, efek sekolah."""
import numpy as np
from .constants import DIMS


def correlation_matrix(cfg):
    d = len(DIMS)
    S = np.eye(d)
    for i, j, r in cfg["latent_corr"]:
        S[i, j] = S[j, i] = r
    return S


def sample_latent(n, cfg, rng):
    z = rng.multivariate_normal(np.zeros(len(DIMS)), correlation_matrix(cfg), size=n)
    g = rng.normal(size=n)
    school = rng.integers(0, cfg["n_schools"], size=n)
    u_school = rng.normal(0, cfg["school_effect_sd"], size=cfg["n_schools"])
    return z, g, school, u_school
