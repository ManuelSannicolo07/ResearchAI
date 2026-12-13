from pathlib import Path
import chromadb
from .. import config


class VectorStore:
    """
    Handles vector storage and semantic retrieval using ChromaDB
    """
    
    def __init__(
        self,
        persist_directory: str = config.PATH_VECTOR_STORE,
        collection_name: str = "research_documents"
    ):
        self.persist_directory = Path(persist_directory).resolve()
        
        self.persist_directory.mkdir(
            parents = True,
            exist_ok= True
        )
        
        #initialize persistent ChromaDB client
        self.client = chromadb.PersistentClient(
            path = str(self.persist_directory)
        )
        
        # Create or retrieve collection
        self.collection = self.client.get_or_create_collection(
            name = collection_name,
            metadata = {"hnsw:space": "cosine"}
        )
    
    def add_chunks(
        self,
        chunks: list[dict],
        embeddings
    ) -> None:
        """
        Store text chunks, embeddings and metadata
        
        Args:
            chunks (list[dict]): _description_
            embeddings (_type_): _description_
        """
        
        if len(chunks) != len(embeddings):
            raise ValueError(
                "Number of chunks must match number of embeddings."
            )

        if not chunks:
            return
        
        ids = [chunk["chunk_id"] for chunk in chunks]
        
        if len(ids) != len(set(ids)):
            raise ValueError("Chunk IDs must be unique")
        
        documents = [
            chunk["text"]
            for chunk in chunks
        ]

        metadatas = [
            chunk["metadata"]
            for chunk in chunks
        ]

        # convert numpy arrays into python lists
        embeddings = embeddings.tolist()
        
        #insert or update records
        self.collection.upsert(
            ids = ids,
            embeddings = embeddings,
            documents = documents,
            metadatas = metadatas
            
        )
        
    
    def search(
        self,
        query_embedding,
        n_results: int = 5,
        document_name: str | None = None
    ) -> list[dict]:
        
        """
        Retrieve the most semantically relevant chunks
        """
        
        
        if n_results <= 0:
            raise ValueError("n_results must be positive.")
        
        if self.collection.count() == 0:
            return []

        # Limit the requested results to available records
        n_results = min(
            n_results,
            self.collection.count()
        )


        #optional document filtering
        where = None
        
        if document_name:
            where = {"document_name": document_name}
        
        results = self.collection.query(
            query_embeddings=[
                query_embedding.tolist()
            ],
            n_results = n_results,
            where = where
        )
        
        
        #convert ChromaDB output into a simpler structure
        retrieved_chunks = []
        
        for i in range(len(results["ids"][0])):
            retrieved_chunks.append({
                "chunk_id": results["ids"][0][i],
                "text": results["documents"][0][i],
                "metadata": results["metadatas"][0][i],
                "distance": results["distances"][0][i]
            })
        
        return retrieved_chunks
    
    def delete_document(self, document_name: str) -> None:
        """
        Delete all chunks belonging to a document
        """
        
        self.collection.delete(
            where = {
                "document_name": document_name
            }
        )
    
    def count(self) -> int:
        """
        Return the total number of stored chunks
        """

        return self.collection.count()