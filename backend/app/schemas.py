from typing import Optional
from pydantic import BaseModel


class StudentRequest(BaseModel):
    student_id: str


class SkillGapRequest(BaseModel):
    student_id: str
    career_id: str
