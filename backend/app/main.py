from fastapi import FastAPI

from app.api import chat
from app.api import documents

app = FastAPI(
    title="ResearchAI API",
    description="AI-powered research assistant using RAG.",
    version="1.0.0"
)


app.include_router(chat.router)
app.include_router(documents.router)

@app.get("/")
def root():
    return {
        "message": "ResearchAI API is running."
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }