from app.services.embeddings import EmbeddingGenerator
from app.services.vector_store import VectorStore
from app.services.retriever import Retriever
from app.services.generator import GeminiGenerator
from app.services.pdf_extractor import extract_pdf
from app.services.chunker import chunk_pages
from pathlib import Path
from datetime import datetime, timezone
import app.config as config

class ResearchAssistant:
    def __init__(self):

        # Initialize embeddings
        self.embedding_generator = EmbeddingGenerator()

        # Initialize vector database
        self.vector_store = VectorStore()

        # Initialize retriever
        self.retriever = Retriever(
            embedding_generator=self.embedding_generator,
            vector_store=self.vector_store
        )

        # Initialize LLM
        self.generator = GeminiGenerator()


    def ask(self, question: str, top_k: int = config.TOP_K, document_name: str | None = None, document_id: str | None = None) -> dict:
        if not question or not question.strip():
            raise ValueError("Question cannot be empty.")
        
        # Retrieve relevant chunks
        retrieved_chunks = self.retriever.retrieve(
            question= question,
            top_k= top_k,
            document_name= document_name,
            document_id=document_id
        )
        
        #build context
        context = self.retriever.build_context(retrieved_chunks= retrieved_chunks)
        
        
        #generate answer
        answer = self.generator.generate_answer(
            question= question,
            context= context
        )
        
        #extract source information
        sources = []
        
        
        for i, chunk in enumerate(retrieved_chunks, start=1):
            source = {
                "source_id": str(i),
                "document_id": (
                    chunk["metadata"].get("document_id")
                    or chunk["chunk_id"].split("_page_")[0]
                ),
                "document_name": chunk["metadata"]["document_name"],
                "page_number": chunk["metadata"]["page_number"],
                "chunk_id": chunk["chunk_id"],
                "distance": chunk["distance"],
                "text": chunk["text"],
            }
            sources.append(source)

        return {
            "question": question,
            "answer": answer,
            "sources": sources,
            "retrieved_chunks": len(retrieved_chunks)
        }
        
    
    def index_document(self, file_path: str | Path, document_name: str, document_id: str) -> dict:
        
        pages = extract_pdf(file_path)
        uploaded_at = datetime.now(timezone.utc).isoformat()
        
        chunks = chunk_pages(
            pages = pages,
            document_name= document_name,
            document_id=document_id,
            chunk_size= config.CHUNK_SIZE,
            chunk_overlap= config.CHUNK_OVERLAP
        )
        
        for chunk in chunks:
            chunk["metadata"]["uploaded_at"] = uploaded_at
        
        
        if not chunks:
            raise ValueError("No text chunks were generated")
        
        texts = [chunk["text"] for chunk in chunks]
        
        embeddings = self.embedding_generator.generate_embeddings(texts)

        # store chunks and embeddings
        self.vector_store.add_chunks(
            chunks=chunks,
            embeddings=embeddings
        )

        return {
            "document_id": document_id,
            "document_name": document_name,
            "pages_processed": len(pages),
            "chunks_created": len(chunks)
        }
