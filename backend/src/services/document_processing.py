import os
from io import BytesIO
import uuid
from fastapi import HTTPException, status
from openai import OpenAI
from pypdf import PdfReader
from sqlalchemy import delete, select, func
from sqlalchemy.orm import Session


from models.document_chunk import DocumentChunk
from models.stored_file import StoredFile

LLM_MODEL = os.getenv("OPENAI_CHAT_MODEL")
EMBED_MODEL = os.getenv("OPENAI_EMBED_MODEL")
EMBED_DIMENSIONS = 1536
CHUNK_SIZE, OVERLAP, TOP_K = 800, 150, 4
EMPTY_LIBRARY_ANSWER = "Upload and index some documents first"

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

PROMPTS = {
    "coach": (
        "Answer the question using ONLY the context below. "
        "If the context does not contain the answer, say "
        "\"I don't know based on the provided documents.\"\n\n"
        "Context:\n{context}"
    ),
    "bullets": (
        "Write resume bullets from ONLY the context below. "
        "Each bullet is one or two lines, starts with a past-tense verb, "
        "and names the concrete work the text supports. "
        "After each bullet, add a source citation in the form "
        "[1] path:line-range, using a file path or notebook cell range that appears in the context. "
        "Write 2 to 4 bullets. "
        "If the context is too thin to support a bullet, say what evidence is missing.\n\n"
        "Context:\n{context}"
    ),
    "star": (
        "Write one interview story from ONLY the context below, "
        "using these labels on their own lines: Situation, Task, Action, Result. "
        "Situation is the setting. Task is what the person was responsible for. "
        "Action is the specific work they did. Result is the outcome the text supports. "
        "Keep each field to one or two sentences. "
        "If a field is not supported by the context, write "
        "\"Not in the documents yet.\" for that field.\n\n"
        "Context:\n{context}"
    ),
}


def load_text(data: bytes) -> str:
    if data[:5] == b"%PDF-":
        pages = PdfReader(BytesIO(data)).pages
        return "\n".join(page.extract_text() or "" for page in pages)
    return data.decode(errors="ignore")


def chunk(text: str, size: int = CHUNK_SIZE, overlap: int = OVERLAP) -> list[str]:
    chunks, start = [], 0
    while start < len(text):
        chunks.append(text[start : start + size].strip())
        start += size - overlap
    return [c for c in chunks if c]


def embed(texts: list[str]) -> list[list[float]]:
    response = client.embeddings.create(
        model=EMBED_MODEL,
        input=texts,
        dimensions=EMBED_DIMENSIONS,
    )

    ordered_embeddings = sorted(response.data, key=lambda x: x.index)
    return [embedding.embedding for embedding in ordered_embeddings]


def index_stored_file(db: Session, file_record: StoredFile) -> str:
    text = file_record.extracted_text or ""
    chunks = chunk(text)
    if not chunks:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No text could be read from the file",
        )

    db.flush()
    db.execute(
        delete(DocumentChunk).where(DocumentChunk.stored_file_id == file_record.id)
    )
    for start in range(0, len(chunks), 32):
        batch = chunks[start : start + 32]
        embeddings = embed(batch)
        db.add_all(
            DocumentChunk(
                stored_file_id=file_record.id,
                chunk_index=start + offset,
                content=content,
                embedding=embedding,
            )
            for offset, (content, embedding) in enumerate(zip(batch, embeddings))
        )
    db.flush()
    return f"Indexed {len(chunks)} chunks from 1 file."


def retrieve(db: Session, question: str, user_id: uuid.UUID, k: int = TOP_K) -> list[DocumentChunk]:

    query_embedding = embed([question])[0]

    statement = (
        select(DocumentChunk)
        .join(StoredFile, DocumentChunk.stored_file_id == StoredFile.id)
        .where(StoredFile.user_id == user_id)
        .order_by(DocumentChunk.embedding.cosine_distance(query_embedding))
        .limit(k)
    )

    return list(db.scalars(statement))

def user_has_chunks(db: Session, user_id: uuid.UUID) -> bool:
    count = db.scalar(
        select(func.count())
        .select_from(DocumentChunk)
        .join(StoredFile, DocumentChunk.stored_file_id == StoredFile.id)
        .where(StoredFile.user_id == user_id)
    )
    return bool(count)


def answer(db: Session, message: str, history: list, user_id: uuid.UUID, task: str = "coach"):
    if not user_has_chunks(db, user_id):
        yield EMPTY_LIBRARY_ANSWER
        return
    
    hits = retrieve(db, message, user_id)

    context = "\n\n---\n\n".join(hit.content for hit in hits)
    messages = [
        {"role": "system", "content": PROMPTS[task].format(context=context)},
        {"role": "user", "content": message},
    ]

    text = ""

    for part in client.chat.completions.create(model=LLM_MODEL, messages=messages ,stream=True):
        text += part.choices[0].delta.content or ""
        yield text
    
    sources = "\n".join(
    f"- File {hit.stored_file_id} (chunk {hit.chunk_index}): "
    f"{hit.content[:120].replace(chr(10), ' ')}..."
    for hit in hits
    )
    yield f"{text}\n\n---\n**Sources**\n{sources}"
