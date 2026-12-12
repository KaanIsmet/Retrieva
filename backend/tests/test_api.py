from io import BytesIO

from fastapi.testclient import TestClient

from main import health, root
from services.document_processing import EMPTY_LIBRARY_ANSWER


def auth_header(client: TestClient, username: str = "ada") -> dict[str, str]:
    created = client.post(
        "/user/",
        json={
            "username": username,
            "email": f"{username}@example.com",
            "password": "longenough",
        },
    )
    assert created.status_code == 201, created.text
    logged_in = client.post(
        "/user/login",
        json={"username": username, "password": "longenough"},
    )
    assert logged_in.status_code == 200, logged_in.text
    token = logged_in.headers["set-cookie"].split(";", 1)[0].removeprefix("session=")
    return {"Cookie": f"session={token}"}


def test_health_payloads():
    assert root() == {"message": "application running successfully"}
    assert health() == {"status": "OK"}


def test_register_login_and_me(client):
    headers = auth_header(client)

    me = client.get("/user/me", headers=headers)

    assert me.status_code == 200
    body = me.json()
    assert body["username"] == "ada"
    assert body["email"] == "ada@example.com"
    assert body["calls_remaining"] == 30
    assert body["calls_limit"] == 30


def test_duplicate_username_conflicts(client):
    payload = {
        "username": "ada",
        "email": "ada@example.com",
        "password": "longenough",
    }
    assert client.post("/user/", json=payload).status_code == 201

    again = client.post(
        "/user/",
        json={
            "username": "ada",
            "email": "other@example.com",
            "password": "longenough",
        },
    )
    assert again.status_code == 409


def test_short_password_is_rejected(client):
    response = client.post(
        "/user/",
        json={"username": "ada", "email": "ada@example.com", "password": "short"},
    )
    assert response.status_code == 422


def test_login_rejects_a_wrong_password(client):
    client.post(
        "/user/",
        json={"username": "ada", "email": "ada@example.com", "password": "longenough"},
    )

    response = client.post(
        "/user/login",
        json={"username": "ada", "password": "not-the-password"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid username or password"


def test_document_routes_require_a_session(client):
    assert client.get("/document/").status_code == 401
    assert client.post("/document/chat", json={"message": "hello"}).status_code == 401


def test_chat_without_documents_does_not_spend_a_call(client, monkeypatch):
    monkeypatch.setattr("api.v1.document.user_has_chunks", lambda db, user_id: False)
    headers = auth_header(client)

    response = client.post(
        "/document/chat",
        json={"message": "What did I ship?"},
        headers=headers,
    )

    assert response.status_code == 200
    body = response.json()
    assert body["answer"] == EMPTY_LIBRARY_ANSWER
    assert body["calls_remaining"] == 30


def test_chat_rejects_an_unknown_task(client):
    headers = auth_header(client)

    response = client.post(
        "/document/chat",
        json={"message": "hello", "task": "poem"},
        headers=headers,
    )

    assert response.status_code == 422


def test_upload_rejects_unsupported_types_and_empty_files(client, monkeypatch):
    monkeypatch.setattr("api.v1.document.index_stored_file", lambda db, record: None)
    headers = auth_header(client)

    wrong_type = client.post(
        "/document/",
        headers=headers,
        files={"file": ("notes.md", b"# notes", "text/markdown")},
    )
    assert wrong_type.status_code == 415

    empty = client.post(
        "/document/",
        headers=headers,
        files={"file": ("notes.txt", b"", "text/plain")},
    )
    assert empty.status_code == 422


def test_upload_lists_a_plain_text_file(client, monkeypatch):
    monkeypatch.setattr("api.v1.document.index_stored_file", lambda db, record: None)
    headers = auth_header(client)
    payload = b"Shipped the upload route."

    created = client.post(
        "/document/",
        headers=headers,
        data={"title": "Work notes"},
        files={"file": ("notes.txt", BytesIO(payload), "text/plain")},
    )

    assert created.status_code == 201, created.text
    body = created.json()
    assert body["filename"] == "notes.txt"
    assert body["title"] == "Work notes"
    assert body["content_type"] == "text/plain"
    assert body["size"] == len(payload)

    listed = client.get("/document/", headers=headers)
    assert listed.status_code == 200
    assert [item["filename"] for item in listed.json()] == ["notes.txt"]
