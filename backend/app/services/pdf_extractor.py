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




def find_text_coordinates(
    file_path: str | Path,
    page_number: int,
    text: str
) -> list[dict]:
    """
    Find the bounding rectangles of a text passage
    inside a specific PDF page.
    """

    file_path = Path(file_path)

    if not file_path.exists():
        raise FileNotFoundError(f"PDF not found: {file_path}")

    if page_number < 1:
        raise ValueError("Page number must be greater than zero.")

    if not text or not text.strip():
        return []

    try:
        with pymupdf.open(file_path) as doc:

            if doc.needs_pass:
                raise ValueError("PDF is password-protected")

            if page_number > len(doc):
                raise ValueError("Page number exceeds PDF length.")

            page = doc[page_number - 1]

            matches = page.search_for(text.strip())

            return {
                "page_width": page.rect.width,
                "page_height": page.rect.height,
                "rectangles": [
                    {
                        "x0": rect.x0,
                        "y0": rect.y0,
                        "x1": rect.x1,
                        "y1": rect.y1
                    }
                    for rect in matches
                ]
            }

    except pymupdf.FileDataError as err:
        raise ValueError(f"Unable to read PDF: {err}") from err

    
    