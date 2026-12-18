from pathlib import Path
from uuid import uuid4

import logging

from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.concurrency import run_in_threadpool

import app.config as config
from app.services.assistant_instance import assistant
from app.schemas.documents import (
    DocumentUploadResponse,
    DocumentListResponse,
)
from app.schemas.documents import SourceHighlightRequest
from app.services.pdf_extractor import find_text_coordinates

from uuid import UUID
from fastapi.responses import FileResponse




logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


def get_upload_directory() -> Path:
    upload_directory = config.UPLOAD_DIR
    upload_directory.mkdir(parents=True, exist_ok=True)
    return upload_directory


@router.post(
    "/upload",
    response_model=DocumentUploadResponse
)
async def upload_document(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is missing."
        )

    document_name = Path(
        file.filename.replace("\\", "/")
    ).name

    if Path(document_name).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported."
        )

    max_size = config.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    content = await file.read(max_size + 1)

    if len(content) > max_size:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds the {config.MAX_UPLOAD_SIZE_MB} MB limit."
        )

    # Generate a unique document ID
    document_id = str(uuid4())

    upload_directory = get_upload_directory()

    # Use the document ID as the physical filename
    file_path = upload_directory / f"{document_id}.pdf"

    file_path.write_bytes(content)

    try:
        # Indexing is CPU-heavy and blocking: run it outside the event loop
        result = await run_in_threadpool(
            assistant.index_document,
            file_path=file_path,
            document_name=document_name,
            document_id=document_id
        )

        return {
            **result,
            "status": "indexed"
        }

    except ValueError as error:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except Exception as error:
        logger.exception("Document indexing failed")
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Document processing failed."
        ) from error

    finally:
        await file.close()


@router.get(
    "/",
    response_model=list[DocumentListResponse]
)
def get_documents():
    return assistant.vector_store.list_documents()



@router.get(
    "/{document_id}",
    response_model=DocumentListResponse
)
def get_document(document_id: str):

    documents = assistant.vector_store.list_documents()

    document = next(
        (
            item for item in documents
            if item["document_id"] == document_id
        ),
        None
    )

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    file_path = get_upload_directory() / f"{document_id}.pdf"

    file_size_bytes = (
        file_path.stat().st_size
        if file_path.exists()
        else None
    )

    return {
        **document,
        "file_size_bytes": file_size_bytes
    }



@router.get("/{document_id}/file")
def get_document_file(document_id: str):
    try:
        UUID(document_id)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID."
        )

    file_path = get_upload_directory() / f"{document_id}.pdf"

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="PDF file not found."
        )

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=file_path.name,
        content_disposition_type="inline"
    )
    

@router.post("/{document_id}/highlight")
def get_source_highlight(
    document_id: str,
    request: SourceHighlightRequest
):
    try:
        UUID(document_id)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID."
        )

    file_path = get_upload_directory() / f"{document_id}.pdf"

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="PDF file not found."
        )

    try:
        rectangles = find_text_coordinates(
            file_path=file_path,
            page_number=request.page_number,
            text=request.text
        )

        return {
            "document_id": document_id,
            "page_number": request.page_number,
            **rectangles
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Unable to locate source text."
        ) from error



@router.delete("/{document_id}")
def delete_document(document_id: str):

    documents = assistant.vector_store.list_documents()

    document_exists = any(
        item["document_id"] == document_id
        for item in documents
    )

    if not document_exists:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    # Delete vector chunks from ChromaDB
    assistant.vector_store.delete_document(document_id)

    # Delete the corresponding physical PDF
    upload_directory = get_upload_directory()
    file_path = upload_directory / f"{document_id}.pdf"

    if file_path.exists():
        file_path.unlink()

    return {
        "message": "Document deleted successfully.",
        "document_id": document_id
    }