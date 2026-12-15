from pydantic import BaseModel
from pydantic import BaseModel, Field


class DocumentUploadResponse(BaseModel):
    document_id: str
    document_name: str
    pages_processed: int
    chunks_created: int
    status: str
    

class DocumentListResponse(BaseModel):
    document_id: str
    document_name: str
    pages_count: int
    chunks_count: int
    uploaded_at: str | None = None
    file_size_bytes: int | None = None

class SourceHighlightRequest(BaseModel):
    page_number: int = Field(ge=1)
    text: str = Field(min_length=1)
