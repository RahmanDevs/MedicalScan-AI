from contextlib import asynccontextmanager
from pathlib import Path

# FastAPI Library
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.core.config import Settings, get_settings
from app.core.exceptions import register_exception_handlers
from app.infrastructure.db.init_db import ensure_database_initialized
from app.infrastructure.ml.vision_adapter import LocalVisionModelAdapter
from app.presentation.api.v1.router import api_router

# Create API for Presentation Layer
def create_app(custom_settings: Settings | None = None) -> FastAPI:
    settings = custom_settings or get_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        ensure_database_initialized(
            settings.resolved_database_path,
            settings.resolved_schema_path,
        )
        engine = LocalVisionModelAdapter(
            model_name=settings.VISION_MODEL_NAME,
            embedding_dim=settings.VISION_EMBEDDING_DIM,
            device=settings.VISION_DEVICE,
        )
        engine.warmup()
        app.state.vision_engine = engine
        yield

    # Description API Docs
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description=(
            "Backend FastAPI untuk Portal Radiologi Klinis MedScan AI "
            "dan layanan inferensi model Computer Vision."
        ),
        lifespan=lifespan,
    )

    # Register Handler
    register_exception_handlers(app)

    #  Adding Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )

    #  API Router
    app.include_router(api_router, prefix="/api")

    dist_dir = settings.resolved_frontend_dist_dir
    index_html = dist_dir / "index.html"

    if settings.SERVE_FRONTEND_DIST and index_html.is_file():
        assets_dir = dist_dir / "assets"
        if assets_dir.is_dir():
            app.mount(
                "/assets",
                StaticFiles(directory=str(assets_dir)),
                name="frontend-assets",
            )

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str):
            if full_path == "api" or full_path.startswith("api/"):
                return JSONResponse(
                    status_code=404,
                    content={"success": False, "error": "Endpoint API tidak ditemukan."},
                )

            if full_path:
                candidate = (dist_dir / full_path).resolve()
                if candidate.is_relative_to(dist_dir) and candidate.is_file():
                    return FileResponse(candidate)

                suffix = Path(full_path).suffix.lower()
                if full_path.startswith("assets/") or (suffix and suffix != ".html"):
                    return JSONResponse(
                        status_code=404,
                        content={"success": False, "error": "Berkas tidak ditemukan."},
                    )

            return FileResponse(index_html)
    else:

        @app.get("/", tags=["Health"])
        def api_root_status():
            return {
                "success": True,
                "status": "ok",
                "service": settings.APP_NAME,
                "version": settings.APP_VERSION,
                "mode": "api-only",
                "endpoints": {
                    "health": "/api/health",
                    "vision_health": "/api/vision/health",
                    "docs": "/docs",
                    "redoc": "/redoc",
                    "roles": "/api/roles",
                    "studies": "/api/studies",
                    "users": "/api/users",
                    "vision_infer": "/api/vision/infer",
                    "vision_embed": "/api/vision/embed",
                },
            }

    return app


app = create_app()
