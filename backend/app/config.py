import os
from dataclasses import dataclass
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")   # backend/.env
except ImportError:
    pass


@dataclass(frozen=True)
class Settings:
    supabase_url: str = os.getenv("SUPABASE_URL", "").strip().strip('"').rstrip("/")
    supabase_secret_key: str = os.getenv("SUPABASE_SECRET_KEY", "").strip().strip('"')   # sb_secret_..., hanya di server
    supabase_jwt_secret: str = os.getenv("SUPABASE_JWT_SECRET", "").strip().strip('"')   # hanya untuk kunci HS256 lama
    artifacts_dir: str = os.getenv("ARTIFACTS_DIR", "backend/artifacts")
    cors_origins: tuple = tuple(o for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o)
    persist_runs: bool = os.getenv("PERSIST_RUNS", "true").lower() == "true"


def get_settings() -> Settings:
    return Settings()
