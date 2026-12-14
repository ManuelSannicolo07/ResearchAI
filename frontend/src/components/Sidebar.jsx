
import { useRef } from 'react'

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

function Sidebar({
  documents,
  documentsLoading,
  documentsError,
  uploadLoading,
  selectedDocument,
  setSelectedDocument,
  activeNav,
  setActiveNav,
  onNewResearch,
  onUploadDocument,
}) {
  const fileInputRef = useRef(null)

  const navigationItems = [
    { name: 'Research', icon: MessageSquare },
    { name: 'Explore sources', icon: FileSearch },
  ]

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
      // Allow selecting the same file again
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
        <span className="shortcut">⌘ K</span>
      </button>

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

        <div className="library-search">
          <Search size={14} />
          <span>Find a document</span>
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
          <p className="sidebar-empty">
            Loading documents...
          </p>
        ) : documentsError ? (
          <p className="sidebar-empty sidebar-error">
            Unable to load documents.
          </p>
        ) : documents.length === 0 ? (
          <p className="sidebar-empty">
            No documents yet. Upload your first PDF.
          </p>
        ) : (
          documents.map((doc) => (
            <DocumentItem
              key={doc.id}
              doc={doc}
              selected={selectedDocument === doc.id}
              onSelect={() =>
                setSelectedDocument(
                  selectedDocument === doc.id ? null : doc.id
                )
              }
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

      {/* Bottom section */}
      <div className="sidebar-bottom">
        <div className="usage-card">
          <div className="usage-top">
            <span>Storage</span>
            <span>{documents.length} documents</span>
          </div>

          <div className="usage-track">
            <div className="usage-fill" />
          </div>

          <span className="usage-caption">
            Your research library is ready to grow.
          </span>
        </div>

        <button
          className="nav-item settings-item"
          type="button"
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
