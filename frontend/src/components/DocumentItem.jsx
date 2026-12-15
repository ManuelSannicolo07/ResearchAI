
import { useState } from 'react'
import {
  FileText,
  MoreHorizontal,
  Trash2,
  LoaderCircle,
  Info,
} from 'lucide-react'

function DocumentItem({
  doc,
  selected,
  deleting,
  deletionInProgress,
  onSelect,
  onDelete,
  onViewDetails,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleDelete = () => {
    setMenuOpen(false)
    onDelete?.(doc.id)
  }

  const handleViewDetails = () => {
    setMenuOpen(false)
    onViewDetails?.(doc)
  }

  return (
    <div className={`document-item-wrapper ${selected ? 'selected' : ''}`}>
      <button
        className={`document-item ${selected ? 'selected' : ''}`}
        onClick={onSelect}
        type="button"
        disabled={deletionInProgress}
      >
        <div className="pdf-icon">
          <FileText size={16} />
        </div>

        <div className="document-info">
          <span className="document-name">{doc.name}</span>

          <span className="document-meta">
            {deleting
              ? 'Deleting document...'
              : `${doc.pages} pages · ${
                  doc.uploadedAt
                    ? new Date(doc.uploadedAt).toLocaleDateString('it-IT')
                    : 'Date unavailable'
                }`}
          </span>
        </div>
      </button>

      <div className="document-actions">
        {deleting ? (
          <LoaderCircle
            size={16}
            className="document-loading-icon"
          />
        ) : (
          <button
            className="icon-button small document-menu-button"
            type="button"
            title="Document options"
            disabled={deletionInProgress}
            onClick={() => setMenuOpen((current) => !current)}
          >
            <MoreHorizontal size={16} />
          </button>
        )}

        {menuOpen && !deletionInProgress && (
          <div className="document-dropdown">
            <button
              type="button"
              className="document-option"
              onClick={handleViewDetails}
            >
              <Info size={14} />
              <span>View details</span>
            </button>

            <button
              type="button"
              className="document-delete-option"
              onClick={handleDelete}
            >
              <Trash2 size={14} />
              <span>Delete document</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default DocumentItem
