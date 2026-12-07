from typing import Generic, TypeVar

from pydantic import BaseModel, Field

from app.domain.entities.clinical import RoleCode, StudyState

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    success: bool = True
    source: str | None = None
    message: str | None = None
    data: T | None = None


class RoleDTO(BaseModel):
    id: int
    code: RoleCode
    name: str
    department: str
    default_user_name: str
    summary: str
    allowedMenus: list[str] = Field(default_factory=list)


class StudyDTO(BaseModel):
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


class StudyActionRequest(BaseModel):
    studyId: str = Field(..., min_length=1)
    nextState: StudyState


class StudyActionResponse(BaseModel):
    success: bool = True
    message: str


class UserDTO(BaseModel):
    id: int
    name: str
    email: str
    role_code: RoleCode
    employee_id: str
    workstation: str
    role_name: str | None = None
    department: str | None = None


class CreateUserRequest(BaseModel):
    name: str = Field(..., min_length=2)
    email: str = Field(..., min_length=3)
    role_code: RoleCode
    employee_id: str = Field(..., min_length=2)
    workstation: str = "WS-RAD-02"


class BoundingBoxDTO(BaseModel):
    x: float
    y: float
    width: float
    height: float


class LesionFindingDTO(BaseModel):
    label: str
    anatomical_site: str
    confidence_pct: float
    priority: str
    bbox: BoundingBoxDTO


class VisionInferDTO(BaseModel):
    model_name: str
    modality: str
    filename: str
    byte_size: int
    latency_ms: float
    embedding_dim: int
    embedding_checksum: str
    findings: list[LesionFindingDTO]


class VisionEmbedDTO(BaseModel):
    model_name: str
    modality: str
    filename: str
    byte_size: int
    embedding_dim: int
    norm: float
    checksum: str
    latency_ms: float
    vector_preview: list[float]
    embedding: list[float] | None = None


class VisionHealthDTO(BaseModel):
    model_name: str
    device: str
    embedding_dim: int
    loaded: bool
    runtime_backend: str
