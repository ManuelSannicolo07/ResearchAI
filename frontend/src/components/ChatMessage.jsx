import { useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import {
  BrainCircuit,
  FileText,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react'

// Matches [SOURCE 1] and [SOURCE 1, SOURCE 2]
const CITATION_PATTERN = /\[\s*((?:SOURCE\s*\d+\s*[,;]?\s*)+)\]/gi

// Turn citations into markdown links that we render as clickable chips
function linkCitations(text, sources) {
  if (!sources.length) return text

  return text.replace(CITATION_PATTERN, (_, inner) =>
    inner
      .match(/\d+/g)
      .map((number) => `[${number}](#source-${number})`)
      .join(' ')
  )
}

function ChatMessage({ message, onOpenSource }) {
  const [copied, setCopied] = useState(false)

  const isAssistant = message.role === 'assistant'
  const sources = useMemo(() => message.sources ?? [], [message.sources])

  const content = useMemo(
    () => linkCitations(message.content, sources),
    [message.content, sources]
  )

  const openSource = (source) => {
    if (!source.document_id) {
      alert(
        'This source belongs to an older indexed document. Please re-upload the PDF.'
      )
      return
    }

    onOpenSource?.(source)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard unavailable: ignore
    }
  }

  const markdownComponents = {
    a: ({ href, children }) => {
      if (href?.startsWith('#source-')) {
        const sourceId = href.replace('#source-', '')
        const source = sources.find((item) => item.source_id === sourceId)

        return (
          <button
            type="button"
            className="citation-chip"
            disabled={!source}
            title={
              source
                ? `${source.document_name}, page ${source.page_number}`
                : 'Source no longer available'
            }
            onClick={() => source && openSource(source)}
          >
            {children}
          </button>
        )
      }

      return (
        <a href={href} target="_blank" rel="noreferrer">
          {children}
        </a>
      )
    },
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

        {isAssistant ? (
          <div className="message-bubble markdown">
            <ReactMarkdown components={markdownComponents}>
              {content}
            </ReactMarkdown>
          </div>
        ) : (
          <div className="message-bubble user-text">{message.content}</div>
        )}

        {isAssistant && !message.intro && (
          <div className="message-actions">
            <button
              type="button"
              className="message-action-button"
              onClick={handleCopy}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}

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