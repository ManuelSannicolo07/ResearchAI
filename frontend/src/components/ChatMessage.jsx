
import { BrainCircuit, FileText, ExternalLink } from 'lucide-react'

function ChatMessage({ message }) {
  const isAssistant = message.role === 'assistant'
  const sources = message.sources ?? []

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
                <div
                  className="message-source"
                  key={source.source_id}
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
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatMessage
