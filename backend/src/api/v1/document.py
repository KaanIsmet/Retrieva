
from services.document_processing import (
    EMPTY_LIBRARY_ANSWER,
    index_stored_file,
    user_has_chunks,
    answer as generate_answer,
)

from sqlalchemy import select
from database import get_db
from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from models.stored_file import StoredFile
from models.user import User
from sqlalchemy.orm import Session


from schemas.document import ChatRequest, ChatResponse, DocumentCreate, DocumentRead
from services.allowance import release_credit, reserve_call, sync_allowance
from services.auth import get_current_user
from services.save_document import save_document
document_router = APIRouter(prefix="/document", tags=["document"])

@document_router.get("/", response_model=list[DocumentRead], status_code=status.HTTP_200_OK)
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[StoredFile]:
    return list(
        db.scalars(
            select(StoredFile)
            .where(StoredFile.user_id == current_user.id)
            .order_by(StoredFile.id)
        ).all()
    )

@document_router.post("/", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def post_document(
    file: UploadFile = File(...),
    title: str | None = Form(None),
    description: str | None = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DocumentRead:

    document = DocumentCreate(file=file, title=title, description=description)
    record = save_document(
        document.file,
        document.title,
        document.description,
        db,
        current_user.id,
    )

    try:
        index_stored_file(db, record)
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(record)
    return DocumentRead.model_validate(record)

@document_router.post("/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
def chat_model(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    if not user_has_chunks(db, current_user.id):
        sync_allowance(current_user)
        db.commit()
        db.refresh(current_user)
        return ChatResponse(
            answer=EMPTY_LIBRARY_ANSWER,
            calls_remaining=current_user.calls_remaining,
            calls_reset_at=current_user.calls_reset_at,
        )

    user, event_id = reserve_call(db, current_user)
    user_id = user.id
    try:
        parts = list(generate_answer(
            db,
            request.message,
            history=[],
            user_id=user_id,
            task=request.task,
        ))
    except Exception:
        db.rollback()
        release_credit(db, user_id)
        raise

    answer = parts[-1] if parts else ""
    if answer == EMPTY_LIBRARY_ANSWER:
        user = release_credit(db, user_id, event_id)
    else:
        db.refresh(user)
    return ChatResponse(
        answer=answer,
        calls_remaining=user.calls_remaining,
        calls_reset_at=user.calls_reset_at,
    )