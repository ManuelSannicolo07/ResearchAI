from fastapi import FastAPI

from app.api import chat
from app.api import documents

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ResearchAI API",
    description="AI-powered research assistant using RAG.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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