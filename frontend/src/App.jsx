import { useState } from 'react'
import { Clock3, MoreHorizontal } from 'lucide-react'

import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import SourcePanel from './components/SourcePanel'

import './App.css'

const initialDocuments = [
	{ id: 1, name: 'Linear Dynamical Systems.pdf', pages: 32, type: 'PDF' },
	{ id: 2, name: 'Machine Learning Fundamentals.pdf', pages: 48, type: 'PDF' },
	{ id: 3, name: 'Research Methodology.pdf', pages: 21, type: 'PDF' },
];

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
];

function App() {
	const [documents] = useState(initialDocuments);
	const [selectedDocument, setSelectedDocument] = useState(null);
	const [messages, setMessages] = useState(initialMessages);
	const [question, setQuestion] = useState('');
	const [activeNav, setActiveNav] = useState('Research');
	const [showSources, setShowSources] = useState(true);

	const sendMessage = (event) => {
		event.preventDefault();
		if (!question.trim()) return;

		setMessages((current) => [
			...current,
			{ role: 'user', content: question.trim() },
			{
				role: 'assistant',
				content:
					'Your question has been added to the conversation. The connection to the ResearchAI backend will be implemented in the next step.',
			},
		]);
		setQuestion('');
	};

	return (
		<div className="app-shell">
			<Sidebar
				documents={documents}
				selectedDocument={selectedDocument}
				setSelectedDocument={setSelectedDocument}
				activeNav={activeNav}
				setActiveNav={setActiveNav}
				onNewResearch={() => setMessages(initialMessages)}
			/>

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
    onClose={() => setShowSources(false)}
  />
)}
					{!showSources && (
						<button
							className="reopen-sources"
							onClick={() => setShowSources(true)}>
							<FileSearch size={16} /> Sources
						</button>
					)}
				</div>
			</main>
		</div>
	);
}

export default App;
