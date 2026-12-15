
import {
  BrainCircuit,
  FileText,
  ExternalLink,
} from 'lucide-react'

import { getDocumentFileUrl } from '../services/api'

function ChatMessage({ message }) {
  const isAssistant = message.role === 'assistant'
  const sources = message.sources ?? []

  const openSource = (source) => {
  if (!source.document_id) {
    alert('This source belongs to an older indexed document. Please re-upload the PDF.')
    return
  }

  const url = getDocumentFileUrl(
    source.document_id,
    source.page_number
  )

  window.open(url, '_blank', 'noopener,noreferrer')
}

  return (
    <div className={`message ${message.role}`}>
      {isAssistant && (
        <div className="message-avatar">
          <BrainCircuit size={16} />
        </div>
      )}

      <div className="message-content">
        <span className="message-author">
          {isAssistant ? 'ResearchAI' : 'You'}
        </span>

        <p>{message.content}</p>

        {isAssistant && sources.length > 0 && (
          <div className="message-sources">
            <div className="message-sources-heading">
              <FileText size={14} />
              <span>Sources ({sources.length})</span>
            </div>

            <div className="message-sources-list">
              {sources.map((source) => (
                <button
                  className="message-source"
                  key={source.source_id}
                  type="button"
                  onClick={() => openSource(source)}
                  title="Open source document"
                >
                  <div className="source-document-icon">
                    <FileText size={14} />
                  </div>

                  <div className="source-document-info">
                    <span className="source-document-name">
                      {source.document_name}
                    </span>
                    <span className="source-document-page">
                      Page {source.page_number}
                    </span>
                  </div>

                  <ExternalLink size={13} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatMessage
