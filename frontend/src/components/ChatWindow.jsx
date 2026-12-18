import { useEffect, useRef } from 'react'
import { Sparkles, BrainCircuit, BookOpen } from 'lucide-react'

import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import TypingIndicator from './TypingIndicator'

const suggestions = [
  {
    icon: BookOpen,
    title: 'Summarize my documents',
    description: 'Get the key ideas at a glance',
    prompt: 'Summarize the main concepts in my documents.',
  },
  {
    icon: BrainCircuit,
    title: 'Find connections',
    description: 'Discover relationships across sources',
    prompt: 'What are the most important connections between my documents?',
  },
  {
    icon: Sparkles,
    title: 'Explain a concept',
    description: 'Make difficult topics easier to understand',
    prompt: 'Explain a complex concept from my research.',
  },
]

function ChatWindow({
  messages,
  isWelcome,
  documents,
  selectedDocument,
  onClearSelectedDocument,
  question,
  setQuestion,
  onSend,
  isAsking,
  onOpenSource,
  inputRef,
  onAttach,
  uploadLoading,
}) {
  const conversationRef = useRef(null)

  // Keep the latest message in view
  useEffect(() => {
    const element = conversationRef.current

    if (element) {
      element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isAsking])

  const selectedDocumentName = documents.find(
    (doc) => doc.id === selectedDocument
  )?.name

  return (
    <section className="chat-section">
      <div className="chat-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={13} />
            YOUR AI RESEARCH WORKSPACE
          </div>

          <h1>
            Research, <span>without limits.</span>
          </h1>

          <p>Ask questions. Discover connections. Understand more.</p>
        </div>

        <div className="model-selector" title="Model used to write answers">
          <span className="model-dot" />
          Gemini
        </div>
      </div>

      <div className="conversation" ref={conversationRef}>
        {isWelcome ? (
          <div className="welcome-card">
            <div className="welcome-icon">
              <BrainCircuit size={23} />
            </div>

            <div className="welcome-title">What are we exploring today?</div>

            <p>
              Your documents are ready. Ask a question and let's uncover the
              insights hidden in your research.
            </p>

            <div className="suggestion-list">
              {suggestions.map(({ icon: Icon, title, description, prompt }) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => {
                    setQuestion(prompt)
                    inputRef?.current?.focus()
                  }}
                >
                  <Icon size={16} />

                  <span>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="message-list">
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                onOpenSource={onOpenSource}
              />
            ))}
            {isAsking && <TypingIndicator />}
          </div>
        )}
      </div>

      <div className="composer-area">
        {selectedDocument && (
          <div className="filter-chip">
            <span>Searching in {selectedDocumentName}</span>

            <button type="button" onClick={onClearSelectedDocument}>
              ×
            </button>
          </div>
        )}

        <ChatInput
          question={question}
          setQuestion={setQuestion}
          onSend={onSend}
          isAsking={isAsking}
          inputRef={inputRef}
          onAttach={onAttach}
          uploadLoading={uploadLoading}
        />

        <div className="disclaimer">
          ResearchAI can make mistakes. Always verify important information
          against the original sources.
        </div>
      </div>
    </section>
  )
}

export default ChatWindow