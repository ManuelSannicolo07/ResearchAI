
import { BrainCircuit } from 'lucide-react'

function TypingIndicator() {
  return (
    <div className="message assistant typing-message">
      <div className="message-avatar">
        <BrainCircuit size={16} />
      </div>

      <div className="message-content">
        <span className="message-author">ResearchAI</span>

        <div className="typing-indicator">
          <span />
          <span />
          <span />
          <span className="typing-label">
            Analyzing your documents...
          </span>
        </div>
      </div>
    </div>
  )
}

export default TypingIndicator
