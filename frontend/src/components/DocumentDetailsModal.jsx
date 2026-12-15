
import { useEffect } from 'react'
import {
  X,
  FileText,
  FileStack,
  Layers3,
  CalendarDays,
  HardDrive,
} from 'lucide-react'

import '../App.css'
import { getDocumentFileUrl } from '../services/api'

function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined) {
    return 'Unavailable'
  }

  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDate(date) {
  if (!date) return 'Unavailable'

  return new Date(date).toLocaleString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function DocumentDetailsModal({ document, onClose }) {
  

  useEffect(() => {
  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      onClose()
    }
  }

  const previousOverflow = window.document.body.style.overflow

  window.document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', handleKeyDown)

  return () => {
    window.document.body.style.overflow = previousOverflow
    window.removeEventListener('keydown', handleKeyDown)
  }
}, [onClose])

if (!document) return null

  if (document.loading) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="document-details-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-file-icon">
              <FileText size={20} />
            </div>

            <div>
              <h2>Document details</h2>
              <p>Retrieving document information...</p>
            </div>
          </div>

          <button
            className="icon-button"
            type="button"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <p className="sidebar-empty">Loading document details...</p>
      </div>
    </div>
  )
}

if (document.error) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="document-details-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Unable to load details</h2>

          <button
            className="icon-button"
            type="button"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <p>{document.error}</p>
      </div>
    </div>
  )
}

  const details = [
    {
      label: 'Pages',
      value: document.pages_count,
      icon: FileStack,
    },
    {
      label: 'Indexed chunks',
      value: document.chunks_count,
      icon: Layers3,
    },
    {
      label: 'File size',
      value: formatFileSize(document.file_size_bytes),
      icon: HardDrive,
    },
    {
      label: 'Uploaded',
      value: formatDate(document.uploaded_at),
      icon: CalendarDays,
    },
  ]

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
    >
      <div
        className="document-details-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-file-icon">
              <FileText size={20} />
            </div>

            <div>
              <h2>Document details</h2>
              <p>Information about your research document</p>
            </div>
          </div>

          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-document-name">
          <span>DOCUMENT NAME</span>
          <strong>{document.document_name}</strong>
        </div>

        <div className="document-details-grid">
          {details.map(({ label, value, icon: Icon }) => (
            <div className="detail-card" key={label}>
              <div className="detail-icon">
                <Icon size={17} />
              </div>

              <div className="detail-content">
                <span>{label}</span>
                <strong>{value ?? 'Unavailable'}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="modal-footer">
  <span>ResearchAI document information</span>

  <div className="modal-footer-actions">
    <button
      type="button"
      className="modal-open-button"
      onClick={() =>
        window.open(
          getDocumentFileUrl(document.document_id),
          '_blank',
          'noopener,noreferrer'
        )
      }
    >
      <FileText size={14} />
      Open PDF
    </button>

    <button
      type="button"
      className="modal-close-button"
      onClick={onClose}
    >
      Close
    </button>
  </div>
</div>
      </div>
    </div>
  )
}

export default DocumentDetailsModal
