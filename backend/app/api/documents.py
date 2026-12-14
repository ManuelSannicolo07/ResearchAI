from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, UploadFile, File, HTTPException

import app.config as config
from app.services.assistant_instance import assistant
from app.schemas.documents import DocumentUploadResponse, DocumentListResponse



router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


@router.post(
    "/upload",
    response_model=DocumentUploadResponse
)


async def upload_document(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(
            status_code= 400,
            detail= "Filename is missing"
        )
    
    document_id = str(uuid4())
    document_name = Path(file.filename.replace("\\", "/")).name
    
    if Path(document_name).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )
    
    max_size = config.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    content = await file.read(max_size + 1)
    
    if len(content) > max_size:
        raise HTTPException(
            status_code= 413,
            detail = f"File exceeds the {config.MAX_UPLOAD_SIZE_MB} MB limit"
        )
    
    project_root = Path(__file__).resolve().parents[3]
    upload_directory = project_root / "storage" / "uploads"
    upload_directory.mkdir(parents=True, exist_ok=True)
    
    # Use a unique disk filename to avoid overwriting uploaded files
    file_path = upload_directory / f"{uuid4().hex}.pdf"
    file_path.write_bytes(content)

    try:
        result = assistant.index_document(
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
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Document processing failed."
        ) from error
        
        


@router.get(
    "/",
    response_model=list[DocumentListResponse]
)
def get_documents():
    return assistant.vector_store.list_documents()


@router.delete("/{document_id}")
def delete_document(document_id: str):

    # Check whether the document exists
    documents = assistant.vector_store.list_documents()

    document_exists = any(
        document["document_id"] == document_id
        for document in documents
    )

    if not document_exists:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    # Delete vector chunks
    assistant.vector_store.delete_document(document_id)

    # Delete physical PDF
    project_root = Path(__file__).resolve().parents[3]

    file_path = (
        project_root
        / "storage"
        / "uploads"
        / f"{document_id}.pdf"
    )

    if file_path.exists():
        file_path.unlink()

    return {
        "message": "Document deleted successfully.",
        "document_id": document_id
    }
    
    
@router.get("/{document_id}", response_model=DocumentListResponse)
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

    return document