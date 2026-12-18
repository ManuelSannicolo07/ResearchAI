import { useEffect } from 'react'
import { X, Settings } from 'lucide-react'

function SettingsModal({
  settings,
  onChange,
  conversationsCount,
  onClearHistory,
  onClose,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="document-details-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-file-icon">
              <Settings size={20} />
            </div>

            <div>
              <h2>Settings</h2>
              <p>Customize how ResearchAI searches your documents</p>
            </div>
          </div>

          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <label htmlFor="setting-topk">Passages per answer</label>
            <p>
              How many document passages are retrieved for each question.
              More passages give wider context but slower answers.
            </p>
          </div>

          <div className="setting-control">
            <input
              id="setting-topk"
              type="range"
              min="1"
              max="20"
              value={settings.topK}
              onChange={(event) =>
                onChange({ topK: Number(event.target.value) })
              }
            />
            <strong>{settings.topK}</strong>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <span className="setting-title">Research history</span>
            <p>
              {conversationsCount} saved conversation
              {conversationsCount === 1 ? '' : 's'} in this browser.
            </p>
          </div>

          <button
            type="button"
            className="danger-button"
            disabled={conversationsCount === 0}
            onClick={onClearHistory}
          >
            Clear history
          </button>
        </div>

        <div className="modal-footer">
          <span>Settings are saved in this browser</span>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

export default SettingsModal