from app.application.dto.schemas import StudyDTO
from app.core.exceptions import EntityNotFoundError, ValidationError
from app.domain.entities.clinical import StudyState
from app.domain.repositories.clinical_repo import StudyRepository


class ListStudiesUseCase:
    def __init__(self, study_repo: StudyRepository) -> None:
        self._study_repo = study_repo

    def execute(self) -> list[StudyDTO]:
        studies = self._study_repo.list_studies()
        return [
            StudyDTO(
                id=study.id,
                patient_name=study.patient_name,
                patient_age=study.patient_age,
                medical_record_no=study.medical_record_no,
                modality=study.modality,
                ai_finding=study.ai_finding,
                confidence_pct=study.confidence_pct,
                state_code=study.state_code,
                created_time=study.created_time,
                assigned_doctor_id=study.assigned_doctor_id,
                state_label=study.state_label,
                actor_role=study.actor_role,
                doctor_name=study.doctor_name,
            )
            for study in studies
        ]


class UpdateStudyStateUseCase:
    def __init__(self, study_repo: StudyRepository) -> None:
        self._study_repo = study_repo

    def execute(self, study_id: str, next_state: StudyState) -> str:
        cleaned_id = study_id.strip()
        if not cleaned_id:
            raise ValidationError("Nomor aksesi studi wajib diisi.")

        updated = self._study_repo.update_state(cleaned_id, next_state)
        if not updated:
            raise EntityNotFoundError(
                f"Studi dengan nomor aksesi {cleaned_id} tidak ditemukan."
            )

        return f"Studi {cleaned_id} berhasil diperbarui ke status {next_state}."
