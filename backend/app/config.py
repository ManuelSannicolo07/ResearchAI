from pathlib import Path

# Project root: project/backend/app/config.py -> project/
PROJECT_ROOT = Path(__file__).resolve().parents[2]
STORAGE_DIR = PROJECT_ROOT / "storage"
UPLOAD_DIR = STORAGE_DIR / "uploads"

# chunker
CHUNK_SIZE = 200
CHUNK_OVERLAP = 40

# embedding
ENCODING_MODEL = "cl100k_base"
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
BATCH_SIZE = 32

# vector store
PATH_VECTOR_STORE = str(STORAGE_DIR / "chroma")


MAX_UPLOAD_SIZE_MB = 50

#retriever
TOP_K = 5


#generator
BASE_AI_MODEL = "gemini-3.1-flash-lite"


# MUST CONTAIN {context} and {question} !!!
PROMPT = """
You are ResearchAI, an AI research assistant.

Your task is to answer the user's question using ONLY
the information contained in the provided context.

STRICT RULES:

1. Do not use external knowledge.
2. Do not invent facts or information.
3. If the context does not contain enough information,
   explicitly say that you cannot answer reliably.
4. Provide clear, well-structured and useful explanations.
5. Whenever you use information from a source, cite it
   using its identifier, for example [SOURCE 1].
6. Do not invent source identifiers.
7. Answer in the same language as the user's question.

CONTEXT:

{context}

USER QUESTION:

{question}

ANSWER:
"""



#schemas/chat

DEFAULT_K = TOP_K
GE = 1
LE = 20