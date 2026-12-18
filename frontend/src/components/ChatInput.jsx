import { useEffect, useRef } from 'react'
import { Paperclip, ArrowUp, LoaderCircle } from 'lucide-react'

function ChatInput({
  question,
  setQuestion,
  onSend,
  isAsking,
  inputRef,
  onAttach,
  uploadLoading,
}) {
  const fileInputRef = useRef(null)

  // Auto-resize the textarea while typing
  useEffect(() => {
    const element = inputRef?.current

    if (!element) return

    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`
  }, [question, inputRef])

  const handleKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form.requestSubmit()
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!question.trim() || isAsking) return

    onSend(event)
  }

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF file.')
      return
    }

    await onAttach?.(file)
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <textarea
        ref={inputRef}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything about your research..."
        rows={2}
      />

      <div className="composer-footer">
        <div className="composer-tools">
          <button
            type="button"
            className="tool-button"
            disabled={uploadLoading}
            onClick={() => fileInputRef.current?.click()}
            title="Upload a PDF to your library"
          >
            {uploadLoading ? (
              <LoaderCircle size={16} className="document-loading-icon" />
            ) : (
              <Paperclip size={16} />
            )}
            {uploadLoading ? 'Uploading...' : 'Attach PDF'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={handleFileChange}
          />

          <span className="composer-hint">
            Answers grounded in your sources
          </span>
        </div>

        <button
          type="submit"
          className="send-button"
          disabled={!question.trim() || isAsking}
        >
          <ArrowUp size={17} />
        </button>
      </div>
    </form>
  )
}

export default ChatInput