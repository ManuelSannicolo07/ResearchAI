from app.services.embeddings import EmbeddingGenerator
from app.services.vector_store import VectorStore
import app.config as config


class Retriever:
    def __init__(
        self,
        embedding_generator: EmbeddingGenerator,
        vector_store: VectorStore
    ):
        
        self.embedding_generator = embedding_generator
        self.vector_store = vector_store
    
    def retrieve(
        self,
        question: str,
        top_k : int = config.TOP_K,
        document_name: str | None = None,
        document_id: str | None = None
    ):
        
        if not question or not question.strip():
            raise ValueError("Question is empty: value error")
        
        if top_k <= 0:
            raise ValueError("top_k must be positive")
        
        # convert qusetion into embedding
        query_embedding = self.embedding_generator.generate_embedding(question)
        
        #find k similar chunks in the database
        results = self.vector_store.search(
            query_embedding= query_embedding,
            n_results= top_k,
            document_name= document_name,
            document_id= document_id
        )
        
        return results
    
    
    def build_context(self, retrieved_chunks: list[dict]) -> str:
        if not retrieved_chunks:
            return ""
        
        context_parts = []
        
        for i, chunk in enumerate(retrieved_chunks, start = 1):
            document_name = chunk["metadata"]["document_name"]
            page_number = chunk["metadata"]["page_number"]
            text = chunk["text"]
            
            context_part = (
                f"[SOURCE {i}]\n"
                f"Document: {document_name}\n"
                f"Page: {page_number}\n"
                f"Content:\n{text}"
            )
            
            context_parts.append(context_part)
        
        return "\n\n".join(context_parts)