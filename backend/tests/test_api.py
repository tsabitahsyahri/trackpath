import json, time
import httpx, jwt, numpy as np, pandas as pd, pytest, yaml
from fastapi.testclient import TestClient
from backend.app.config import Settings
from backend.app.main import create_app
from backend.app.repo import Repo, SupabaseRepo
from backend.app import services
from ml.datagen.generate import generate
from ml.datagen.constants import INTEREST_NAMES
from ml.features_online import build_student_features

SECRET = "test-secret-with-at-least-32-bytes-length!!"
SETTINGS = Settings(supabase_jwt_secret=SECRET, persist_runs=True, supabase_url="", supabase_secret_key="")
SCHOOL_A, SCHOOL_B = "school-a", "school-b"


def token(uid, role="authenticated", exp=3600, aud="authenticated", secret=SECRET):
    return jwt.encode({"sub": uid, "role": role, "aud": aud, "exp": int(time.time()) + exp}, secret, algorithm="HS256")


@pytest.fixture(scope="module")
def data():
    cfg = yaml.safe_load(open("ml/datagen/config.yaml"))
    return generate(cfg, seed=7, n=300)


@pytest.fixture(scope="module")
def models():
    return services.ModelStore("backend/artifacts")


class FakeRepo(Repo):
    def __init__(self, data):
        g = data["grades"]; self.g = g
        self.profiles = {"stu1": dict(id="stu1", role="student", school_id=SCHOOL_A, is_active=True),
                         "stu2": dict(id="stu2", role="student", school_id=SCHOOL_B, is_active=True),
                         "stu_empty": dict(id="stu_empty", role="student", school_id=SCHOOL_A, is_active=True),
                         "bk_ok": dict(id="bk_ok", role="counselor", school_id=SCHOOL_A, is_active=True, counselor_status="approved"),
                         "bk_pending": dict(id="bk_pending", role="counselor", school_id=SCHOOL_A, is_active=True, counselor_status="pending"),
                         "bk_other": dict(id="bk_other", role="counselor", school_id=SCHOOL_B, is_active=True, counselor_status="approved")}
        self.map = {"stu1": 0, "stu2": 1}
        self.runs = []
        self.levels = {"Pemrograman backend": 25, "Basis data dan SQL": 75}

    def get_profile(self, uid): return self.profiles.get(uid)
    def get_student(self, sid):
        p = self.profiles.get(sid)
        return None if not p else dict(id=sid, school_id=p["school_id"], role=p["role"], academic_interests=["Teknologi", "Matematika"], career_target_id=None)
    def get_grades(self, sid):
        if sid not in self.map: return []
        d = self.g[self.g.student_id == self.map[sid]]
        return [dict(semester=int(r.semester), code=r.subject, score=float(r.score)) for r in d.itertuples()]
    def get_activities(self, sid): return [dict(name="Robotik", category="Coding dan Robotik", role="Ketua", description="Juara 2 lomba")]
    def get_career(self, cid):
        if cid != "c1": return None
        return dict(id="c1", name="Software Engineer", requirements=[
            dict(skill="Pemrograman backend", kind="hard", required_level=75, demand_share=32.6),
            dict(skill="Basis data dan SQL", kind="hard", required_level=50, demand_share=19.6),
            dict(skill="Git", kind="hard", required_level=50, demand_share=7.2),
            dict(skill="Kolaborasi tim", kind="soft", required_level=25, demand_share=None)])
    def get_skill_levels(self, sid): return self.levels
    def save_run(self, **kw): self.runs.append(kw)


@pytest.fixture()
def client(data, models):
    repo = FakeRepo(data)
    app = create_app(SETTINGS, repo=repo, models=models)
    with TestClient(app) as c:
        c.repo = repo
        yield c


def post(c, path, uid, body, **kw):
    return c.post(path, json=body, headers={"Authorization": f"Bearer {token(uid, **kw)}"})


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/health/models").json()["models_loaded"] is True


def test_requires_valid_token(client):
    assert client.post("/predict/study-program", json={"student_id": "stu1"}).status_code == 401
    assert post(client, "/predict/study-program", "stu1", {"student_id": "stu1"}, secret="x" * 40).status_code == 401
    assert post(client, "/predict/study-program", "stu1", {"student_id": "stu1"}, exp=-10).status_code == 401
    assert post(client, "/predict/study-program", "stu1", {"student_id": "stu1"}, aud="other").status_code == 401
    assert post(client, "/predict/study-program", "stu1", {"student_id": "stu1"}, role="anon").status_code == 401
    forged = jwt.encode({"sub": "stu1", "role": "authenticated", "aud": "authenticated"}, key=None, algorithm="none")
    assert client.post("/predict/study-program", json={"student_id": "stu1"}, headers={"Authorization": f"Bearer {forged}"}).status_code == 401


def test_predict_self(client):
    r = post(client, "/predict/study-program", "stu1", {"student_id": "stu1"})
    assert r.status_code == 200, r.text
    j = r.json()
    assert 1 <= len(j["recommended"]) <= 3 and len(j["all_clusters"]) == 9 and "top3" not in j
    assert all(r["band"] in ("Sangat cocok", "Cocok", "Cukup cocok") for r in j["recommended"]) or j["uncertain"] is True
    ps = [r["probability"] for r in j["recommended"]]; assert ps == sorted(ps, reverse=True)
    assert abs(sum(c["probability"] for c in j["all_clusters"]) - 1) < 0.01
    assert j["provenance"] == "SYNTHETIC" and "perkiraan" in j["disclaimer"]
    assert {c["band"] for c in j["all_clusters"]} <= {"Sangat cocok", "Cocok", "Cukup cocok", "Kurang cocok", "Tidak cocok"}
    assert client.repo.runs[-1]["pipeline"] == "study_program" and client.repo.runs[-1]["student_id"] == "stu1"


