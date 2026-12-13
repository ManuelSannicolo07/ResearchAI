from app.services.pdf_extractor import extract_pdf


if __name__ == "__main__":

    pages = extract_pdf("./documents/sample.pdf")

    print(f"Extracted {len(pages)} pages.\n")

    for page in pages:

        print(f"PAGE {page['page_number']}")
        print("-" * 50)

        print(page["text"][:500])
        print("\n")