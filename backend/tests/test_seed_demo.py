import json, uuid
import httpx, yaml
from ml import seed_demo

CAREERS = [{"id": f"c{i}", "name": n} for i, n in enumerate(seed_demo.CAREER_CYCLE)]
SUBJ = [{"id": i + 1, "code": c} for i, c in enumerate("MAT BIND BING FIS KIM BIO INF MATL EKO GEO SOS ANT".split())]
SKILLS = [{"id": f"s{i}", "name": f"Skill {i}"} for i in range(6)]
REQS = [{"career_id": c["id"], "required_level": 50, "skills": {"name": SKILLS[i % 6]["name"]}} for c in CAREERS for i in range(3)]


class Fake:
    def __init__(self):
        self.users, self.calls, self.schools = {}, [], {}
        self.grades, self.levels = {}, {}

    def handler(self, req: httpx.Request):
        self.calls.append(req)
        p, m = req.url.path, req.method
        body = json.loads(req.content) if req.content else None
        assert req.headers["apikey"] == "sb_secret_x" and "authorization" not in req.headers
        if p.endswith("/admin/users"):
            if m == "GET":
                return httpx.Response(200, json={"users": [{"id": i, "email": e} for e, i in self.users.items()]})
            assert body["email_confirm"] is True and body["user_metadata"]["consent"] == "true"
            assert body["user_metadata"]["role"] in ("student", "counselor") and "admin" not in body["user_metadata"]["role"]
            uid = str(uuid.uuid4()); self.users[body["email"]] = uid
            return httpx.Response(200, json={"id": uid, "email": body["email"]})
        if p.endswith("/careers"): return httpx.Response(200, json=CAREERS)
        if p.endswith("/subjects"): return httpx.Response(200, json=SUBJ)
        if p.endswith("/skills"): return httpx.Response(200, json=SKILLS)
        if p.endswith("/career_skill_requirements"): return httpx.Response(200, json=REQS)
        if p.endswith("/schools"):
            sid = self.schools.setdefault(body["npsn"], str(uuid.uuid4()))
            return httpx.Response(201, json=[{"id": sid}])
        if p.endswith("/grades"):
            for r in body: self.grades[(r["student_id"], r["semester"], r["subject_id"])] = r
            return httpx.Response(201)
        if p.endswith("/student_skill_levels"):
            for r in body: self.levels[(r["student_id"], r["skill_id"])] = r
            return httpx.Response(201)
        return httpx.Response(204)


def test_seed_runs_and_is_idempotent(tmp_path):
    fake = Fake()
    sb = seed_demo.Sb("https://x.supabase.co", "sb_secret_x", httpx.Client(transport=httpx.MockTransport(fake.handler)))
    cfg = yaml.safe_load(open("ml/datagen/config.yaml"))
    r1 = seed_demo.run(sb, "demo-pass-1", cfg, tmp_path / "a.csv")
    assert r1["users"] == 30 and len(fake.users) == 30 and len(fake.schools) == 2
    assert r1["grades"] == len(fake.grades) and r1["grades"] > 1000
    assert all(0 <= v["current_level"] <= 100 and v["current_level"] % 25 == 0 for v in fake.levels.values())
    n_users, n_grades = len(fake.users), len(fake.grades)
    seed_demo.run(sb, "demo-pass-1", cfg, tmp_path / "b.csv")
    assert len(fake.users) == n_users and len(fake.grades) == n_grades           # tidak menggandakan
    assert "demo-pass-1" not in (tmp_path / "a.csv").read_text()                 # password tidak ditulis ke berkas
