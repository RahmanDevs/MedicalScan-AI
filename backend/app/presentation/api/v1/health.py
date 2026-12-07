from fastapi import APIRouter, Depends

from app.application.use_cases.vision_use_case import GetVisionHealthUseCase
from app.core.config import Settings, get_settings
from app.presentation.dependencies import get_vision_health_use_case

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check(
    settings: Settings = Depends(get_settings),
    vision_health: GetVisionHealthUseCase = Depends(get_vision_health_use_case),
):
    model_status = vision_health.execute()
    return {
        "success": True,
        "status": "ok",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "database": "sqlite3",
        "vision_model": model_status.model_dump(),
    }
