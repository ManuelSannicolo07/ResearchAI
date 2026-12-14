import app.config as config
 
import tiktoken

def chunk_text(text: str, chunk_size: int = config.CHUNK_SIZE, chunk_overlap: int = config.CHUNK_OVERLAP) -> list[str]:
    
    """
    Split text into token-based chunks with overlapping context.

    Args:
        text: Input text.
        chunk_size: Maximum number of tokens per chunk.
        chunk_overlap: Number of overlapping tokens.

    Returns:
        A list of text chunks.
    """
    
    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than zero.")

    if chunk_overlap < 0:
        raise ValueError("chunk_overlap cannot be negative.")

    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be smaller than chunk_size.")
    
    if not text or not text.strip():
        return []
    
    #initialize tokenizer
    tokenizer = tiktoken.get_encoding(config.ENCODING_MODEL)
    
    
    #convert text into tokens
    tokens = tokenizer.encode(text)
    
    chunks = []
    
    #calculate step between chunks
    step = chunk_size - chunk_overlap
    
    for start in range(0, len(tokens), step):
        end = start + chunk_size
        
        chunk_tokens = tokens[start:end]
        
        #convert tokens back to original (readable) text
        chunk = tokenizer.decode(chunk_tokens)
        
        if chunk.strip():
            chunks.append(chunk)
        
        
        if end >= len(tokens):
            break
        
    
    return chunks


def chunk_pages(pages: list[dict], document_name: str, document_id: str, chunk_size: int = config.CHUNK_SIZE, chunk_overlap: int = config.CHUNK_OVERLAP) -> list[dict]:
    """
    Chunk extracted PDF pages while preserving source metadata
    
    Args:
        pages (list[dict]): _description_
        document_name (str): _description_
        chunk_size (int, optional): _description_. Defaults to config.CHUNK_SIZE.
        chunk_overlap (int, optional): _description_. Defaults to config.CHUNK_OVERLAP.

    Returns:
        list[dict]: _description_
    """
    
    
    all_chunks = []
    
    for page in pages:
        page_number = page["page_number"]
        text = page["text"]
        
        page_chunks = chunk_text(
            text,
            chunk_size= chunk_size,
            chunk_overlap = chunk_overlap
        )
        
        for chunk in page_chunks:
            
            chunk_id = (
                f"{document_id}_page_{page_number}_"
                f"chunk_{len(all_chunks)}"
            )
            
            all_chunks.append({
                "chunk_id": chunk_id,
                "text": chunk,
                "metadata": {
                    "document_id": document_id,
                    "document_name": document_name,
                    "page_number": page_number
                }
            })
        
    return all_chunks
            
