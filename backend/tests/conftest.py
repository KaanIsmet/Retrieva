"""Test setup that does not need Postgres, pgvector, or a live OpenAI key.

Environment variables are set before the app modules are imported. API tests
use an in-memory SQLite database and override `get_db`.
"""

import os

os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("OPENAI_API_KEY", "test-key")
os.environ.setdefault("OPENAI_CHAT_MODEL", "gpt-test")
os.environ.setdefault("OPENAI_EMBED_MODEL", "embed-test")
os.environ.setdefault("FRONTEND_URL", "http://localhost:5173")

import pytest  # noqa: E402
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from api.v1.document import document_router  # noqa: E402
from api.v1.user import user_router  # noqa: E402
from database import Base, get_db  # noqa: E402
from models.AuthSession import AuthSession  # noqa: E402
from models.call_event import CallEvent  # noqa: E402
from models.stored_file import StoredFile  # noqa: E402
from models.user import User  # noqa: E402

_TABLES = [
    User.__table__,
    AuthSession.__table__,
    CallEvent.__table__,
    StoredFile.__table__,
]


@pytest.fixture
def client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine, tables=_TABLES)

    def override_get_db():
        db = factory()
        try:
            yield db
        finally:
            db.close()

    app = FastAPI()
    app.include_router(user_router)
    app.include_router(document_router)
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    Base.metadata.drop_all(bind=engine, tables=_TABLES)
    engine.dispose()
