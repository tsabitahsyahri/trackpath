"""Akses data. SupabaseRepo memakai PostgREST dengan secret key di header `apikey` SAJA (bukan Bearer)."""
from typing import Optional
import httpx


class Repo:
    def get_profile(self, user_id: str) -> Optional[dict]: raise NotImplementedError          # role, school_id, is_active, counselor_status
    def get_student(self, student_id: str) -> Optional[dict]: raise NotImplementedError        # school_id, academic_interests, career_target_id
    def get_grades(self, student_id: str) -> list: raise NotImplementedError                   # [{semester, code, score}]
    def get_activities(self, student_id: str) -> list: raise NotImplementedError
    def get_career(self, career_id: str) -> Optional[dict]: raise NotImplementedError          # {id, name, requirements:[{skill, kind, required_level, demand_share}]}
    def get_skill_levels(self, student_id: str) -> dict: raise NotImplementedError             # {skill_name: level}
    def save_run(self, **kw) -> None: raise NotImplementedError


class SupabaseRepo(Repo):
    def __init__(self, url: str, secret_key: str, client: Optional[httpx.Client] = None):
        self.base = url.rstrip("/") + "/rest/v1"
        self.h = {"apikey": secret_key}
        self.c = client or httpx.Client(timeout=15)

    def _get(self, path, **params):
        r = self.c.get(f"{self.base}/{path}", params=params, headers=self.h)
        r.raise_for_status()
        return r.json()

    def get_profile(self, user_id):
        p = self._get("profiles", id=f"eq.{user_id}", select="id,role,school_id,is_active")
        if not p:
            return None
        p = p[0]
        if p["role"] == "counselor":
            c = self._get("counselors", id=f"eq.{user_id}", select="status")
            p["counselor_status"] = c[0]["status"] if c else None
        return p

    def get_student(self, student_id):
        s = self._get("students", id=f"eq.{student_id}", select="id,academic_interests,career_target_id,profiles(school_id,role)")
        if not s:
            return None
        s = s[0]; pr = s.pop("profiles", None) or {}
        s["school_id"], s["role"] = pr.get("school_id"), pr.get("role")
        return s

    def get_grades(self, student_id):
        rows = self._get("grades", student_id=f"eq.{student_id}", select="semester,score,subjects(code)")
        return [dict(semester=r["semester"], score=float(r["score"]), code=r["subjects"]["code"]) for r in rows]

    def get_activities(self, student_id):
        return self._get("student_activities", student_id=f"eq.{student_id}", select="name,category,role,description")

    def get_career(self, career_id):
        c = self._get("careers", id=f"eq.{career_id}", select="id,name,description")
        if not c:
            return None
        rq = self._get("career_skill_requirements", career_id=f"eq.{career_id}", select="required_level,demand_share,skills(name,kind)")
        c = c[0]
        c["requirements"] = [dict(skill=r["skills"]["name"], kind=r["skills"]["kind"], required_level=r["required_level"],
                                  demand_share=None if r["demand_share"] is None else float(r["demand_share"])) for r in rq]
        return c

    def get_skill_levels(self, student_id):
        rows = self._get("student_skill_levels", student_id=f"eq.{student_id}", select="current_level,skills(name)")
        return {r["skills"]["name"]: r["current_level"] for r in rows}

    def save_run(self, student_id, pipeline, result, input_snapshot, model_version, provenance):
        r = self.c.post(f"{self.base}/recommendation_runs", headers={**self.h, "Prefer": "return=minimal"},
                        json=dict(student_id=student_id, pipeline=pipeline, result=result, input_snapshot=input_snapshot,
                                  model_version=model_version, provenance=provenance))
        r.raise_for_status()
