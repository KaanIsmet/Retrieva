
from services.document_processing import index_stored_file, answer as generate_answer

from sqlalchemy import select
from database import get_db
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from models.stored_file import StoredFile
from sqlalchemy.orm import Session


from schemas.document import ChatRequest, DocumentCreate, DocumentRead
from services.save_document import save_document
document_router = APIRouter(prefix="/document", tags=["document"])

@document_router.get("/", response_model=list[DocumentRead], status_code=status.HTTP_200_OK)
def get_documents(db: Session = Depends(get_db)) -> list[DocumentRead]:
    documents = list(db.scalars(select(StoredFile).order_by(StoredFile.id)).all())
    if documents is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unable to find documents within database"
        )
    
    if len(documents) == 0:
        return {"message": "list of documents is empty"}
    
    return documents

@document_router.post("/", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def post_document(
    file: UploadFile = File(...),
    title: str | None = Form(None),
    description: str | None = Form(None),
    db: Session = Depends(get_db),
) -> DocumentRead:

    document = DocumentCreate(file=file, title=title, description=description)
    record = save_document(
        document.file,
        document.title,
        document.description,
        db,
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
def chat_model(request: ChatRequest, db: Session = Depends(get_db)):
    
    parts = list(generate_answer(db, request.message, history=[]))
    return {"answer": parts[-1] if parts else ""}