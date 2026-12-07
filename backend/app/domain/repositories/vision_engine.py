from abc import ABC, abstractmethod

from app.domain.entities.vision import (
    EmbeddingResult,
    VisionInferenceResult,
    VisionModelStatus,
)


class VisionModelEngine(ABC):
    """Port for Computer Vision inference and embedding extraction models."""

    @abstractmethod
    def warmup(self) -> None:
        """Load weights into memory once during application startup."""

    @abstractmethod
    def get_status(self) -> VisionModelStatus:
        """Return current model readiness, device, and embedding dimension."""

    @abstractmethod
    def infer_image(
        self, image_bytes: bytes, filename: str, modality: str
    ) -> VisionInferenceResult:
        """Run lesion detection/classification and return findings plus embedding summary."""

    @abstractmethod
    def extract_embedding(
        self,
        image_bytes: bytes,
        filename: str,
        modality: str,
        include_vector: bool = False,
    ) -> EmbeddingResult:
        """Extract L2-normalized image feature embedding for similarity search or RAG."""
