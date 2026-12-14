
import {
  BrainCircuit,
  Plus,
  Search,
  MessageSquare,
  FileSearch,
  Settings,
  PanelLeftClose,
} from 'lucide-react'

import DocumentItem from './DocumentItem'

function Sidebar({
  documents,
  selectedDocument,
  setSelectedDocument,
  activeNav,
  setActiveNav,
  onNewResearch,
}) {
  const navigationItems = [
    { name: 'Research', icon: MessageSquare },
    { name: 'Explore sources', icon: FileSearch },
  ]

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <BrainCircuit size={21} />
        </div>

        <span>
          research<span className="brand-accent">ai</span>
        </span>

        <button className="icon-button sidebar-collapse" title="Collapse sidebar">
          <PanelLeftClose size={17} />
        </button>
      </div>

      <button className="new-chat-button" onClick={onNewResearch}>
        <Plus size={17} />
        <span>New research</span>
        <span className="shortcut">⌘ K</span>
      </button>

      <div className="sidebar-section">
        <div className="section-label">WORKSPACE</div>

        {navigationItems.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={`nav-item ${activeNav === name ? 'active' : ''}`}
            onClick={() => setActiveNav(name)}
          >
            <Icon size={17} />
            <span>{name}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-section documents-section">
        <div className="section-heading">
          <span className="section-label">YOUR LIBRARY</span>

          <button className="icon-button small" title="Add document">
            <Plus size={16} />
          </button>
        </div>

        <div className="library-search">
          <Search size={14} />
          <span>Find a document</span>
        </div>

        {documents.map((doc) => (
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
        ))}

        <button className="add-document">
          <Plus size={15} />
          Add documents
        </button>
      </div>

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

        <button className="nav-item settings-item">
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