def test_access_control(client):
    body = {"student_id": "stu1"}
    assert post(client, "/predict/study-program", "stu2", body).status_code == 403          # siswa lain
    assert post(client, "/predict/study-program", "bk_ok", body).status_code == 200         # BK disetujui, sekolah sama
    assert post(client, "/predict/study-program", "bk_pending", body).status_code == 403    # BK belum disetujui
    assert post(client, "/predict/study-program", "bk_other", body).status_code == 403      # BK sekolah lain
    assert post(client, "/predict/study-program", "ghost", body).status_code == 403         # tanpa profil


def test_no_grades_is_422(client):
    r = post(client, "/predict/study-program", "stu_empty", {"student_id": "stu_empty"})
    assert r.status_code == 422


def test_recommend(client):
    r = post(client, "/recommend/universities", "stu1", {"student_id": "stu1"})
    assert r.status_code == 200, r.text
    ps = r.json()["programs"]
    assert 1 <= len(ps) <= 5 and all(p["university"] and p["program"] for p in ps)
    assert "bukan peluang diterima" in r.json()["note"]


def test_skill_gap(client):
    r = post(client, "/analyze/skill-gap", "stu1", {"student_id": "stu1", "career_id": "c1"})
    assert r.status_code == 200, r.text
    j = r.json(); items = {i["skill"]: i for i in j["items"]}
    assert items["Pemrograman backend"]["gap"] == 50 and items["Pemrograman backend"]["priority"] == "high"
    assert items["Basis data dan SQL"]["gap"] == 0 and items["Basis data dan SQL"]["priority"] == "none"
    assert items["Git"]["gap"] == 50 and items["Git"]["assessed"] is False
    assert items["Kolaborasi tim"]["priority"] == "medium"
    assert j["items"][0]["priority"] == "high" and j["unassessed"] == 2
    assert post(client, "/analyze/skill-gap", "stu1", {"student_id": "stu1", "career_id": "zzz"}).status_code == 422


def test_run_save_failure_does_not_break(client):
    client.repo.save_run = lambda **kw: (_ for _ in ()).throw(RuntimeError("db down"))
    r = post(client, "/predict/study-program", "stu1", {"student_id": "stu1"})
    assert r.status_code == 200 and r.json()["persisted"] is False


def test_train_serve_feature_consistency(data, models):
    F = data["features"]; g = data["grades"]; act = data["activities"]
    names = models.meta["feature_names"]
    for sid in (0, 5, 42):
        grades = [dict(semester=int(r.semester), code=r.subject, score=float(r.score)) for r in g[g.student_id == sid].itertuples()]
        a = act[act.student_id == sid]
        acts = [dict(name=r.name, role=r.role, description="juara" if r.achievement else "") for r in a.itertuples()]
        interests = [INTEREST_NAMES[j] for j in range(6) if F.loc[sid, f"interest_{j}"] == 1]
        got = build_student_features(grades, acts, interests, names).iloc[0].to_numpy(float)
        want = F.loc[sid, names].to_numpy(float)
        assert np.allclose(got, want, equal_nan=True), [n for n, x, y in zip(names, got, want) if not (np.isclose(x, y) or (np.isnan(x) and np.isnan(y)))]


def test_supabase_repo_headers_and_paths():
    seen = []
    def handler(req: httpx.Request):
        seen.append(req)
        if req.url.path.endswith("/profiles"): return httpx.Response(200, json=[dict(id="u", role="counselor", school_id="s", is_active=True)])
        if req.url.path.endswith("/counselors"): return httpx.Response(200, json=[dict(status="approved")])
        if req.url.path.endswith("/grades"): return httpx.Response(200, json=[dict(semester=1, score="85.50", subjects=dict(code="MAT"))])
        return httpx.Response(201, json={})
    repo = SupabaseRepo("https://x.supabase.co/", "sb_secret_abc", httpx.Client(transport=httpx.MockTransport(handler)))
    assert repo.get_profile("u")["counselor_status"] == "approved"
    assert repo.get_grades("u") == [dict(semester=1, score=85.5, code="MAT")]
    repo.save_run(student_id="u", pipeline="skill_gap", result={}, input_snapshot={}, model_version="v", provenance="SYNTHETIC")
    for r in seen:
        assert r.headers["apikey"] == "sb_secret_abc" and "authorization" not in r.headers
    assert str(seen[0].url).startswith("https://x.supabase.co/rest/v1/profiles?id=eq.u")
    assert seen[-1].method == "POST" and seen[-1].headers["prefer"] == "return=minimal"


def test_select_recommended():
    mk = lambda *bands: [dict(rank=i + 1, band=b) for i, b in enumerate(bands)]
    r, u = services.select_recommended(mk("Sangat cocok", "Cocok", "Kurang cocok", "Tidak cocok"))
    assert [i["rank"] for i in r] == [1, 2] and u is False                      # pita negatif tidak ikut
    r, u = services.select_recommended(mk("Cocok", "Cocok", "Cukup cocok", "Cukup cocok"))
    assert len(r) == 3 and u is False                                          # maksimal 3
    r, u = services.select_recommended(mk("Kurang cocok", "Kurang cocok", "Tidak cocok"))
    assert len(r) == 1 and u is True                                           # semua rendah: peringkat 1 + tidak pasti
