from pydantic import BaseModel, Field
import app.config as config



class ChatRequest(BaseModel):
    question: str = Field(
        min_length=1,
        description="Question asked by the user"
    )

    document_id: str | None = None
    document_name: str | None = None

    top_k: int = Field(
        default=config.DEFAULT_K,
        ge=config.GE,
        le=config.LE
    )
    
    
class SourceResponse(BaseModel):
    source_id: str
    document_name: str
    page_number: int
    chunk_id: str
    distance: float
    
class ChatResponse(BaseModel):
    question: str
    answer: str
    sources: list[SourceResponse]
    retrieved_chunks: int


class SourceResponse(BaseModel):
    source_id: str
    document_id: str
    document_name: str
    page_number: int
    chunk_id: str
    distance: float
  
    
    
    
