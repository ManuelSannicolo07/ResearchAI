const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// Generic HTTP request helper
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options)

  if (!response.ok) {
    let message = `Request failed (${response.status})`

    try {
      const errorData = await response.json()
      message = errorData.detail || message
    } catch {
      // Keep the default error message
    }

    throw new Error(message)
  }

  return response.json()
}

// Retrieve all indexed documents
export function getDocuments() {
  return request('/documents/')
}

// Upload a PDF document
export function uploadDocument(file) {
  const formData = new FormData()
  formData.append('file', file)

  return request('/documents/upload', {
    method: 'POST',
    body: formData
  })
}

// Delete a document
export function deleteDocument(documentId) {
  return request(`/documents/${documentId}`, {
    method: 'DELETE'
  })
}

// Ask a question to the RAG assistant
export function askQuestion({
  question,
  documentId = null,
  documentName = null,
  topK = 5
}) {
  return request('/chat/ask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      question,
      document_id: documentId,
      document_name: documentName,
      top_k: topK
    })
  })
}


export function getDocumentFileUrl(documentId, pageNumber = 1) {
  return `${API_BASE_URL}/documents/${documentId}/file#page=${pageNumber}`
}

// Retrieve details of a specific document
export function getDocumentDetails(documentId) {
  return request(`/documents/${documentId}`)
}


 // Retrieve the coordinates of a source passage inside a PDF
export function getSourceHighlight({
  documentId,
  pageNumber,
  text
}) {
  return request(`/documents/${documentId}/highlight`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      page_number: pageNumber,
      text
    })
  })
}


// Check that the backend is reachable
export function getHealth() {
  return request('/health')
}