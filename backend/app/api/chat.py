from fastapi import APIRouter, HTTPException
from app.services.assistant_instance import assistant
from app.schemas.chat import ChatRequest, ChatResponse
import app.config as config
import logging

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix = "/chat",
    tags = ["Chat"]
)




@router.post("/ask", response_model=ChatResponse)
def ask_question(request: ChatRequest):
    try:
        result = assistant.ask(
            question=request.question,
            top_k=request.top_k,
            document_name=request.document_name,
            document_id=request.document_id
        )
        
        return result
    
    except ValueError as err:
        raise HTTPException(
            status_code= 400,
            detail=str(err)
        )
    
    except Exception as err:
        
        logger.exception("Error while processing chat request")
        
        raise HTTPException(
            status_code= 500,
            detail= "Internal error occurred"
        )
    
    