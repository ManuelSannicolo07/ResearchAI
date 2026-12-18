from pathlib import Path
import chromadb
import app.config as config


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
    document_name: str | None = None,
    document_id: str | None = None
) -> list[dict]:

        if n_results <= 0:
            raise ValueError("n_results must be positive.")

        total_count = self.collection.count()

        if total_count == 0:
            return []

        # Build document filter
        where = None

        if document_id:
            where = {"document_id": document_id}
        elif document_name:
            where = {"document_name": document_name}

        # Limit results to the number of chunks that match the filter
        if where:
            matching = len(
                self.collection.get(where=where, include=[])["ids"]
            )

            if matching == 0:
                return []

            n_results = min(n_results, matching)
        else:
            n_results = min(n_results, total_count)

        results = self.collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=n_results,
            where=where
        )

        retrieved_chunks = []

        for i in range(len(results["ids"][0])):
            retrieved_chunks.append({
                "chunk_id": results["ids"][0][i],
                "text": results["documents"][0][i],
                "metadata": results["metadatas"][0][i],
                "distance": results["distances"][0][i]
            })

        return retrieved_chunks
    
    def delete_document(self, document_id: str) -> None:
        self.collection.delete(
            where={"document_id": document_id}
        )
    
    def count(self) -> int:
        """
        Return the total number of stored chunks
        """

        return self.collection.count()
    
    
    def list_documents(self) -> list[dict]:

        results = self.collection.get(
            include=["metadatas"]
        )

        documents = {}

        for metadata in results["metadatas"]:

            if not metadata or "document_id" not in metadata:
                continue

            document_id = metadata["document_id"]

            if document_id not in documents:
                documents[document_id] = {
                    "document_id": document_id,
                    "document_name": metadata.get("document_name", "Unknown"),
                    "pages": set(),
                    "chunks_count": 0,
                    "uploaded_at": metadata.get("uploaded_at")
                }

            documents[document_id]["pages"].add(
                metadata.get("page_number", 0)
            )

            documents[document_id]["chunks_count"] += 1

        output = []

        for document in documents.values():

            output.append({
                "document_id": document["document_id"],
                "document_name": document["document_name"],
                "pages_count": len(document["pages"]),
                "chunks_count": document["chunks_count"],
                "uploaded_at": document["uploaded_at"]
            })

        return output