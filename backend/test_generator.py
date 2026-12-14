
from app.services.embeddings import EmbeddingGenerator
from app.services.vector_store import VectorStore
from app.services.retriever import Retriever
from app.services.generator import GeminiGenerator


if __name__ == "__main__":

    # Initialize retrieval components
    embedding_generator = EmbeddingGenerator()

    vector_store = VectorStore(
        persist_directory="../storage/chroma"
    )

    retriever = Retriever(
        embedding_generator=embedding_generator,
        vector_store=vector_store
    )

    # Initialize Gemini
    generator = GeminiGenerator()

    # Ask a question
    question = "What are the main concepts explained in this document?"

    # Retrieve relevant chunks
    results = retriever.retrieve(
        question=question,
        top_k=5
    )

    # Build context
    context = retriever.build_context(results)

    print("\nQUESTION:")
    print(question)

    print("\nGENERATING ANSWER...")

    # Generate answer
    answer = generator.generate_answer(
        question=question,
        context=context
    )

    print("\nRESEARCHAI ANSWER:")
    print("=" * 70)
    print(answer)
    print("=" * 70)
