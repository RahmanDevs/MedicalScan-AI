from app.application.dto.schemas import RoleDTO
from app.domain.repositories.clinical_repo import RoleRepository


class ListRolesUseCase:
    def __init__(self, role_repo: RoleRepository) -> None:
        self._role_repo = role_repo

    def execute(self) -> list[RoleDTO]:
        roles = self._role_repo.list_roles()
        return [
            RoleDTO(
                id=role.id,
                code=role.code,
                name=role.name,
                department=role.department,
                default_user_name=role.default_user_name,
                summary=role.summary,
                allowedMenus=role.allowed_menus,
            )
            for role in roles
        ]
