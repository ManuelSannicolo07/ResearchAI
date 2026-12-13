from app.services.pdf_extractor import extract_pdf
from app.services.chunker import chunk_pages


if __name__ == "__main__":

    # Extract the PDF
    pages = extract_pdf("./documents/sample.pdf")

    # Generate chunks
    chunks = chunk_pages(
        pages,
        document_name="sample.pdf"
    )

    print(f"Total chunks: {len(chunks)}\n")

    for chunk in chunks[:5]:

        print("=" * 60)

        print("ID:", chunk["chunk_id"])

        print("Metadata:", chunk["metadata"])

        print("Text:", chunk["text"][:300])

        print()