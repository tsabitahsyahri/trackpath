"""Entrypoint Vercel (Python). Melayani FastAPI dari backend/app; model dibaca dari backend/model_release (ikut ter-deploy).

vercel.json meneruskan jalur asli lewat query `?path=...` (rewrite ke /api/index?path=<jalur>). Pembungkus ASGI di bawah
memulihkan jalur itu sebelum FastAPI memilih rute, sehingga tidak bergantung pada jalur mana yang dilihat fungsi setelah rewrite.
"""
import os
import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlencode

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
os.environ.setdefault("ARTIFACTS_DIR", str(ROOT / "backend" / "model_release"))

from backend.app.main import create_app  # noqa: E402

_app = create_app()


class RestorePath:
    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            params = parse_qsl(scope.get("query_string", b"").decode("latin-1"), keep_blank_values=True)
            hit = [v for k, v in params if k == "path"]
            if hit:
                path = "/" + hit[0].lstrip("/")
                rest = [(k, v) for k, v in params if k != "path"]
                scope = dict(scope, path=path, raw_path=path.encode(), query_string=urlencode(rest).encode())
        await self.inner(scope, receive, send)


app = RestorePath(_app)
