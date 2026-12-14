# chunker
CHUNK_SIZE = 200
CHUNK_OVERLAP = 40

# embedding
ENCODING_MODEL = "cl100k_base"
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
BATCH_SIZE = 32

# vector store
PATH_VECTOR_STORE = "../../storage/chroma"


#retriever
TOP_K = 5


#generator
BASE_AI_MODEL = "gemini-3.5-flash-lite"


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

