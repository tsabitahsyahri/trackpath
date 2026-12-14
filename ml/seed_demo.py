"""Muat 30 akun demo (2 sekolah fiktif) + nilai/ekskul/skill SINTETIS ke Supabase. Jalankan HANYA dari komputer sendiri.
  python -m ml.seed_demo --password "<password-demo>"            (atau env DEMO_PASSWORD)
  python -m ml.seed_demo --dry-run
Prasyarat: 001_schema.sql, ml/seed/reference_seed.sql, ml/seed/career_skills_seed.sql sudah dijalankan; backend/.env terisi.
Aman diulang: akun yang sudah ada dipakai ulang, nilai di-upsert, ekskul demo diganti, level skill di-upsert."""
import argparse, csv, os, pathlib, sys
import httpx, numpy as np, yaml
from backend.app.config import get_settings
from ml.datagen.generate import generate
from ml.datagen.constants import INTEREST_NAMES

DOMAIN = "demo.example.com"
SCHOOLS = [dict(npsn="DEMO0001", name="SMA Demo Satu (fiktif)", province="Jawa Timur", city="Surabaya"),
           dict(npsn="DEMO0002", name="SMA Demo Dua (fiktif)", province="Jawa Timur", city="Malang")]
N_STUDENTS = 28
CAREER_CYCLE = ["Software Engineer", "Data Analyst", "UI/UX Designer", "Digital Marketing Specialist", "Business Analyst",
                "Akuntan/Auditor", "Guru/Pendidik", "Perawat", "Hukum", "Teknik Sipil"]


class Sb:
    def __init__(self, url, key, client=None):
        self.url, self.h = url.rstrip("/"), {"apikey": key}          # secret key hanya di header apikey
        self.c = client or httpx.Client(timeout=30)

    def rest(self, method, path, params=None, json=None, prefer=None):
        h = dict(self.h, **({"Prefer": prefer} if prefer else {}))
        r = self.c.request(method, f"{self.url}/rest/v1/{path}", params=params, json=json, headers=h)
        if r.status_code >= 400:
            raise SystemExit(f"{method} {path} gagal [{r.status_code}]: {r.text[:300]}")
        return r.json() if r.content else None

    def auth(self, method, path, params=None, json=None):
        r = self.c.request(method, f"{self.url}/auth/v1/{path}", params=params, json=json, headers=self.h)
        return r


def existing_users(sb):
    out, page = {}, 1
    while True:
        r = sb.auth("GET", "admin/users", params=dict(page=page, per_page=200))
        if r.status_code >= 400:
            raise SystemExit(f"Gagal membaca daftar pengguna [{r.status_code}]: {r.text[:200]}")
        users = r.json().get("users", r.json()) if isinstance(r.json(), dict) else r.json()
        for u in users:
            out[u["email"]] = u["id"]
        if len(users) < 200:
            return out
        page += 1


def ensure_user(sb, known, email, password, meta):
    if email in known:
        return known[email]
    r = sb.auth("POST", "admin/users", json=dict(email=email, password=password, email_confirm=True, user_metadata=meta))
    if r.status_code >= 400:
        raise SystemExit(f"Gagal membuat {email} [{r.status_code}]: {r.text[:300]}")
    known[email] = r.json()["id"]
    return known[email]


def chunks(xs, n=500):
    for i in range(0, len(xs), n):
        yield xs[i:i + n]


