
from app.services.embeddings import EmbeddingGenerator

import numpy as np


if __name__ == "__main__":

    # Initialize the embedding generator
    generator = EmbeddingGenerator()

    # Test sentences
    texts = [
        "The car is very fast.",
        "The vehicle has a high speed.",
        "I enjoy eating pizza."
    ]

    # Generate embeddings
    embeddings = generator.generate_embeddings(texts)

    print("\nEmbedding results:")
    print("------------------")

    print("Number of embeddings:", len(embeddings))
    print("Embedding shape:", embeddings.shape)

    # Calculate cosine similarity
    similarity_1 = np.dot(embeddings[0], embeddings[1])
    similarity_2 = np.dot(embeddings[0], embeddings[2])

    print("\nSimilarity results:")
    print("------------------")

    print("Car vs Vehicle:", similarity_1)
    print("Car vs Pizza:", similarity_2)
