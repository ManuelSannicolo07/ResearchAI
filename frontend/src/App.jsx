
import { useState, useEffect } from 'react'
import { Clock3, MoreHorizontal, FileSearch } from 'lucide-react'

import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import SourcePanel from './components/SourcePanel'

import { getDocuments, uploadDocument, askQuestion } from './services/api'

import './App.css'

const initialMessages = [
  {
    role: 'assistant',
    content:
      'Hello! I’m your research assistant. I can help you explore your documents, connect ideas across sources, and find the information you need.',
  },
  {
    role: 'assistant',
    content:
      'Start by asking a question about your documents or upload a new PDF to expand your research library.',
    welcome: true,
  },
]

function App() {
  // Document management
  const [documents, setDocuments] = useState([])
  const [documentsLoading, setDocumentsLoading] = useState(true)
  const [documentsError, setDocumentsError] = useState(null)

  // Workspace state
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [messages, setMessages] = useState(initialMessages)
  const [question, setQuestion] = useState('')
  const [activeNav, setActiveNav] = useState('Research')
  const [showSources, setShowSources] = useState(true)

  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadError, setUploadError] = useState(null)

  const [isAsking, setIsAsking] = useState(false)
  const [chatError, setChatError] = useState(null)

  const [activeSources, setActiveSources] = useState([])

  // Load documents from the backend when the app mounts
  useEffect(() => {
    async function loadDocuments() {
      try {
        setDocumentsLoading(true)
        setDocumentsError(null)

        const data = await getDocuments()

        const documentList = Array.isArray(data)
          ? data
          : data.documents ?? []

        const formattedDocuments = documentList.map((doc) => ({
          id: doc.document_id,
          name: doc.document_name ?? doc.name,
          pages: doc.pages_count ?? doc.pages ?? 0,
          chunks: doc.chunks_count ?? 0,
          type: 'PDF',
        }))

        setDocuments(formattedDocuments)
      } catch (error) {
        console.error('Unable to load documents:', error)
        setDocumentsError(error.message)
      } finally {
        setDocumentsLoading(false)
      }
    }

    loadDocuments()
  }, [])

  // Handle message submission
  const sendMessage = async (event) => {
  event.preventDefault()

  const currentQuestion = question.trim()

  if (!currentQuestion || isAsking) return

  setQuestion('')
  setChatError(null)
  setIsAsking(true)

  // Mostra subito la domanda dell'utente
  setMessages((current) => [
    ...current,
    {
      role: 'user',
      content: currentQuestion,
    },
  ])

  try {
    // Invia la domanda al backend
    const response = await askQuestion({
		question: currentQuestion,
		documentId: selectedDocument,
		topK: 5,
		})

    // Aggiunge la risposta generata da Gemini
    setMessages((current) => [
      ...current,
      {
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
      },
    ])

	setActiveSources(response.sources ?? [])

  } catch (error) {
    console.error('Chat request failed:', error)
    setChatError(error.message)

  } finally {
    setIsAsking(false)
  }
}



const handleUploadDocument = async (file) => {
  try {
    setUploadLoading(true)
    setUploadError(null)

    // Upload and index the PDF through FastAPI
    await uploadDocument(file)

    // Refresh the document library
    const data = await getDocuments()

    const documentList = Array.isArray(data)
      ? data
      : data.documents ?? []

    const formattedDocuments = documentList.map((doc) => ({
      id: doc.document_id,
      name: doc.document_name,
      pages: doc.pages_count,
      chunks: doc.chunks_count,
      type: 'PDF',
    }))

    setDocuments(formattedDocuments)
  } catch (error) {
    console.error('Document upload failed:', error)
    setUploadError(error.message)
    alert(`Document upload failed: ${error.message}`)
  } finally {
    setUploadLoading(false)
  }
}


  return (
    <div className="app-shell">
      <Sidebar
        documents={documents}
        documentsLoading={documentsLoading}
        documentsError={documentsError}
        selectedDocument={selectedDocument}
		uploadLoading={uploadLoading}
		onUploadDocument={handleUploadDocument}
        setSelectedDocument={setSelectedDocument}
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        onNewResearch={() => {
  setMessages(initialMessages)
  setActiveSources([])
  setSelectedDocument(null)
}}
      />
		{uploadError && (
	<div className="upload-error">
		{uploadError}
		<button
		type="button"
		onClick={() => setUploadError(null)}
		>
		×
		</button>
	</div>
	)}

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{activeNav}</strong>
          </div>

          <div className="topbar-actions">
            <div className="status-indicator">
              <span /> All systems operational
            </div>

            <button className="icon-button">
              <Clock3 size={17} />
            </button>

            <button className="icon-button">
              <MoreHorizontal size={19} />
            </button>
          </div>
        </header>

        <div className="workspace-content">
          <ChatWindow
            messages={messages}
            isWelcome={messages.length === initialMessages.length}
            documents={documents}
            selectedDocument={selectedDocument}
            onClearSelectedDocument={() => setSelectedDocument(null)}
            question={question}
            setQuestion={setQuestion}
            onSend={sendMessage}
          />

          {showSources && (
  <SourcePanel
    documents={documents}
    activeSources={activeSources}
    onClose={() => setShowSources(false)}
  />
)}

          {!showSources && (
            <button
              className="reopen-sources"
              onClick={() => setShowSources(true)}
            >
              <FileSearch size={16} /> Sources
            </button>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
