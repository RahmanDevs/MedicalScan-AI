import sqlite3

from app.core.exceptions import ConflictError
from app.domain.entities.clinical import Role, RoleCode, StaffUser, Study, StudyState
from app.domain.repositories.clinical_repo import (
    RoleRepository,
    StudyRepository,
    UserRepository,
)
from app.infrastructure.db.connection import SQLiteConnectionFactory


class SQLiteRoleRepository(RoleRepository):
    def __init__(self, factory: SQLiteConnectionFactory) -> None:
        self._factory = factory

    def list_roles(self) -> list[Role]:
        conn = self._factory.connect()
        try:
            role_rows = conn.execute("SELECT * FROM roles ORDER BY id ASC").fetchall()
            perm_rows = conn.execute(
                "SELECT DISTINCT role_code, menu_id FROM role_menus WHERE can_access = 1"
            ).fetchall()

            perms_by_role: dict[str, list[str]] = {}
            for row in perm_rows:
                perms_by_role.setdefault(row["role_code"], []).append(row["menu_id"])

            return [
                Role(
                    id=row["id"],
                    code=row["code"],
                    name=row["name"],
                    department=row["department"],
                    default_user_name=row["default_user_name"],
                    summary=row["summary"],
                    allowed_menus=perms_by_role.get(row["code"], []),
                )
                for row in role_rows
            ]
        finally:
            conn.close()


class SQLiteStudyRepository(StudyRepository):
    def __init__(self, factory: SQLiteConnectionFactory) -> None:
        self._factory = factory

    def list_studies(self) -> list[Study]:
        conn = self._factory.connect()
        try:
            rows = conn.execute(
                """
                SELECT s.*, w.label AS state_label, w.actor_role,
                       u.name AS doctor_name
                FROM studies s
                LEFT JOIN workflow_states w ON s.state_code = w.code
                LEFT JOIN users u ON s.assigned_doctor_id = u.id
                ORDER BY s.id ASC
                """
            ).fetchall()

            return [
                Study(
                    id=row["id"],
                    patient_name=row["patient_name"],
                    patient_age=row["patient_age"],
                    medical_record_no=row["medical_record_no"],
                    modality=row["modality"],
                    ai_finding=row["ai_finding"],
                    confidence_pct=float(row["confidence_pct"]),
                    state_code=row["state_code"],
                    created_time=row["created_time"],
                    assigned_doctor_id=row["assigned_doctor_id"],
                    state_label=row["state_label"],
                    actor_role=row["actor_role"],
                    doctor_name=row["doctor_name"],
                )
                for row in rows
            ]
        finally:
            conn.close()

    def update_state(self, study_id: str, next_state: StudyState) -> bool:
        conn = self._factory.connect()
        try:
            cursor = conn.execute(
                "UPDATE studies SET state_code = ? WHERE id = ?",
                (next_state, study_id),
            )
            conn.commit()
            return cursor.rowcount > 0
        finally:
            conn.close()


class SQLiteUserRepository(UserRepository):
    def __init__(self, factory: SQLiteConnectionFactory) -> None:
        self._factory = factory

    def list_users(self) -> list[StaffUser]:
        conn = self._factory.connect()
        try:
            rows = conn.execute(
                """
                SELECT u.*, r.name AS role_name, r.department
                FROM users u
                LEFT JOIN roles r ON u.role_code = r.code
                ORDER BY u.id ASC
                """
            ).fetchall()
            return [self._row_to_entity(row) for row in rows]
        finally:
            conn.close()

    def create_user(
        self,
        *,
        name: str,
        email: str,
        role_code: RoleCode,
        employee_id: str,
        workstation: str,
    ) -> StaffUser:
        conn = self._factory.connect()
        try:
            try:
                cursor = conn.execute(
                    """
                    INSERT INTO users (name, email, role_code, employee_id, workstation)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (name, email, role_code, employee_id, workstation),
                )
                conn.commit()
            except sqlite3.IntegrityError as exc:
                raise ConflictError(
                    "Email institusi atau ID pegawai sudah terdaftar di sistem."
                ) from exc

            row = conn.execute(
                """
                SELECT u.*, r.name AS role_name, r.department
                FROM users u
                LEFT JOIN roles r ON u.role_code = r.code
                WHERE u.id = ?
                """,
                (cursor.lastrowid,),
            ).fetchone()
            return self._row_to_entity(row)
        finally:
            conn.close()

    @staticmethod
    def _row_to_entity(row: sqlite3.Row) -> StaffUser:
        return StaffUser(
            id=row["id"],
            name=row["name"],
            email=row["email"],
            role_code=row["role_code"],
            employee_id=row["employee_id"],
            workstation=row["workstation"] or "WS-RAD-01",
            role_name=row["role_name"],
            department=row["department"],
        )
