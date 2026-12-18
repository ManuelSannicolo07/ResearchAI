import { useRef, useState } from 'react'
import {
  BrainCircuit,
  PanelLeftClose,
  Plus,
  MessageSquare,
  FileSearch,
  Search,
  Settings,
  Upload,
} from 'lucide-react'

import DocumentItem from './DocumentItem'

const navigationItems = [
  { name: 'Research', icon: MessageSquare },
  { name: 'Explore sources', icon: FileSearch },
]

function Sidebar({
  documents,
  documentsLoading,
  documentsError,
  uploadLoading,
  deletingDocumentId,
  selectedDocument,
  setSelectedDocument,
  activeNav,
  setActiveNav,
  onNewResearch,
  onUploadDocument,
  onDeleteDocument,
  onViewDetails,
  onRetryDocuments,
  onCollapse,
  onOpenSettings,
  shortcutLabel = 'Ctrl K',
}) {
  const fileInputRef = useRef(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('name-asc')

  const totalPages = documents.reduce((total, doc) => total + doc.pages, 0)
  const totalChunks = documents.reduce((total, doc) => total + doc.chunks, 0)

  const time = (value) => (value ? new Date(value).getTime() : 0)

  const filteredDocuments = documents
    .filter((doc) =>
      doc.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    )
    .sort((a, b) => {
      switch (sortOrder) {
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'pages-asc':
          return a.pages - b.pages
        case 'pages-desc':
          return b.pages - a.pages
        case 'date-newest':
          return time(b.uploadedAt) - time(a.uploadedAt)
        case 'date-oldest':
          return time(a.uploadedAt) - time(b.uploadedAt)
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name)
      }
    })

  const handleChooseFile = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      alert('Please select a PDF file.')
      event.target.value = ''
      return
    }

    try {
      await onUploadDocument?.(file)
    } finally {
      event.target.value = ''
    }
  }

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <BrainCircuit size={21} />
        </div>

        <span>
          research<span className="brand-accent">ai</span>
        </span>

        <button
          className="icon-button sidebar-collapse"
          title="Collapse sidebar"
          type="button"
          onClick={onCollapse}
        >
          <PanelLeftClose size={17} />
        </button>
      </div>

      {/* New research */}
      <button
        className="new-chat-button"
        onClick={onNewResearch}
        type="button"
      >
        <Plus size={17} />
        <span>New research</span>
        <span className="shortcut">{shortcutLabel}</span>
      </button>

      <div className="sidebar-scrollable">
        {/* Navigation */}
        <div className="sidebar-section">
          <div className="section-label">WORKSPACE</div>

          {navigationItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activeNav === name ? 'active' : ''}`}
              onClick={() => setActiveNav(name)}
              type="button"
            >
              <Icon size={17} />
              <span>{name}</span>
            </button>
          ))}
        </div>

        {/* Document library */}
        <div className="sidebar-section documents-section">
          <div className="section-heading">
            <span className="section-label">YOUR LIBRARY</span>

            <button
              className="icon-button small"
              title="Add document"
              type="button"
              onClick={handleChooseFile}
              disabled={uploadLoading}
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="library-sort">
            <span>Sort by</span>

            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="pages-asc">Pages (ascending)</option>
              <option value="pages-desc">Pages (descending)</option>
              <option value="date-newest">Newest first</option>
              <option value="date-oldest">Oldest first</option>
            </select>
          </div>

          <div className="library-search">
            <Search size={14} />

            <input
              type="text"
              placeholder="Find a document"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          {/* Hidden PDF input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={handleFileChange}
          />

          {/* Document list */}
          {documentsLoading ? (
            <p className="sidebar-empty">Loading documents...</p>
          ) : documentsError ? (
            <p className="sidebar-empty sidebar-error">
              Unable to load documents
              {documentsError ? `: ${documentsError}` : '.'}
              <button
                type="button"
                className="add-document"
                onClick={onRetryDocuments}
              >
                Retry
              </button>
            </p>
          ) : documents.length === 0 ? (
            <p className="sidebar-empty">
              No documents yet. Upload your first PDF.
            </p>
          ) : filteredDocuments.length === 0 ? (
            <p className="sidebar-empty">No matching documents found.</p>
          ) : (
            filteredDocuments.map((doc) => (
              <DocumentItem
                key={doc.id}
                doc={doc}
                selected={selectedDocument === doc.id}
                deleting={deletingDocumentId === doc.id}
                deletionInProgress={deletingDocumentId !== null}
                onViewDetails={onViewDetails}
                onSelect={() =>
                  setSelectedDocument(
                    selectedDocument === doc.id ? null : doc.id
                  )
                }
                onDelete={onDeleteDocument}
              />
            ))
          )}

          {/* Upload button */}
          <button
            className="add-document"
            type="button"
            onClick={handleChooseFile}
            disabled={uploadLoading}
          >
            {uploadLoading ? (
              <>
                <Upload size={15} />
                Uploading...
              </>
            ) : (
              <>
                <Plus size={15} />
                Add documents
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom section */}
      <div className="sidebar-bottom">
        <div className="usage-card">
          <div className="usage-top">
            <span>Library overview</span>
            <span>{documents.length} documents</span>
          </div>

          <div className="usage-stats">
            <div className="usage-stat">
              <span className="usage-stat-value">{totalPages}</span>
              <span className="usage-stat-label">Pages</span>
            </div>

            <div className="usage-stat">
              <span className="usage-stat-value">{totalChunks}</span>
              <span className="usage-stat-label">Indexed chunks</span>
            </div>
          </div>
        </div>

        <button
          className="nav-item settings-item"
          type="button"
          onClick={onOpenSettings}
        >
          <Settings size={17} />
          <span>Settings</span>
        </button>

        <div className="profile">
          <div className="avatar">U</div>

          <div className="profile-info">
            <span className="profile-name">Your workspace</span>
            <span className="profile-plan">Personal plan</span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar