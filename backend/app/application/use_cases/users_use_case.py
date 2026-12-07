from app.application.dto.schemas import CreateUserRequest, UserDTO
from app.core.exceptions import ValidationError
from app.domain.repositories.clinical_repo import UserRepository


class ListUsersUseCase:
    def __init__(self, user_repo: UserRepository) -> None:
        self._user_repo = user_repo

    def execute(self) -> list[UserDTO]:
        users = self._user_repo.list_users()
        return [
            UserDTO(
                id=user.id,
                name=user.name,
                email=user.email,
                role_code=user.role_code,
                employee_id=user.employee_id,
                workstation=user.workstation,
                role_name=user.role_name,
                department=user.department,
            )
            for user in users
        ]


class CreateUserUseCase:
    def __init__(self, user_repo: UserRepository) -> None:
        self._user_repo = user_repo

    def execute(self, payload: CreateUserRequest) -> UserDTO:
        name = payload.name.strip()
        email = payload.email.strip().lower()
        employee_id = payload.employee_id.strip().upper()
        workstation = (payload.workstation or "WS-RAD-02").strip()

        if not name or not email or not employee_id or "@" not in email:
            raise ValidationError(
                "Nama lengkap, email institusi yang valid, dan ID pegawai wajib diisi."
            )

        user = self._user_repo.create_user(
            name=name,
            email=email,
            role_code=payload.role_code,
            employee_id=employee_id,
            workstation=workstation,
        )

        return UserDTO(
            id=user.id,
            name=user.name,
            email=user.email,
            role_code=user.role_code,
            employee_id=user.employee_id,
            workstation=user.workstation,
            role_name=user.role_name,
            department=user.department,
        )
