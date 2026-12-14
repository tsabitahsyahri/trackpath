"""Konstanta domain: mapel, klaster, prototipe, muatan. Selaras dengan seed tabel `subjects` di 001_schema.sql."""
import numpy as np

DIMS = ["kuantitatif", "sains_alam", "teknologi", "verbal", "sosial", "kreatif"]

SUBJECTS = ["MAT", "BIND", "BING", "FIS", "KIM", "BIO", "INF", "MATL", "EKO", "GEO", "SOS", "ANT"]
SUBJECT_GROUP = {
    "MAT": "umum", "BIND": "umum", "BING": "umum",
    "FIS": "mipa", "KIM": "mipa", "BIO": "mipa", "INF": "mipa", "MATL": "mipa",
    "EKO": "ips", "GEO": "ips", "SOS": "ips", "ANT": "ips",
}
MIPA = ["FIS", "KIM", "BIO", "INF", "MATL"]
IPS = ["EKO", "GEO", "SOS", "ANT"]
# Dipelajari semua siswa di semester 1-2 (INF dan MATL hanya elektif)
BASE_SEM12 = ["MAT", "BIND", "BING", "FIS", "KIM", "BIO", "EKO", "GEO", "SOS", "ANT"]

# Muatan W[m,k] pada [kuantitatif, sains_alam, teknologi, verbal, sosial, kreatif]  [ASUMSI]
W = {
    "MAT":  [4.0, 0.5, 0.5, 0.0, 0.0, 0.0],
    "BIND": [0.0, 0.0, 0.0, 3.0, 0.5, 0.5],
    "BING": [0.0, 0.0, 0.0, 2.5, 0.5, 0.3],
    "FIS":  [2.0, 3.0, 0.5, 0.0, 0.0, 0.0],
    "KIM":  [1.5, 3.0, 0.0, 0.0, 0.0, 0.0],
    "BIO":  [0.5, 3.0, 0.0, 0.5, 0.0, 0.0],
    "INF":  [1.0, 0.0, 4.0, 0.0, 0.0, 0.3],
    "MATL": [4.5, 0.5, 0.5, 0.0, 0.0, 0.0],
    "EKO":  [1.0, 0.0, 0.0, 0.3, 2.0, 0.0],
    "GEO":  [0.0, 1.0, 0.0, 0.3, 2.5, 0.0],
    "SOS":  [0.0, 0.0, 0.0, 0.5, 3.0, 0.0],
    "ANT":  [0.0, 0.0, 0.0, 0.5, 3.0, 0.5],
}
W_MAT = np.array([W[s] for s in SUBJECTS])

# 9 klaster (K1): (kode, nama, prototipe p_k, prior kelas [ASUMSI], bobot tren)
CLUSTERS = [
    ("TEK", "Teknik dan Rekayasa",                     [0.8, 0.6, 0.6, 0.0, 0.0, 0.1], 0.13, 0.6),
    ("KOM", "Komputer dan Informatika",                [0.7, 0.1, 1.0, 0.0, 0.0, 0.1], 0.12, 0.4),
    ("SNS", "Sains Murni dan Matematika",              [0.7, 1.0, 0.2, 0.0, 0.0, 0.0], 0.07, 0.5),
    ("KES", "Kesehatan dan Kedokteran",                [0.2, 1.0, 0.0, 0.3, 0.2, 0.0], 0.13, 1.0),
    ("AGR", "Pertanian, Kehutanan, Perikanan, Veteriner", [0.3, 0.8, 0.1, 0.0, 0.2, 0.0], 0.06, 0.2),
    ("EKB", "Ekonomi, Bisnis, dan Manajemen",          [0.6, 0.0, 0.1, 0.3, 0.6, 0.0], 0.17, 0.3),
    ("HSK", "Hukum, Sosial-Politik, dan Komunikasi",   [0.0, 0.0, 0.0, 0.7, 0.8, 0.1], 0.11, 0.3),
    ("PSP", "Psikologi dan Pendidikan",                [0.1, 0.1, 0.0, 0.7, 0.7, 0.2], 0.12, 0.2),
    ("HBS", "Humaniora, Bahasa, Seni, dan Desain",     [0.0, 0.0, 0.0, 0.7, 0.3, 0.9], 0.09, 0.1),
]
CLUSTER_CODES = [c[0] for c in CLUSTERS]
P = np.array([c[2] for c in CLUSTERS])          # (K, 6)
PRIOR = np.array([c[3] for c in CLUSTERS]); PRIOR = PRIOR / PRIOR.sum()
TREND_W = np.array([c[4] for c in CLUSTERS])

# Kategori ekskul -> afinitas ke dimensi laten dan klaster [ASUMSI]
ACTIVITY_CATEGORIES = {
    "Seni dan Budaya":      dict(dim=5, clusters=["HBS"]),
    "Olahraga":             dict(dim=None, clusters=["KES", "PSP"]),
    "Coding dan Robotik":   dict(dim=2, clusters=["KOM", "TEK"]),
    "Sains dan Olimpiade":  dict(dim=1, clusters=["SNS", "KES", "AGR", "TEK"]),
    "Organisasi dan OSIS":  dict(dim=4, clusters=["HSK", "PSP", "EKB"]),
    "Bahasa dan Debat":     dict(dim=3, clusters=["HSK", "HBS", "PSP"]),
    "Kewirausahaan":        dict(dim=0, clusters=["EKB"]),
}
ACT_NAMES = list(ACTIVITY_CATEGORIES)
ACT_DIM = [ACTIVITY_CATEGORIES[a]["dim"] for a in ACT_NAMES]
ACT_AFFINITY = np.zeros((len(ACT_NAMES), len(CLUSTERS)))
for i, a in enumerate(ACT_NAMES):
    for c in ACTIVITY_CATEGORIES[a]["clusters"]:
        ACT_AFFINITY[i, CLUSTER_CODES.index(c)] = 1.0

INTEREST_NAMES = ["Matematika", "Sains", "Teknologi", "Bahasa dan Komunikasi", "Sosial", "Seni dan Kreatif"]  # satu per dimensi laten
