import { useEffect, useRef, useState } from 'react'
import {
  Clock3,
  MoreHorizontal,
  PanelLeftOpen,
  MessageSquare,
  Trash2,
  Download,
  Eraser,
  PanelRight,
  Settings,
} from 'lucide-react'

import { formatDate } from '../services/format'

const STATUS_LABELS = {
  online: 'All systems operational',
  offline: 'Backend offline',
  checking: 'Connecting...',
}

function Topbar({
  activeNav,
  sidebarCollapsed,
  onExpandSidebar,
  apiStatus,
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation,
  hasConversation,
  onExport,
  onClearConversation,
  showSources,
  onToggleSources,
  onOpenSettings,
}) {
  const [openMenu, setOpenMenu] = useState(null)
  const containerRef = useRef(null)

  // Close popovers on outside click or Escape
  useEffect(() => {
    if (!openMenu) return undefined

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpenMenu(null)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openMenu])

  const toggle = (name) =>
    setOpenMenu((current) => (current === name ? null : name))

  const run = (action) => () => {
    setOpenMenu(null)
    action?.()
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        {sidebarCollapsed && (
          <button
            className="icon-button sidebar-expand"
            type="button"
            title="Show sidebar"
            onClick={onExpandSidebar}
          >
            <PanelLeftOpen size={17} />
          </button>
        )}

        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-separator">/</span>
          <strong>{activeNav}</strong>
        </div>
      </div>

      <div className="topbar-actions" ref={containerRef}>
        <div className={`status-indicator ${apiStatus}`}>
          <span /> {STATUS_LABELS[apiStatus]}
        </div>

        {/* History */}
        <div className="popover-anchor">
          <button
            className="icon-button"
            type="button"
            title="Research history"
            onClick={() => toggle('history')}
          >
            <Clock3 size={17} />
          </button>

          {openMenu === 'history' && (
            <div className="popover">
              <div className="popover-title">RECENT RESEARCH</div>

              {conversations.length === 0 ? (
                <p className="popover-empty">No saved conversations yet.</p>
              ) : (
                <div className="history-list">
                  {conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`history-item ${
                        conversation.id === currentConversationId ? 'active' : ''
                      }`}
                    >
                      <button
                        type="button"
                        className="history-item-main"
                        onClick={run(() =>
                          onSelectConversation(conversation.id)
                        )}
                      >
                        <MessageSquare size={14} />

                        <span className="history-item-text">
                          <strong>{conversation.title}</strong>
                          <small>
                            {formatDate(conversation.updatedAt, {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </small>
                        </span>
                      </button>

                      <button
                        type="button"
                        className="icon-button small"
                        title="Delete conversation"
                        onClick={() => onDeleteConversation(conversation.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* More */}
        <div className="popover-anchor">
          <button
            className="icon-button"
            type="button"
            title="More options"
            onClick={() => toggle('more')}
          >
            <MoreHorizontal size={19} />
          </button>

          {openMenu === 'more' && (
            <div className="popover small">
              <button
                type="button"
                className="popover-item"
                disabled={!hasConversation}
                onClick={run(onExport)}
              >
                <Download size={14} />
                Export conversation
              </button>

              <button
                type="button"
                className="popover-item"
                disabled={activeNav !== 'Research'}
                onClick={run(onToggleSources)}
              >
                <PanelRight size={14} />
                {showSources ? 'Hide sources panel' : 'Show sources panel'}
              </button>

              <button
                type="button"
                className="popover-item"
                onClick={run(onOpenSettings)}
              >
                <Settings size={14} />
                Settings
              </button>

              <div className="popover-divider" />

              <button
                type="button"
                className="popover-item danger"
                disabled={!hasConversation}
                onClick={run(onClearConversation)}
              >
                <Eraser size={14} />
                Clear conversation
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Topbar