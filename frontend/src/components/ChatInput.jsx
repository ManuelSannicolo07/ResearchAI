
import { useRef } from 'react'
import { Paperclip, ArrowUp } from 'lucide-react'

function ChatInput({ question, setQuestion, onSend }) {
  const textareaRef = useRef(null)

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form.requestSubmit()
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!question.trim()) return

    onSend(event)
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything about your research..."
        rows={2}
      />

      <div className="composer-footer">
        <div className="composer-tools">
          <button type="button" className="tool-button">
            <Paperclip size={16} />
            Attach
          </button>

          <span className="composer-hint">
            Answers grounded in your sources
          </span>
        </div>

        <button
          type="submit"
          className="send-button"
          disabled={!question.trim()}
        >
          <ArrowUp size={17} />
        </button>
      </div>
    </form>
  )
}

export default ChatInput
