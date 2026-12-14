"""Verifikasi JWT Supabase. Kunci asimetris (ES256/RS256) lewat JWKS; HS256 hanya bila secret lama diset."""
from dataclasses import dataclass
import jwt
from fastapi import Depends, HTTPException, Request
from .config import Settings, get_settings

_jwks_clients = {}


@dataclass
class AuthUser:
    id: str
    role: str


def _decode(token: str, s: Settings) -> dict:
    try:
        alg = jwt.get_unverified_header(token).get("alg")
        if alg == "HS256":
            if not s.supabase_jwt_secret:
                raise jwt.InvalidTokenError("HS256 tidak diaktifkan")
            return jwt.decode(token, s.supabase_jwt_secret, algorithms=["HS256"], audience="authenticated")
        if alg in ("ES256", "RS256"):
            if not s.supabase_url:
                raise jwt.InvalidTokenError("SUPABASE_URL belum diset")
            client = _jwks_clients.setdefault(s.supabase_url, jwt.PyJWKClient(f"{s.supabase_url}/auth/v1/.well-known/jwks.json", cache_keys=True))
            key = client.get_signing_key_from_jwt(token).key
            return jwt.decode(token, key, algorithms=[alg], audience="authenticated")
        raise jwt.InvalidTokenError("algoritma tidak didukung")
    except jwt.PyJWTError as e:
        raise HTTPException(401, f"Token tidak valid: {e}")


def current_user(request: Request, s: Settings = Depends(get_settings)) -> AuthUser:
    h = request.headers.get("authorization", "")
    if not h.lower().startswith("bearer "):
        raise HTTPException(401, "Header Authorization: Bearer <token> diperlukan")
    claims = _decode(h[7:].strip(), s)
    if claims.get("role") != "authenticated" or not claims.get("sub"):
        raise HTTPException(401, "Token bukan milik pengguna terautentikasi")
    return AuthUser(id=claims["sub"], role=claims["role"])
