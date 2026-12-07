import hashlib
import math
import time

from app.domain.entities.vision import (
    BoundingBox,
    EmbeddingResult,
    LesionFinding,
    VisionInferenceResult,
    VisionModelStatus,
)
from app.domain.repositories.vision_engine import VisionModelEngine

MODALITY_TEMPLATES = {
    "CT-Thorax": (
        "Solitary Pulmonary Nodule",
        "Lobus Superior Pulmo Dextra (Apikal)",
        "high",
    ),
    "Chest X-Ray": (
        "Infiltrat Parahilar & Basal Bilateral",
        "Lapang Paru Tengah dan Bawah",
        "normal",
    ),
    "Brain MRI": (
        "Segmentasi T2-FLAIR Parenkim Serebri",
        "Supratentorial Hemisfer Kanan",
        "normal",
    ),
    "CT Angiography": (
        "Evaluasi Vaskularisasi Torakoabdominal",
        "Arkus Aorta & Arteri Pulmonalis",
        "normal",
    ),
}


class LocalVisionModelAdapter(VisionModelEngine):
    """
    Clean Architecture adapter for Computer Vision inference and embedding extraction.

    Replace `_compute_embedding_vector` and `_predict_findings` with an ONNX Runtime
    (`onnxruntime.InferenceSession`), PyTorch, BiomedCLIP, or MedSAM runtime while
    keeping `warmup()` inside FastAPI lifespan so weights are loaded only once.
    """

    def __init__(
        self,
        *,
        model_name: str = "MedScan-Vision-v2.4",
        embedding_dim: int = 512,
        device: str = "cpu",
    ) -> None:
        self._model_name = model_name
        self._embedding_dim = embedding_dim
        self._device = device
        self._loaded = False

    def warmup(self) -> None:
        # Load ONNX/PyTorch weights here in production so inference stays hot in memory.
        self._loaded = True

    def get_status(self) -> VisionModelStatus:
        return VisionModelStatus(
            model_name=self._model_name,
            device=self._device,
            embedding_dim=self._embedding_dim,
            loaded=self._loaded,
            runtime_backend="deterministic-cv-adapter",
        )

    def infer_image(
        self, image_bytes: bytes, filename: str, modality: str
    ) -> VisionInferenceResult:
        if not self._loaded:
            self.warmup()

        started = time.perf_counter()
        digest, vector = self._compute_embedding_vector(image_bytes, modality)
        finding_tuple = MODALITY_TEMPLATES.get(
            modality,
            ("Evaluasi Anomali Citra Radiologi", "Regio Pemeriksaan Utama", "normal"),
        )

        # Derive deterministic confidence & bounding box from digest bytes
        confidence = round(92.0 + (digest[0] / 255.0) * 7.2, 1)
        bbox = BoundingBox(
            x=round(0.28 + (digest[1] / 255.0) * 0.25, 3),
            y=round(0.22 + (digest[2] / 255.0) * 0.22, 3),
            width=round(0.14 + (digest[3] / 255.0) * 0.12, 3),
            height=round(0.14 + (digest[4] / 255.0) * 0.12, 3),
        )
        finding = LesionFinding(
            label=finding_tuple[0],
            anatomical_site=finding_tuple[1],
            confidence_pct=confidence,
            priority=finding_tuple[2],
            bbox=bbox,
        )
        elapsed_ms = round((time.perf_counter() - started) * 1000.0, 2)

        return VisionInferenceResult(
            model_name=self._model_name,
            modality=modality,
            filename=filename,
            byte_size=len(image_bytes),
            latency_ms=elapsed_ms,
            embedding_dim=len(vector),
            embedding_checksum=digest.hex()[:16],
            findings=[finding],
        )

    def extract_embedding(
        self,
        image_bytes: bytes,
        filename: str,
        modality: str,
        include_vector: bool = False,
    ) -> EmbeddingResult:
        if not self._loaded:
            self.warmup()

        started = time.perf_counter()
        digest, vector = self._compute_embedding_vector(image_bytes, modality)
        norm = round(math.sqrt(sum(val * val for val in vector)), 6)
        elapsed_ms = round((time.perf_counter() - started) * 1000.0, 2)

        return EmbeddingResult(
            model_name=self._model_name,
            modality=modality,
            filename=filename,
            byte_size=len(image_bytes),
            embedding_dim=len(vector),
            norm=norm,
            checksum=digest.hex()[:16],
            latency_ms=elapsed_ms,
            vector_preview=vector[:8],
            embedding=vector if include_vector else None,
        )

    def _compute_embedding_vector(
        self, image_bytes: bytes, modality: str
    ) -> tuple[bytes, list[float]]:
        base_digest = hashlib.sha256(
            modality.encode("utf-8") + b"::" + image_bytes
        ).digest()

        raw_values: list[float] = []
        counter = 0
        while len(raw_values) < self._embedding_dim:
            block = hashlib.sha256(
                base_digest + counter.to_bytes(4, "big")
            ).digest()
            for idx in range(0, len(block), 2):
                if len(raw_values) >= self._embedding_dim:
                    break
                unsigned = int.from_bytes(block[idx : idx + 2], "big")
                raw_values.append((unsigned / 32767.5) - 1.0)
            counter += 1

        l2_norm = math.sqrt(sum(v * v for v in raw_values)) or 1.0
        normalized = [round(v / l2_norm, 6) for v in raw_values]
        return base_digest, normalized
