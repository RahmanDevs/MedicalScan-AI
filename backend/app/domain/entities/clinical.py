from dataclasses import dataclass, field
from typing import Literal

RoleCode = Literal["doctor", "admin", "operator"]
StudyState = Literal["ingestion", "inference", "review", "verified"]


@dataclass(frozen=True, slots=True)
class Role:
    id: int
    code: RoleCode
    name: str
    department: str
    default_user_name: str
    summary: str
    allowed_menus: list[str] = field(default_factory=list)


@dataclass(frozen=True, slots=True)
class StaffUser:
    id: int
    name: str
    email: str
    role_code: RoleCode
    employee_id: str
    workstation: str
    role_name: str | None = None
    department: str | None = None


@dataclass(frozen=True, slots=True)
class Study:
    id: str
    patient_name: str
    patient_age: int | None
    medical_record_no: str
    modality: str
    ai_finding: str
    confidence_pct: float
    state_code: StudyState
    created_time: str
    assigned_doctor_id: int | None
    state_label: str | None = None
    actor_role: str | None = None
    doctor_name: str | None = None
