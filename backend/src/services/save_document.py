import uuid

from fastapi import HTTPException, UploadFile, status
from models.stored_file import StoredFile
from services.default_user import get_default_user_id
from services.document_processing import load_text
from sqlalchemy.orm import Session

MAX_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_TYPES = {"application/pdf", "text/plain"}


def save_document(
    file: UploadFile,
    title: str | None,
    description: str | None,
    db: Session,
) -> StoredFile:
    content_type = file.content_type
    if content_type is None or content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF and plain-text files are supported",
        )

    data = bytearray()
    while piece := file.file.read(8192):
        if len(data) + len(piece) > MAX_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                detail="Uploaded file is too large",
            )
        data.extend(piece)

    if not data:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Uploaded file is empty",
        )

    try:
        text = load_text(bytes(data))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Could not read the uploaded file",
        ) from exc

    if not text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No text could be read from the file",
        )

    record = StoredFile(
        user_id=get_default_user_id(db),
        original_name=file.filename or "uploaded-file",
        stored_name=uuid.uuid4().hex,
        extracted_text=text,
        title=title,
        content_type=content_type,
        size=len(data),
        description=description,
    )
    db.add(record)
    return record
