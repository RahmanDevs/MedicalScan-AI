from fastapi import APIRouter, Depends, status

from app.application.dto.schemas import (
    ApiResponse,
    CreateUserRequest,
    RoleDTO,
    StudyActionRequest,
    StudyActionResponse,
    StudyDTO,
    UserDTO,
)
from app.application.use_cases.roles_use_case import ListRolesUseCase
from app.application.use_cases.studies_use_case import (
    ListStudiesUseCase,
    UpdateStudyStateUseCase,
)
from app.application.use_cases.users_use_case import (
    CreateUserUseCase,
    ListUsersUseCase,
)
from app.presentation.dependencies import (
    get_create_user_use_case,
    get_list_roles_use_case,
    get_list_studies_use_case,
    get_list_users_use_case,
    get_update_study_state_use_case,
)

router = APIRouter(tags=["Clinical Workflow"])


@router.get("/roles", response_model=ApiResponse[list[RoleDTO]])
def list_roles(use_case: ListRolesUseCase = Depends(get_list_roles_use_case)):
    return ApiResponse(success=True, source="sqlite3", data=use_case.execute())


@router.get("/studies", response_model=ApiResponse[list[StudyDTO]])
def list_studies(use_case: ListStudiesUseCase = Depends(get_list_studies_use_case)):
    return ApiResponse(success=True, source="sqlite3", data=use_case.execute())


@router.post("/studies/action", response_model=StudyActionResponse)
def update_study_action(
    payload: StudyActionRequest,
    use_case: UpdateStudyStateUseCase = Depends(get_update_study_state_use_case),
):
    message = use_case.execute(payload.studyId, payload.nextState)
    return StudyActionResponse(success=True, message=message)


@router.get("/users", response_model=ApiResponse[list[UserDTO]])
def list_users(use_case: ListUsersUseCase = Depends(get_list_users_use_case)):
    return ApiResponse(success=True, source="sqlite3", data=use_case.execute())


@router.post(
    "/users",
    status_code=status.HTTP_201_CREATED,
    response_model=ApiResponse[UserDTO],
)
def create_user(
    payload: CreateUserRequest,
    use_case: CreateUserUseCase = Depends(get_create_user_use_case),
):
    created = use_case.execute(payload)
    return ApiResponse(
        success=True,
        source="sqlite3",
        message=f"Akun staf {created.name} berhasil didaftarkan.",
        data=created,
    )
