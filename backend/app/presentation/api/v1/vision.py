from fastapi import APIRouter, Depends, File, Form, UploadFile

from app.application.dto.schemas import (
    ApiResponse,
    VisionEmbedDTO,
    VisionHealthDTO,
    VisionInferDTO,
)
from app.application.use_cases.vision_use_case import (
    ExtractImageEmbeddingUseCase,
    GetVisionHealthUseCase,
    RunVisionInferenceUseCase,
)
from app.presentation.dependencies import (
    get_vision_embed_use_case,
    get_vision_health_use_case,
    get_vision_infer_use_case,
)

router = APIRouter(prefix="/vision", tags=["Computer Vision & Embedding"])


@router.get("/health", response_model=ApiResponse[VisionHealthDTO])
def vision_health(
    use_case: GetVisionHealthUseCase = Depends(get_vision_health_use_case),
):
    return ApiResponse(
        success=True,
        source="vision-engine",
        data=use_case.execute(),
    )


@router.post("/infer", response_model=ApiResponse[VisionInferDTO])
def infer_scan(
    file: UploadFile = File(...),
    modality: str = Form("CT-Thorax"),
    use_case: RunVisionInferenceUseCase = Depends(get_vision_infer_use_case),
):
    """Run CV lesion detection on uploaded medical image/DICOM bytes off the async loop."""
    image_bytes = file.file.read()
    result = use_case.execute(
        image_bytes=image_bytes,
        filename=file.filename or "scan.dcm",
        modality=modality,
    )
    return ApiResponse(
        success=True,
        source="vision-engine",
        data=result,
    )


@router.post("/embed", response_model=ApiResponse[VisionEmbedDTO])
def embed_scan(
    file: UploadFile = File(...),
    modality: str = Form("CT-Thorax"),
    include_vector: bool = Form(False),
    use_case: ExtractImageEmbeddingUseCase = Depends(get_vision_embed_use_case),
):
    """Extract normalized CV feature embedding vector from uploaded medical image bytes."""
    image_bytes = file.file.read()
    result = use_case.execute(
        image_bytes=image_bytes,
        filename=file.filename or "scan.dcm",
        modality=modality,
        include_vector=include_vector,
    )
    return ApiResponse(
        success=True,
        source="vision-engine",
        data=result,
    )
