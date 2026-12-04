
from services.document_processing import index_stored_file, answer as generate_answer

from sqlalchemy import select
from database import get_db
from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from models.stored_file import StoredFile
from models.user import User
from sqlalchemy.orm import Session


from schemas.document import ChatRequest, DocumentCreate, DocumentRead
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

@document_router.post("/chat", status_code=status.HTTP_200_OK)
def chat_model(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    parts = list(generate_answer(
        db,
        request.message,
        history=[],
        user_id=current_user.id,
        task=request.task,
    ))
    return {"answer": parts[-1] if parts else ""}