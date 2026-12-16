"""Entrypoint Vercel (Python). Hanya melayani FastAPI dari backend/app; model dibaca dari backend/artifacts (ikut ter-deploy)."""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
os.environ.setdefault("ARTIFACTS_DIR", str(ROOT / "backend" / "model_release"))

from backend.app.main import create_app  # noqa: E402

app = create_app()
