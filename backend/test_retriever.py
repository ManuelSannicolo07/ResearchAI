
from app.services.embeddings import EmbeddingGenerator
from app.services.vector_store import VectorStore
from app.services.retriever import Retriever


if __name__ == "__main__":

    # Inizializziamo i componenti
    embedding_generator = EmbeddingGenerator()

    vector_store = VectorStore(
        persist_directory="../storage/chroma"
    )

    retriever = Retriever(
        embedding_generator=embedding_generator,
        vector_store=vector_store
    )

    # Domanda di prova
    question = "What are the main concepts explained in this document?"

    # Recuperiamo i chunk
    results = retriever.retrieve(
        question=question,
        top_k=5
    )

    # Costruiamo il contesto
    context = retriever.build_context(results)

    print("\nQUESTION:")
    print(question)

    print("\nRETRIEVED CHUNKS:")
    print(len(results))

    print("\nCONTEXT:")
    print("=" * 70)
    print(context)
    print("=" * 70)
