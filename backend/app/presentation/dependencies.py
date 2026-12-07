from fastapi import Depends, Request

from app.application.use_cases.roles_use_case import ListRolesUseCase
from app.application.use_cases.studies_use_case import (
    ListStudiesUseCase,
    UpdateStudyStateUseCase,
)
from app.application.use_cases.users_use_case import (
    CreateUserUseCase,
    ListUsersUseCase,
)
from app.application.use_cases.vision_use_case import (
    ExtractImageEmbeddingUseCase,
    GetVisionHealthUseCase,
    RunVisionInferenceUseCase,
)
from app.core.config import Settings, get_settings
from app.domain.repositories.clinical_repo import (
    RoleRepository,
    StudyRepository,
    UserRepository,
)
from app.domain.repositories.vision_engine import VisionModelEngine
from app.infrastructure.db.connection import SQLiteConnectionFactory
from app.infrastructure.db.sqlite_repos import (
    SQLiteRoleRepository,
    SQLiteStudyRepository,
    SQLiteUserRepository,
)
from app.infrastructure.ml.vision_adapter import LocalVisionModelAdapter


def get_connection_factory(
    settings: Settings = Depends(get_settings),
) -> SQLiteConnectionFactory:
    return SQLiteConnectionFactory(settings.resolved_database_path)


def get_role_repo(
    factory: SQLiteConnectionFactory = Depends(get_connection_factory),
) -> RoleRepository:
    return SQLiteRoleRepository(factory)


def get_study_repo(
    factory: SQLiteConnectionFactory = Depends(get_connection_factory),
) -> StudyRepository:
    return SQLiteStudyRepository(factory)


def get_user_repo(
    factory: SQLiteConnectionFactory = Depends(get_connection_factory),
) -> UserRepository:
    return SQLiteUserRepository(factory)


def get_vision_engine(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> VisionModelEngine:
    engine = getattr(request.app.state, "vision_engine", None)
    if engine is None:
        engine = LocalVisionModelAdapter(
            model_name=settings.VISION_MODEL_NAME,
            embedding_dim=settings.VISION_EMBEDDING_DIM,
            device=settings.VISION_DEVICE,
        )
        engine.warmup()
        request.app.state.vision_engine = engine
    return engine


def get_list_roles_use_case(
    role_repo: RoleRepository = Depends(get_role_repo),
) -> ListRolesUseCase:
    return ListRolesUseCase(role_repo)


def get_list_studies_use_case(
    study_repo: StudyRepository = Depends(get_study_repo),
) -> ListStudiesUseCase:
    return ListStudiesUseCase(study_repo)


def get_update_study_state_use_case(
    study_repo: StudyRepository = Depends(get_study_repo),
) -> UpdateStudyStateUseCase:
    return UpdateStudyStateUseCase(study_repo)


def get_list_users_use_case(
    user_repo: UserRepository = Depends(get_user_repo),
) -> ListUsersUseCase:
    return ListUsersUseCase(user_repo)


def get_create_user_use_case(
    user_repo: UserRepository = Depends(get_user_repo),
) -> CreateUserUseCase:
    return CreateUserUseCase(user_repo)


def get_vision_health_use_case(
    vision_engine: VisionModelEngine = Depends(get_vision_engine),
) -> GetVisionHealthUseCase:
    return GetVisionHealthUseCase(vision_engine)


def get_vision_infer_use_case(
    vision_engine: VisionModelEngine = Depends(get_vision_engine),
    settings: Settings = Depends(get_settings),
) -> RunVisionInferenceUseCase:
    return RunVisionInferenceUseCase(
        vision_engine=vision_engine,
        max_upload_mb=settings.MAX_UPLOAD_MB,
    )


def get_vision_embed_use_case(
    vision_engine: VisionModelEngine = Depends(get_vision_engine),
    settings: Settings = Depends(get_settings),
) -> ExtractImageEmbeddingUseCase:
    return ExtractImageEmbeddingUseCase(
        vision_engine=vision_engine,
        max_upload_mb=settings.MAX_UPLOAD_MB,
    )
