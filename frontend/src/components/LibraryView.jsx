import { useRef, useState } from 'react'
import {
  FileText,
  Search,
  Upload,
  Eye,
  Info,
  MessageSquare,
  Trash2,
  LoaderCircle,
  FileSearch,
} from 'lucide-react'

import { formatDate } from '../services/format'

function LibraryView({
  documents,
  loading,
  error,
  onRetry,
  onUpload,
  uploadLoading,
  onOpenPdf,
  onViewDetails,
  onAsk,
  onDelete,
  deletingDocumentId,
}) {
  const fileInputRef = useRef(null)
  const [query, setQuery] = useState('')

  const filtered = documents.filter((doc) =>
    doc.name.toLowerCase().includes(query.trim().toLowerCase())
  )

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF file.')
      return
    }

    await onUpload?.(file)
  }

  return (
    <section className="library-view">
      <div className="library-view-header">
        <div>
          <div className="eyebrow">
            <FileSearch size={13} />
            KNOWLEDGE BASE
          </div>

          <h1>Explore sources</h1>
          <p>Browse, open and manage every document in your library.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          disabled={uploadLoading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={15} />
          {uploadLoading ? 'Uploading...' : 'Upload PDF'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={handleFileChange}
        />
      </div>

      <div className="library-view-toolbar">
        <div className="library-view-search">
          <Search size={14} />
          <input
            type="text"
            placeholder="Search your documents"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <span className="library-view-count">
          {filtered.length} of {documents.length} documents
        </span>
      </div>

      {loading ? (
        <p className="library-view-empty">Loading documents...</p>
      ) : error ? (
        <div className="library-view-empty sidebar-error">
          Unable to load documents: {error}
          <button type="button" className="card-action" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : documents.length === 0 ? (
        <p className="library-view-empty">
          No documents yet. Upload your first PDF to get started.
        </p>
      ) : filtered.length === 0 ? (
        <p className="library-view-empty">No matching documents found.</p>
      ) : (
        <div className="document-grid">
          {filtered.map((doc) => {
            const deleting = deletingDocumentId === doc.id

            return (
              <article className="document-card" key={doc.id}>
                <div className="document-card-top">
                  <div className="pdf-icon">
                    <FileText size={18} />
                  </div>

                  <div className="document-card-title">
                    <strong>{doc.name}</strong>
                    <span>
                      {formatDate(doc.uploadedAt, {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <div className="document-card-stats">
                  <span>
                    <strong>{doc.pages}</strong> pages
                  </span>
                  <span>
                    <strong>{doc.chunks}</strong> chunks
                  </span>
                </div>

                <div className="document-card-actions">
                  <button
                    type="button"
                    className="card-action"
                    onClick={() => onOpenPdf(doc.id, 1)}
                  >
                    <Eye size={13} /> Open
                  </button>

                  <button
                    type="button"
                    className="card-action"
                    onClick={() => onAsk(doc.id)}
                  >
                    <MessageSquare size={13} /> Ask
                  </button>

                  <button
                    type="button"
                    className="card-action"
                    onClick={() => onViewDetails(doc)}
                  >
                    <Info size={13} /> Details
                  </button>

                  <button
                    type="button"
                    className="card-action danger"
                    disabled={deletingDocumentId !== null}
                    onClick={() => onDelete(doc.id)}
                    title="Delete document"
                  >
                    {deleting ? (
                      <LoaderCircle size={13} className="document-loading-icon" />
                    ) : (
                      <Trash2 size={13} />
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default LibraryView