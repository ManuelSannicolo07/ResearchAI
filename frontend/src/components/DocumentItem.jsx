
import { FileText, MoreHorizontal } from 'lucide-react'

function DocumentItem({ doc, selected, onSelect }) {
  return (
    <button
      className={`document-item ${selected ? 'selected' : ''}`}
      onClick={onSelect}
    >
      <div className="pdf-icon">
        <FileText size={16} />
      </div>

      <div className="document-info">
        <span className="document-name">{doc.name}</span>
        <span className="document-meta">{doc.pages} pages</span>
      </div>

      <MoreHorizontal size={15} className="document-more" />
    </button>
  )
}

export default DocumentItem
