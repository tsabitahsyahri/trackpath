"""FastAPI TrackPath-ML: hanya untuk model ML. Auth dan data lain ada di Supabase.
Jalankan dari root repo: uvicorn backend.app.main:app --reload --port 8000"""
from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from .auth import AuthUser, current_user
from .config import Settings, get_settings
from .repo import Repo, SupabaseRepo
from .schemas import SkillGapRequest, StudentRequest
from . import services


def authorize(repo: Repo, user: AuthUser, student_id: str):
    prof = repo.get_profile(user.id)
    if not prof or not prof.get("is_active"):
        raise HTTPException(403, "Akun tidak aktif atau tidak ditemukan")
    if user.id == student_id and prof["role"] == "student":
        return
    st = repo.get_student(student_id)
    if (prof["role"] == "counselor" and prof.get("counselor_status") == "approved" and st and st.get("role") == "student"
            and prof.get("school_id") and prof["school_id"] == st.get("school_id")):
        return
    raise HTTPException(403, "Tidak berhak mengakses data siswa ini")


def create_app(settings: Settings = None, repo: Repo = None, models=None) -> FastAPI:
    s = settings or get_settings()

    @asynccontextmanager
    async def lifespan(app):
        app.state.repo = repo or (SupabaseRepo(s.supabase_url, s.supabase_secret_key) if s.supabase_url and s.supabase_secret_key else None)
        try:
            app.state.models = models or services.ModelStore(s.artifacts_dir)
        except Exception as e:
            app.state.models = None; app.state.model_error = str(e)
        yield

    app = FastAPI(title="TrackPath-ML", version="0.1.0", lifespan=lifespan)
    app.dependency_overrides[get_settings] = lambda: s
    app.add_middleware(CORSMiddleware, allow_origins=list(s.cors_origins), allow_methods=["POST", "GET"], allow_headers=["authorization", "content-type"])

    def deps(request):
        if request.app.state.repo is None:
            raise HTTPException(503, "Koneksi Supabase belum dikonfigurasi")
        if request.app.state.models is None:
            raise HTTPException(503, "Model belum dimuat; jalankan python -m ml.train")
        return request.app.state.repo, request.app.state.models

    def run(request, user, student_id, pipeline, fn):
        repo_, models_ = deps(request)
        authorize(repo_, user, student_id)
        try:
            res, snap, *_ = fn(repo_, models_)
        except services.DataError as e:
            raise HTTPException(422, str(e))
        if s.persist_runs:
            try:
                repo_.save_run(student_id=student_id, pipeline=pipeline, result=res, input_snapshot=snap,
                               model_version=getattr(models_, "version", "n/a"), provenance=res.get("provenance", "SYNTHETIC"))
            except Exception:
                res["persisted"] = False        # kegagalan simpan tidak boleh menggagalkan jawaban
        return res

    @app.get("/health")
    def health():
        return {"status": "ok"}

    @app.get("/health/models")
    def health_models(request: Request):
        m = request.app.state.models
        return {"models_loaded": m is not None, "model_version": getattr(m, "version", None), "supabase_configured": request.app.state.repo is not None}

    @app.post("/predict/study-program")
    def predict(body: StudentRequest, request: Request, user: AuthUser = Depends(current_user)):
        return run(request, user, body.student_id, "study_program", lambda r, m: services.predict_study_program(r, m, body.student_id))

    @app.post("/recommend/universities")
    def recommend(body: StudentRequest, request: Request, user: AuthUser = Depends(current_user)):
        return run(request, user, body.student_id, "university", lambda r, m: services.recommend_universities(r, m, body.student_id))

    @app.post("/analyze/skill-gap")
    def gap(body: SkillGapRequest, request: Request, user: AuthUser = Depends(current_user)):
        return run(request, user, body.student_id, "skill_gap",
                   lambda r, m: services.analyze_skill_gap(r, body.student_id, body.career_id, getattr(m, "provenance", "SYNTHETIC")))

    return app


app = create_app()
