from fastapi import APIRouter

from app.presentation.api.v1 import clinical, health, vision

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(clinical.router)
api_router.include_router(vision.router)
