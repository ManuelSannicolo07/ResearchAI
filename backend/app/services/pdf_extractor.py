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




def _search_passage(page, text: str) -> list:
    """
    Search a passage in a page. Chunks contain line breaks and may start or
    end mid-word, so an exact search of the whole chunk usually fails:
    first try the whole (whitespace-normalized) text, then fall back to
    short word windows.
    """
    normalized = " ".join(text.split())

    rects = page.search_for(normalized)
    if rects:
        return rects

    words = normalized.split()
    window = 4
    rects = []
    seen = set()

    for i in range(0, len(words), window):
        fragment = " ".join(words[i:i + window])

        if len(fragment) < 8:
            continue

        for rect in page.search_for(fragment):
            key = (round(rect.x0), round(rect.y0), round(rect.x1), round(rect.y1))
            if key not in seen:
                seen.add(key)
                rects.append(rect)

    return rects


def find_text_coordinates(
    file_path: str | Path,
    page_number: int,
    text: str
) -> dict:
    """
    Find the bounding rectangles of a text passage
    inside a specific PDF page.
    """

    file_path = Path(file_path)

    if not file_path.exists():
        raise FileNotFoundError(f"PDF not found: {file_path}")

    if page_number < 1:
        raise ValueError("Page number must be greater than zero.")

    try:
        with pymupdf.open(file_path) as doc:

            if doc.needs_pass:
                raise ValueError("PDF is password-protected")

            if page_number > len(doc):
                raise ValueError("Page number exceeds PDF length.")

            page = doc[page_number - 1]

            matches = (
                _search_passage(page, text)
                if text and text.strip()
                else []
            )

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