from fastapi.testclient import TestClient

from app.dependencies.auth import CurrentUser, get_current_user
from app.main import create_app


def test_me_requires_a_bearer_token() -> None:
    response = TestClient(create_app()).get("/v1/me")

    assert response.status_code == 401


def test_me_returns_verified_user() -> None:
    app = create_app()
    app.dependency_overrides[get_current_user] = lambda: CurrentUser(
        id="00000000-0000-0000-0000-000000000001",
        email="moto@example.com",
        is_anonymous=False,
        role="authenticated",
    )

    response = TestClient(app).get("/v1/me")

    assert response.status_code == 200
    assert response.json()["id"] == "00000000-0000-0000-0000-000000000001"
    assert response.json()["email"] == "moto@example.com"
