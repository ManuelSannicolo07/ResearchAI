
import { FileSearch, PanelLeftClose, Sparkles, FileText } from 'lucide-react'

function SourcePanel({
  documents,
  activeSources = [],
  onClose,
  onOpenSource,
}) {
  return (
    <aside className="sources-panel">
      <div className="sources-header">
        <div>
          <span className="panel-eyebrow">KNOWLEDGE BASE</span>
          <h3>Sources</h3>
        </div>

        <button
          className="icon-button"
          onClick={onClose}
          title="Close sources panel"
        >
          <PanelLeftClose size={17} />
        </button>
      </div>

      {activeSources.length === 0 ? (
        <div className="sources-empty">
          <div className="sources-empty-icon">
            <FileSearch size={22} />
          </div>
          <strong>No sources yet</strong>
          <p>
            When you ask a question, the relevant document passages will appear
            here.
          </p>
        </div>
      ) : (
        <div className="active-sources">
          <span className="panel-eyebrow">
            RETRIEVED PASSAGES ({activeSources.length})
          </span>

          {activeSources.map((source) => (
            <button
              className="active-source-card"
              key={source.source_id}
              type="button"
              onClick={() => onOpenSource?.(source)}
              title="Open source document"
            >
              <div className="active-source-top">
                <FileText size={16} />
                <span>Source {source.source_id}</span>
              </div>

              <strong>{source.document_name}</strong>

              <span className="active-source-page">
                Page {source.page_number}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="sources-info">
        <div className="sources-info-icon">
          <Sparkles size={15} />
        </div>
        <div>
          <strong>Evidence-first answers</strong>
          <p>
            Every response is connected to the document passages retrieved by
            the system.
          </p>
        </div>
      </div>

      <div className="library-summary">
        <span className="panel-eyebrow">YOUR LIBRARY</span>
        <div className="summary-number">
          {documents.length}
          <span> documents indexed</span>
        </div>
        <div className="summary-detail">
          Ready to search across your knowledge base.
        </div>
      </div>
    </aside>
  )
}

export default SourcePanel
