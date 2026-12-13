from pathlib import Path
import pymupdf



def extract_pdf(file_path: str | Path) -> list[dict]:
    """
    Extract text from a PDF, preserving the original page numbers.

    Args:
        file_path: Path to the PDF document.

    Returns:
        A list of dictionaries containing page numbers and extracted text.
    """
    
    file_path = Path(file_path)
    
    #check existence of fil
    if not file_path.exists():
        raise FileNotFoundError(f"PDF not found: {file_path}")
    
    
    extracted_pages = []
    #open PDF
    try:
        with pymupdf.open(file_path) as doc:
            
            if doc.needs_pass:
                raise ValueError("PDF is password-protected")

            for page_number, page in enumerate(doc, start = 1):
                text = page.get_text("text").strip()
                
                #ignore empty pages
                if not text:
                    continue
                
                extracted_pages.append({
                    "page_number": page_number,
                    "text": text
                })
                
    except pymupdf.FileDataError as err:
        raise ValueError(f"Unable to read the file PDF: {err}") from err
    
    
    if not extracted_pages:
        raise ValueError(
            "No extractable text found"
            "The PDF may contained scanned images or graphs instead of text"
        )
    
    return extracted_pages
    
    