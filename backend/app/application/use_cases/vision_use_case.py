from app.application.dto.schemas import (
    BoundingBoxDTO,
    LesionFindingDTO,
    VisionEmbedDTO,
    VisionHealthDTO,
    VisionInferDTO,
)
from app.core.exceptions import PayloadTooLargeError, ValidationError
from app.domain.repositories.vision_engine import VisionModelEngine


class GetVisionHealthUseCase:
    def __init__(self, vision_engine: VisionModelEngine) -> None:
        self._vision_engine = vision_engine

    def execute(self) -> VisionHealthDTO:
        status = self._vision_engine.get_status()
        return VisionHealthDTO(
            model_name=status.model_name,
            device=status.device,
            embedding_dim=status.embedding_dim,
            loaded=status.loaded,
            runtime_backend=status.runtime_backend,
        )


def _validate_image_payload(image_bytes: bytes, max_upload_mb: int) -> None:
    if not image_bytes:
        raise ValidationError("Berkas citra radiologi kosong atau tidak valid.")

    max_bytes = max_upload_mb * 1024 * 1024
    if len(image_bytes) > max_bytes:
        raise PayloadTooLargeError(
            f"Ukuran berkas melebihi batas maksimal {max_upload_mb} MB."
        )


class RunVisionInferenceUseCase:
    def __init__(
        self, vision_engine: VisionModelEngine, max_upload_mb: int = 25
    ) -> None:
        self._vision_engine = vision_engine
        self._max_upload_mb = max_upload_mb

    def execute(
        self, image_bytes: bytes, filename: str, modality: str
    ) -> VisionInferDTO:
        _validate_image_payload(image_bytes, self._max_upload_mb)
        result = self._vision_engine.infer_image(
            image_bytes=image_bytes,
            filename=filename or "unnamed-scan.dcm",
            modality=(modality or "CT-Thorax").strip(),
        )
        return VisionInferDTO(
            model_name=result.model_name,
            modality=result.modality,
            filename=result.filename,
            byte_size=result.byte_size,
            latency_ms=result.latency_ms,
            embedding_dim=result.embedding_dim,
            embedding_checksum=result.embedding_checksum,
            findings=[
                LesionFindingDTO(
                    label=finding.label,
                    anatomical_site=finding.anatomical_site,
                    confidence_pct=finding.confidence_pct,
                    priority=finding.priority,
                    bbox=BoundingBoxDTO(
                        x=finding.bbox.x,
                        y=finding.bbox.y,
                        width=finding.bbox.width,
                        height=finding.bbox.height,
                    ),
                )
                for finding in result.findings
            ],
        )


class ExtractImageEmbeddingUseCase:
    def __init__(
        self, vision_engine: VisionModelEngine, max_upload_mb: int = 25
    ) -> None:
        self._vision_engine = vision_engine
        self._max_upload_mb = max_upload_mb

    def execute(
        self,
        image_bytes: bytes,
        filename: str,
        modality: str,
        include_vector: bool = False,
    ) -> VisionEmbedDTO:
        _validate_image_payload(image_bytes, self._max_upload_mb)
        result = self._vision_engine.extract_embedding(
            image_bytes=image_bytes,
            filename=filename or "unnamed-scan.dcm",
            modality=(modality or "CT-Thorax").strip(),
            include_vector=include_vector,
        )
        return VisionEmbedDTO(
            model_name=result.model_name,
            modality=result.modality,
            filename=result.filename,
            byte_size=result.byte_size,
            embedding_dim=result.embedding_dim,
            norm=result.norm,
            checksum=result.checksum,
            latency_ms=result.latency_ms,
            vector_preview=result.vector_preview,
            embedding=result.embedding,
        )
