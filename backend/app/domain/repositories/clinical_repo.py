from abc import ABC, abstractmethod

from app.domain.entities.clinical import Role, RoleCode, StaffUser, Study, StudyState


class RoleRepository(ABC):
    @abstractmethod
    def list_roles(self) -> list[Role]:
        """Return all registered hospital roles with allowed menu identifiers."""


class StudyRepository(ABC):
    @abstractmethod
    def list_studies(self) -> list[Study]:
        """Return clinical radiology studies ordered by study identifier."""

    @abstractmethod
    def update_state(self, study_id: str, next_state: StudyState) -> bool:
        """Update workflow state for a study. Returns False if study does not exist."""


class UserRepository(ABC):
    @abstractmethod
    def list_users(self) -> list[StaffUser]:
        """Return all authorized hospital staff accounts."""

    @abstractmethod
    def create_user(
        self,
        *,
        name: str,
        email: str,
        role_code: RoleCode,
        employee_id: str,
        workstation: str,
    ) -> StaffUser:
        """Persist a new staff account and return the hydrated StaffUser entity."""
