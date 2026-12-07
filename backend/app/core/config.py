from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env."""

    APP_NAME: str = "MedScan AI (API Docs)"
    APP_VERSION: str = "1.0.0"
    HOST: str = "127.0.0.1"
    PORT: int = 8000

    DATABASE_PATH: str = "database/medai.db"
    SCHEMA_PATH: str = "database/schema.sql"

    SERVE_FRONTEND_DIST: bool = False
    FRONTEND_DIST_DIR: str = "../frontend/dist"

    # (Ubah) ketika sudah mau di deploy
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]

    # (Ubah) kalau nama berbeda modelnya
    VISION_MODEL_NAME: str = "MedScan-Vision-v2.4"
    VISION_EMBEDDING_DIM: int = 512
    VISION_DEVICE: str = "cpu"
    MAX_UPLOAD_MB: int = 25

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    def _resolve_path(self, raw_path: str) -> Path:
        candidate = Path(raw_path)
        if candidate.is_absolute():
            return candidate
        return (BACKEND_DIR / candidate).resolve()

    @property
    def resolved_database_path(self) -> Path:
        return self._resolve_path(self.DATABASE_PATH)

    @property
    def resolved_schema_path(self) -> Path:
        return self._resolve_path(self.SCHEMA_PATH)

    @property
    def resolved_frontend_dist_dir(self) -> Path:
        return self._resolve_path(self.FRONTEND_DIST_DIR)


@lru_cache
def get_settings() -> Settings:
    return Settings()