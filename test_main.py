import os

TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")
if not TEST_DATABASE_URL:
    raise RuntimeError(
        "Set TEST_DATABASE_URL to a disposable PostgreSQL database before running tests"
    )
if not TEST_DATABASE_URL.startswith(("postgresql://", "postgresql+")):
    raise RuntimeError("TEST_DATABASE_URL must use PostgreSQL")

os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ.setdefault("SECRET_KEY", "test-secret-key")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.models import Users


test_engine = create_engine(TEST_DATABASE_URL)
TestingSessionLocal = sessionmaker(bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


def auth_headers(client: TestClient) -> dict[str, str]:
    response = client.post(
        "/login",
        json={"email": "test@example.com", "password": "secret1"},
    )
    assert response.status_code == 200
    token = response.json()["access token"]
    return {"Authorization": f"Bearer {token}"}


def setup_user(client: TestClient) -> None:
    response = client.post(
        "/register",
        json={
            "username": "testuser",
            "email": "test@example.com",
            "password": "secret1",
        },
    )
    assert response.status_code == 200


def setup_function() -> None:
    Base.metadata.create_all(bind=test_engine)


def teardown_function() -> None:
    Base.metadata.drop_all(bind=test_engine)


def test_register_endpoint() -> None:
    with TestClient(app) as client:
        response = client.post(
            "/register",
            json={
                "username": "testuser",
                "email": "test@example.com",
                "password": "secret1",
            },
        )

        assert response.status_code == 200
        assert response.json() == {"message": "new user created"}


def test_login_endpoint() -> None:
    with TestClient(app) as client:
        setup_user(client)
        response = client.post(
            "/login",
            json={"email": "test@example.com", "password": "secret1"},
        )

        assert response.status_code == 200
        assert response.json()["token type"] == "bearer"
        assert response.json()["access token"]


def test_get_users_endpoint() -> None:
    with TestClient(app) as client:
        setup_user(client)
        response = client.get("/users", headers=auth_headers(client))

        assert response.status_code == 200
        assert response.json()[0]["email"] == "test@example.com"


def test_get_user_endpoint() -> None:
    with TestClient(app) as client:
        setup_user(client)
        with TestingSessionLocal() as db:
            user_id = db.query(Users).first().id

        response = client.get(f"/user/{user_id}", headers=auth_headers(client))

        assert response.status_code == 200
        assert response.json()["username"] == "testuser"


def test_delete_user_endpoint() -> None:
    with TestClient(app) as client:
        setup_user(client)
        with TestingSessionLocal() as db:
            user_id = db.query(Users).first().id

        response = client.delete(
            f"/delete/{user_id}",
            headers=auth_headers(client),
        )

        assert response.status_code == 200
        assert response.json() == {"message": "user deleted"}
