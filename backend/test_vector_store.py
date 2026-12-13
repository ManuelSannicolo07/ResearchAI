
from app.services.pdf_extractor import extract_pdf
from app.services.chunker import chunk_pages
from app.services.embeddings import EmbeddingGenerator
from app.services.vector_store import VectorStore


if __name__ == "__main__":

    # 1. Extract PDF text
    pages = extract_pdf("./documents/sample.pdf")

    # 2. Generate chunks
    chunks = chunk_pages(
        pages,
        document_name="sample.pdf",
        chunk_size=200,
        chunk_overlap=40
    )

    print(f"Generated {len(chunks)} chunks.")

    # 3. Generate embeddings
    embedding_generator = EmbeddingGenerator()

    texts = [
        chunk["text"]
        for chunk in chunks
    ]

    embeddings = embedding_generator.generate_embeddings(texts)

    print("Embeddings generated:", embeddings.shape)

    # 4. Initialize vector database
    vector_store = VectorStore(
        persist_directory="../storage/chroma"
    )

    # Remove previous test data
    vector_store.delete_document("sample.pdf")

    # 5. Store chunks and embeddings
    vector_store.add_chunks(
        chunks=chunks,
        embeddings=embeddings
    )

    print("Stored chunks:", vector_store.count())

    # 6. Ask a question
    question = "What are the main concepts explained in this document?"

    query_embedding = embedding_generator.generate_embedding(
        question
    )

    # 7. Retrieve relevant chunks
    results = vector_store.search(
        query_embedding=query_embedding,
        n_results=5
    )

    print("\nSEARCH RESULTS")
    print("=" * 60)

    for result in results:

        print("\nChunk ID:", result["chunk_id"])

        print("Source:", result["metadata"]["document_name"])

        print("Page:", result["metadata"]["page_number"])

        print("Distance:", round(result["distance"], 4))

        print("Text:", result["text"][:300])

        print("-" * 60)
