
import { BrainCircuit } from 'lucide-react'

function ChatMessage({ message }) {
  const isAssistant = message.role === 'assistant'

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
      </div>
    </div>
  )
}

export default ChatMessage
