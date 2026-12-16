from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import text

from api.v1.document import document_router
from api.v1.user import user_router
from database import Base, engine
from models.call_event import CallEvent as _CallEvent
from models.document_chunk import DocumentChunk as _DocumentChunk
from services.default_user import seed_default_user
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    with engine.begin() as connection:
        connection.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
    Base.metadata.create_all(bind=engine)
    with engine.begin() as connection:
        connection.execute(text(
            "ALTER TABLE stored_files ADD COLUMN IF NOT EXISTS extracted_text TEXT"
        ))
        connection.execute(text(
            "ALTER TABLE users ADD COLUMN IF NOT EXISTS calls_remaining INTEGER NOT NULL DEFAULT 30"
        ))
        connection.execute(text(
            "ALTER TABLE users ADD COLUMN IF NOT EXISTS calls_reset_at TIMESTAMPTZ"
        ))
        connection.execute(text(
            "UPDATE users "
            "SET calls_reset_at = (date_trunc('month', (now() AT TIME ZONE 'utc')) "
            "+ interval '1 month') AT TIME ZONE 'utc' "
            "WHERE calls_reset_at IS NULL"
        ))
    seed_default_user()
    yield

app = FastAPI(
    title="Retreival Augmented Agent",
    description="API for a retreival augmented agent",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(document_router)
app.include_router(user_router)

@app.get("/")
def root():
    return {"message": "application running successfully"}


@app.get("/health")
def health():
    return {"status": "OK"}