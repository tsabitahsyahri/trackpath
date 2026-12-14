"""Coba API lokal sebagai akun demo. Butuh server jalan (python -m uvicorn backend.app.main:app --port 8000) dan
SUPABASE_PUBLISHABLE_KEY di backend/.env.
  python -m ml.try_api --password "<password-demo>" [--email siswa01@demo.example.com]
Uji kontrol akses (meminta data milik akun lain, id dibaca dari ml/seed/demo_accounts.csv):
  python -m ml.try_api --password "<pw>" --email siswa01@demo.example.com --student-email siswa02@demo.example.com   (harus 403)
  python -m ml.try_api --password "<pw>" --email bk01@demo.example.com    --student-email siswa01@demo.example.com   (harus 200 bila satu sekolah)
  python -m ml.try_api --password "<pw>" --no-token                                                                    (harus 401)
  python -m ml.try_api --access-suite --password "<pw>"                                                                (jalankan semua skenario)"""
import argparse, csv, json, os, sys
import httpx
from backend.app.config import get_settings

ap = argparse.ArgumentParser(); ap.add_argument("--password", required=True)
ap.add_argument("--email", default="siswa01@demo.example.com"); ap.add_argument("--api", default="http://localhost:8000")
ap.add_argument("--student-email"); ap.add_argument("--no-token", action="store_true"); ap.add_argument("--access-suite", action="store_true")
a = ap.parse_args()
s = get_settings(); pub = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip().strip('"')
if not (s.supabase_url and pub):
    sys.exit("Isi SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) di backend/.env")


def accounts():
    try:
        return {r["email"]: r for r in csv.DictReader(open("ml/seed/demo_accounts.csv", encoding="utf-8"))}
    except FileNotFoundError:
        sys.exit("ml/seed/demo_accounts.csv tidak ada; jalankan ml.seed_demo dulu")


def login(email):
    r = httpx.post(f"{s.supabase_url}/auth/v1/token", params={"grant_type": "password"}, headers={"apikey": pub},
                   json={"email": email, "password": a.password}, timeout=20)
    if r.status_code >= 400:
        sys.exit(f"Login {email} gagal [{r.status_code}]: {r.text[:200]}")
    return r.json()["access_token"], r.json()["user"]["id"]


def post(path, body, tok=None):
    return httpx.post(a.api + path, json=body, headers={"Authorization": f"Bearer {tok}"} if tok else {}, timeout=60)


if a.access_suite:
    acc = accounts(); tok = {e: login(e)[0] for e in ("siswa01@demo.example.com", "bk01@demo.example.com", "bk02@demo.example.com")}
    sid = lambda e: acc[e]["user_id"]
    cases = [("siswa01 -> dirinya sendiri", tok["siswa01@demo.example.com"], "siswa01@demo.example.com", 200),
             ("siswa01 -> siswa02", tok["siswa01@demo.example.com"], "siswa02@demo.example.com", 403),
             ("bk01 (sekolah A) -> siswa01 (sekolah A)", tok["bk01@demo.example.com"], "siswa01@demo.example.com", 200),
             ("bk02 (sekolah B) -> siswa01 (sekolah A)", tok["bk02@demo.example.com"], "siswa01@demo.example.com", 403),
             ("tanpa token -> siswa01", None, "siswa01@demo.example.com", 401)]
    bad = 0
    for name, t, target, want in cases:
        got = post("/predict/study-program", {"student_id": sid(target)}, t).status_code
        ok = got == want; bad += not ok
        print(("LOLOS " if ok else "GAGAL ") + f"{name}: diharapkan {want}, didapat {got}")
    sys.exit(1 if bad else 0)

if a.no_token:
    print("tanpa token ->", post("/predict/study-program", {"student_id": "00000000-0000-0000-0000-000000000000"}).status_code, "(harus 401)"); sys.exit()
tok, uid = login(a.email); H = {"Authorization": f"Bearer {tok}"}
target = uid
if a.student_email:
    target = accounts()[a.student_email]["user_id"]
print("Login OK sebagai", a.email, "| target:", a.student_email or "diri sendiri")


def call(path, body):
    x = post(path, body, tok)
    print(f"\n{path} -> {x.status_code}")
    try: print(json.dumps(x.json(), ensure_ascii=False, indent=1)[:1500])
    except Exception: print(x.text[:500])


call("/predict/study-program", {"student_id": target})
if not a.student_email:
    call("/recommend/universities", {"student_id": target})
    me = httpx.get(f"{s.supabase_url}/rest/v1/students", params={"id": f"eq.{uid}", "select": "career_target_id"}, headers={"apikey": pub, **H}, timeout=20).json()
    if me and me[0].get("career_target_id"):
        call("/analyze/skill-gap", {"student_id": uid, "career_id": me[0]["career_target_id"]})
