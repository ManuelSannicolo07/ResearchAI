from fastapi import APIRouter, HTTPException
from app.services.assistant_instance import assistant
from app.schemas.chat import ChatRequest, ChatResponse
import app.config as config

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
            document_name=request.document_name
        )
        
        return result
    
    except ValueError as err:
        raise HTTPException(
            status_code= 400,
            detail=str(err)
        )
    
    except Exception as err:
        raise HTTPException(
            status_code= 500,
            detail= "Internal error occurred"
        )
    
    