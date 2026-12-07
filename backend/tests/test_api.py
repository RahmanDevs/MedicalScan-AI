from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app
from app.presentation.dependencies import get_settings as dep_get_settings


@pytest.fixture()
def client(tmp_path: Path):
    schema_src = Path(__file__).resolve().parents[1] / "database" / "schema.sql"
    test_db = tmp_path / "test_medai.db"

    test_settings = Settings(
        DATABASE_PATH=str(test_db),
        SCHEMA_PATH=str(schema_src),
        SERVE_FRONTEND_DIST=False,
        VISION_EMBEDDING_DIM=64,
    )

    app = create_app(test_settings)
    app.dependency_overrides[dep_get_settings] = lambda: test_settings

    with TestClient(app) as test_client:
        yield test_client


def test_root_api_status_and_health_check(client: TestClient):
    root_res = client.get("/")
    assert root_res.status_code == 200
    root_body = root_res.json()
    assert root_body["success"] is True
    assert root_body["status"] == "ok"
    assert root_body["mode"] == "api-only"
    assert root_body["endpoints"]["docs"] == "/docs"
    assert root_body["endpoints"]["health"] == "/api/health"

    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert body["status"] == "ok"
    assert body["vision_model"]["loaded"] is True
    assert body["vision_model"]["embedding_dim"] == 64


def test_list_roles_and_studies(client: TestClient):
    roles_res = client.get("/api/roles")
    assert roles_res.status_code == 200
    roles_body = roles_res.json()
    assert roles_body["success"] is True
    assert roles_body["source"] == "sqlite3"
    assert len(roles_body["data"]) == 3
    assert roles_body["data"][0]["allowedMenus"] == [
        "menu-worklist",
        "menu-viewer",
        "menu-reports",
    ]

    studies_res = client.get("/api/studies")
    assert studies_res.status_code == 200
    studies_body = studies_res.json()
    assert len(studies_body["data"]) == 4
    assert studies_body["data"][0]["id"] == "STD-2026-9041"


def test_update_study_state_and_not_found(client: TestClient):
    ok_res = client.post(
        "/api/studies/action",
        json={"studyId": "STD-2026-9041", "nextState": "verified"},
    )
    assert ok_res.status_code == 200
    assert ok_res.json()["success"] is True

    updated_studies = client.get("/api/studies").json()["data"]
    target = next(item for item in updated_studies if item["id"] == "STD-2026-9041")
    assert target["state_code"] == "verified"

    missing_res = client.post(
        "/api/studies/action",
        json={"studyId": "STD-NOT-FOUND", "nextState": "verified"},
    )
    assert missing_res.status_code == 404
    assert missing_res.json()["success"] is False

    invalid_res = client.post(
        "/api/studies/action",
        json={"studyId": "STD-2026-9041", "nextState": "invalid_state"},
    )
    assert invalid_res.status_code == 422
    assert invalid_res.json()["success"] is False


def test_users_list_create_and_conflict(client: TestClient):
    list_res = client.get("/api/users")
    assert list_res.status_code == 200
    assert len(list_res.json()["data"]) == 3

    create_res = client.post(
        "/api/users",
        json={
            "name": "dr. Nadia Kusuma, Sp.Rad",
            "email": "NADIA.RAD@RS-MEDAI.ID",
            "role_code": "doctor",
            "employee_id": "med-9050",
            "workstation": "WS-RAD-04",
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()["data"]
    assert created["email"] == "nadia.rad@rs-medai.id"
    assert created["employee_id"] == "MED-9050"
    assert created["role_name"] == "Dokter Radiolog"

    dup_res = client.post(
        "/api/users",
        json={
            "name": "Duplikat",
            "email": "nadia.rad@rs-medai.id",
            "role_code": "doctor",
            "employee_id": "MED-9999",
            "workstation": "WS-RAD-05",
        },
    )
    assert dup_res.status_code == 409
    assert dup_res.json()["success"] is False


def test_vision_infer_and_embedding(client: TestClient):
    health_res = client.get("/api/vision/health")
    assert health_res.status_code == 200
    assert health_res.json()["data"]["loaded"] is True

    sample_bytes = b"\x89PNG\r\n\x1a\n" + b"radiology-scan-sample-payload" * 8
    infer_res = client.post(
        "/api/vision/infer",
        files={"file": ("thorax-slice42.png", sample_bytes, "image/png")},
        data={"modality": "CT-Thorax"},
    )
    assert infer_res.status_code == 200
    infer_data = infer_res.json()["data"]
    assert infer_data["modality"] == "CT-Thorax"
    assert infer_data["embedding_dim"] == 64
    assert len(infer_data["findings"]) == 1
    assert infer_data["findings"][0]["label"] == "Solitary Pulmonary Nodule"

    embed_compact = client.post(
        "/api/vision/embed",
        files={"file": ("thorax-slice42.png", sample_bytes, "image/png")},
        data={"modality": "CT-Thorax", "include_vector": "false"},
    )
    assert embed_compact.status_code == 200
    compact_data = embed_compact.json()["data"]
    assert compact_data["embedding"] is None
    assert len(compact_data["vector_preview"]) == 8
    assert compact_data["norm"] == pytest.approx(1.0, abs=1e-4)

    embed_full = client.post(
        "/api/vision/embed",
        files={"file": ("thorax-slice42.png", sample_bytes, "image/png")},
        data={"modality": "CT-Thorax", "include_vector": "true"},
    )
    assert embed_full.status_code == 200
    full_data = embed_full.json()["data"]
    assert len(full_data["embedding"]) == 64

    empty_res = client.post(
        "/api/vision/infer",
        files={"file": ("empty.png", b"", "image/png")},
        data={"modality": "CT-Thorax"},
    )
    assert empty_res.status_code == 400
    assert empty_res.json()["success"] is False
