from dataclasses import dataclass, field


@dataclass(frozen=True, slots=True)
class BoundingBox:
    x: float
    y: float
    width: float
    height: float


@dataclass(frozen=True, slots=True)
class LesionFinding:
    label: str
    anatomical_site: str
    confidence_pct: float
    priority: str
    bbox: BoundingBox


@dataclass(frozen=True, slots=True)
class VisionInferenceResult:
    model_name: str
    modality: str
    filename: str
    byte_size: int
    latency_ms: float
    embedding_dim: int
    embedding_checksum: str
    findings: list[LesionFinding] = field(default_factory=list)


@dataclass(frozen=True, slots=True)
class EmbeddingResult:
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


@dataclass(frozen=True, slots=True)
class VisionModelStatus:
    model_name: str
    device: str
    embedding_dim: int
    loaded: bool
    runtime_backend: str
