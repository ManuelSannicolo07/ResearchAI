from sentence_transformers import SentenceTransformer
import numpy as np
import app.config as config

class EmbeddingGenerator:
    """
    Generates semantic embeddings for text chunks
    """
    
    def __init__(self, model_name : str = config.EMBEDDING_MODEL):
        #load the embedding model
        self.model = SentenceTransformer(model_name)
        
        #maximum number of tokens accepted by the model
        self.model.max_seq_length = 256
        
    
    def generate_embedding(self, text: str) -> np.ndarray:
        """
        Generate an embedding for a single text

        Args:
            text (str): _description_

        Returns:
            np.ndarray: _description_
        """
        
        
        if not text or not text.strip():
            raise ValueError("text cannot be empty")
        
        embedding = self.model.encode(text, normalize_embeddings = True)
        
        return embedding
    
    def generate_embeddings(self, texts: list[str]) -> np.ndarray:
        """
        Generate embeddings for multiple texts

        Args:
            text (list[str]): _description_

        Returns:
            np.ndarray: _description_
        """
        
        if not texts:
            return np.empty((0, 384), dtype=np.float32)
        
        if any(not text or not text.strip() for text in texts):
            raise ValueError("All TExt must be non-empty")
        
        embeddings = self.model.encode(
            texts,
            batch_size = config.BATCH_SIZE,
            show_progress_bar = True,
            normalize_embeddings = True, # vector length = 1 => ||v|| = 1
            convert_to_numpy = True
        )
        
        return embeddings