def run(sb, password, cfg, out_csv=None):
    careers = {c["name"]: c["id"] for c in sb.rest("GET", "careers", dict(select="id,name"))}
    subjects = {s["code"]: s["id"] for s in sb.rest("GET", "subjects", dict(select="id,code"))}
    skills = {s["name"]: s["id"] for s in sb.rest("GET", "skills", dict(select="id,name"))}
    if len(careers) < 5 or len(subjects) < 12 or not skills:
        raise SystemExit("Data referensi belum lengkap. Jalankan dulu ml/seed/career_skills_seed.sql di SQL Editor.")
    reqs = sb.rest("GET", "career_skill_requirements", dict(select="career_id,required_level,skills(name)"))
    by_career = {}
    for r in reqs:
        by_career.setdefault(r["career_id"], []).append((r["skills"]["name"], r["required_level"]))
    school_ids = []
    for s in SCHOOLS:
        got = sb.rest("POST", "schools", dict(on_conflict="npsn"), json=s, prefer="resolution=merge-duplicates,return=representation")
        school_ids.append(got[0]["id"])
    known = existing_users(sb)
    rows_out = []
    counselor_ids = []
    for i, sid in enumerate(school_ids):
        email = f"bk{i + 1:02d}@{DOMAIN}"
        uid = ensure_user(sb, known, email, password, dict(consent="true", role="counselor", full_name=f"Guru BK Demo {i + 1}",
                                                          school_id=sid, position="Guru BK"))
        sb.rest("PATCH", "counselors", dict(id=f"eq.{uid}"), json=dict(status="approved"), prefer="return=minimal")
        counselor_ids.append(uid); rows_out.append((email, "counselor", SCHOOLS[i]["name"], uid))
    d = generate(cfg, seed=2026, n=N_STUDENTS)
    F, G, A = d["features"], d["grades"], d["activities"]
    rng = np.random.default_rng(2026)
    ability = (F.overall_mean - F.overall_mean.mean()) / F.overall_mean.std()
    student_ids, grade_rows, act_rows, level_rows = [], [], [], []
    for n in range(N_STUDENTS):
        si = 0 if n < N_STUDENTS // 2 else 1
        email = f"siswa{n + 1:02d}@{DOMAIN}"
        uid = ensure_user(sb, known, email, password, dict(
            consent="true", role="student", full_name=f"Siswa Demo {n + 1:02d}", school_id=school_ids[si],
            nisn=f"9000{n + 1:06d}", class_name="XII IPA 1" if F.loc[n, "taken_mipa"] >= F.loc[n, "taken_ips"] else "XII IPS 1", grade_level="12"))
        student_ids.append(uid); rows_out.append((email, "student", SCHOOLS[si]["name"], uid))
        interests = [INTEREST_NAMES[j] for j in range(6) if F.loc[n, f"interest_{j}"] == 1]
        cname = CAREER_CYCLE[n % len(CAREER_CYCLE)]
        sb.rest("PATCH", "students", dict(id=f"eq.{uid}"), json=dict(academic_interests=interests, career_target_id=careers.get(cname)), prefer="return=minimal")
        for r in G[G.student_id == n].itertuples():
            grade_rows.append(dict(student_id=uid, semester=int(r.semester), subject_id=subjects[r.subject], score=float(r.score), provenance="SYNTHETIC"))
        for r in A[A.student_id == n].itertuples():
            act_rows.append(dict(student_id=uid, name=r.name, category=r.category, role=r.role, period="2024/2025",
                                 description="Juara lomba tingkat kota" if r.achievement else None))
        for skill, req in by_career.get(careers.get(cname), []):
            lvl = float(np.clip(rng.normal(40 + 12 * ability[n], 18), 0, 100))
            level_rows.append(dict(student_id=uid, skill_id=skills[skill], current_level=int(np.clip(round(lvl / 25) * 25, 0, 100))))
    for ch in chunks(grade_rows):
        sb.rest("POST", "grades", dict(on_conflict="student_id,semester,subject_id"), json=ch, prefer="resolution=merge-duplicates,return=minimal")
    ids = ",".join(student_ids)
    sb.rest("DELETE", "student_activities", dict(student_id=f"in.({ids})"), prefer="return=minimal")
    for ch in chunks(act_rows):
        sb.rest("POST", "student_activities", json=ch, prefer="return=minimal")
    for ch in chunks(level_rows):
        sb.rest("POST", "student_skill_levels", dict(on_conflict="student_id,skill_id"), json=ch, prefer="resolution=merge-duplicates,return=minimal")
    if out_csv:
        pathlib.Path(out_csv).parent.mkdir(exist_ok=True)
        with open(out_csv, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f); w.writerow(["email", "role", "school", "user_id"]); w.writerows(rows_out)
    return dict(users=len(rows_out), grades=len(grade_rows), activities=len(act_rows), skill_levels=len(level_rows))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--password"); ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    cfg = yaml.safe_load(open("ml/datagen/config.yaml"))
    if a.dry_run:
        d = generate(cfg, seed=2026, n=N_STUDENTS)
        print(f"Dry run: 2 sekolah, 2 Guru BK, {N_STUDENTS} siswa, {len(d['grades'])} nilai, {len(d['activities'])} ekskul. Tidak ada yang dikirim.")
        return
    s = get_settings(); pw = a.password or os.getenv("DEMO_PASSWORD")
    if not (s.supabase_url and s.supabase_secret_key):
        sys.exit("SUPABASE_URL / SUPABASE_SECRET_KEY belum terbaca dari backend/.env")
    if not pw or len(pw) < 8:
        sys.exit("Beri --password (minimal 8 karakter) atau env DEMO_PASSWORD")
    print(run(Sb(s.supabase_url, s.supabase_secret_key), pw, cfg, "ml/seed/demo_accounts.csv"))
    print("Selesai. Daftar akun (tanpa password): ml/seed/demo_accounts.csv")


if __name__ == "__main__":
    main()
