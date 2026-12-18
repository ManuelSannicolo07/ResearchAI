import { useState, useEffect, useRef, useCallback } from 'react';
import { FileSearch } from 'lucide-react';

import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ChatWindow from './components/ChatWindow';
import LibraryView from './components/LibraryView';
import SourcePanel from './components/SourcePanel';
import PDFViewer from './components/PDFViewer';
import DocumentDetailsModal from './components/DocumentDetailsModal';
import SettingsModal from './components/SettingsModal';
import useLocalStorage from './services/useLocalStorage';

import {
	getDocuments,
	getDocumentDetails,
	uploadDocument,
	deleteDocument,
	askQuestion,
	getHealth,
} from './services/api';

import './App.css';

const initialMessages = [
	{
		role: 'assistant',
		intro: true,
		content:
			'Hello! I’m your research assistant. I can help you explore your documents, connect ideas across sources, and find the information you need.',
	},
	{
		role: 'assistant',
		intro: true,
		content:
			'Start by asking a question about your documents or upload a new PDF to expand your research library.',
		welcome: true,
	},
];

const DEFAULT_SETTINGS = { topK: 5 };
const MAX_CONVERSATIONS = 30;

const newId = () =>
	window.crypto?.randomUUID?.() ??
	`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const isMac = /Mac|iPhone|iPad/.test(window.navigator.platform);

function formatDocuments(documentList) {
	return documentList.map((doc) => ({
		id: doc.document_id,
		name: doc.document_name ?? doc.name,
		pages: doc.pages_count ?? doc.pages ?? 0,
		chunks: doc.chunks_count ?? 0,
		uploadedAt: doc.uploaded_at ?? null,
		type: 'PDF',
	}));
}

function App() {
	// Persisted preferences and history
	const [settings, setSettings] = useLocalStorage(
		'researchai.settings',
		DEFAULT_SETTINGS,
	);
	const [conversations, setConversations] = useLocalStorage(
		'researchai.conversations',
		[],
	);
	const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage(
		'researchai.sidebarCollapsed',
		false,
	);

	// Document management
	const [documents, setDocuments] = useState([]);
	const [documentsLoading, setDocumentsLoading] = useState(true);
	const [documentsError, setDocumentsError] = useState(null);
	const [reloadKey, setReloadKey] = useState(0);

	const [uploadLoading, setUploadLoading] = useState(false);
	const [uploadError, setUploadError] = useState(null);

	// Workspace state
	const [selectedDocument, setSelectedDocument] = useState(null);
	const [selectedDocumentDetails, setSelectedDocumentDetails] = useState(null);
	const [conversationId, setConversationId] = useState(newId);
	const [messages, setMessages] = useState(initialMessages);
	const [question, setQuestion] = useState('');
	const [activeNav, setActiveNav] = useState('Research');
	const [showSources, setShowSources] = useState(true);
	const [activePdf, setActivePdf] = useState(null);
	const [activeSources, setActiveSources] = useState([]);
	const [settingsOpen, setSettingsOpen] = useState(false);
	const [apiStatus, setApiStatus] = useState('checking');

	// Chat state
	const [isAsking, setIsAsking] = useState(false);
	const [, setChatError] = useState(null);

	const [deletingDocumentId, setDeletingDocumentId] = useState(null);
	const [deleteError, setDeleteError] = useState(null);

	const inputRef = useRef(null);

	const topK = Number(settings.topK) || DEFAULT_SETTINGS.topK;
	const isWelcome = !messages.some((message) => message.role === 'user');

	const focusInput = () => setTimeout(() => inputRef.current?.focus(), 0);

	// Backend health check
	useEffect(() => {
		let cancelled = false;

		async function check() {
			try {
				await getHealth();
				if (!cancelled) setApiStatus('online');
			} catch {
				if (!cancelled) setApiStatus('offline');
			}
		}

		check();
		const timer = setInterval(check, 30000);

		return () => {
			cancelled = true;
			clearInterval(timer);
		};
	}, []);

	// If the backend comes online after a failed load, retry automatically
	useEffect(() => {
		if (apiStatus === 'online' && documentsError) {
			setReloadKey((key) => key + 1);
		}
	}, [apiStatus, documentsError]);

	// Load documents from backend
	useEffect(() => {
		async function loadDocuments() {
			try {
				setDocumentsLoading(true);
				setDocumentsError(null);

				const data = await getDocuments();

				const documentList = Array.isArray(data)
					? data
					: (data.documents ?? []);

				setDocuments(formatDocuments(documentList));
			} catch (error) {
				console.error('Unable to load documents:', error);
				setDocumentsError(error.message);
			} finally {
				setDocumentsLoading(false);
			}
		}

		loadDocuments();
	}, [reloadKey]);

	// Save the current conversation in the history
	useEffect(() => {
		if (!messages.some((message) => message.role === 'user')) return;

		setConversations((previous) => {
			const existing = previous.find((item) => item.id === conversationId);

			if (existing && existing.messages === messages) return previous;

			const firstQuestion = messages.find(
				(message) => message.role === 'user',
			).content;

			const updated = {
				id: conversationId,
				title:
					firstQuestion.length > 60
						? `${firstQuestion.slice(0, 60)}…`
						: firstQuestion,
				messages,
				updatedAt: Date.now(),
			};

			return [
				updated,
				...previous.filter((item) => item.id !== conversationId),
			].slice(0, MAX_CONVERSATIONS);
		});
	}, [messages, conversationId, setConversations]);

	// Start a new research conversation
	const handleNewResearch = useCallback(() => {
		setConversationId(newId());
		setMessages(initialMessages);
		setActiveSources([]);
		setSelectedDocument(null);
		setQuestion('');
		setChatError(null);
		setActivePdf(null);
		setActiveNav('Research');
		setTimeout(() => inputRef.current?.focus(), 0);
	}, []);

	// Keyboard shortcut: Cmd/Ctrl + K = new research
	useEffect(() => {
		const handleKeyDown = (event) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
				event.preventDefault();
				handleNewResearch();
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [handleNewResearch]);

	// Conversation history
	const handleSelectConversation = (id) => {
		const conversation = conversations.find((item) => item.id === id);
		if (!conversation) return;

		const lastAssistant = [...conversation.messages]
			.reverse()
			.find((message) => message.role === 'assistant' && message.sources);

		setConversationId(conversation.id);
		setMessages(conversation.messages);
		setActiveSources(lastAssistant?.sources ?? []);
		setActivePdf(null);
		setChatError(null);
		setActiveNav('Research');
	};

	const handleDeleteConversation = (id) => {
		setConversations((current) => current.filter((item) => item.id !== id));

		if (id === conversationId) handleNewResearch();
	};

	const handleClearConversation = () => {
		if (!window.confirm('Clear the current conversation?')) return;

		handleDeleteConversation(conversationId);
		handleNewResearch();
	};

	const handleClearHistory = () => {
		if (!window.confirm('Delete all saved conversations?')) return;

		setConversations([]);
		handleNewResearch();
	};

	const handleExportConversation = () => {
		const turns = messages.filter((message) => !message.intro);
		if (turns.length === 0) return;

		const lines = ['# ResearchAI conversation', ''];

		turns.forEach((message) => {
			lines.push(
				`## ${message.role === 'user' ? 'You' : 'ResearchAI'}`,
				'',
				message.content,
				'',
			);

			if (message.sources?.length) {
				lines.push('**Sources**', '');
				message.sources.forEach((source) => {
					lines.push(
						`- [${source.source_id}] ${source.document_name}, page ${source.page_number}`,
					);
				});
				lines.push('');
			}
		});

		const blob = new Blob([lines.join('\n')], {
			type: 'text/markdown;charset=utf-8',
		});
		const url = URL.createObjectURL(blob);
		const link = window.document.createElement('a');

		link.href = url;
		link.download = 'researchai-conversation.md';
		link.click();

		URL.revokeObjectURL(url);
	};

	// Handle document upload
	const handleUploadDocument = async (file) => {
		try {
			setUploadLoading(true);
			setUploadError(null);

			await uploadDocument(file);

			const data = await getDocuments();

			const documentList = Array.isArray(data) ? data : (data.documents ?? []);

			setDocuments(formatDocuments(documentList));
		} catch (error) {
			console.error('Document upload failed:', error);
			setUploadError(error.message);
		} finally {
			setUploadLoading(false);
		}
	};

	// Handle document deletion
	const handleDeleteDocument = async (documentId) => {
		const target = documents.find((doc) => doc.id === documentId);

		if (!target || deletingDocumentId) return;

		const confirmed = window.confirm(
			`Are you sure you want to delete "${target.name}"?\n\nThis will permanently remove the PDF and its indexed content.`,
		);

		if (!confirmed) return;

		try {
			setDeletingDocumentId(documentId);
			setDeleteError(null);

			await deleteDocument(documentId);

			setActivePdf((current) =>
				current?.documentId === documentId ? null : current,
			);

			setDocuments((current) => current.filter((doc) => doc.id !== documentId));

			if (selectedDocument === documentId) {
				setSelectedDocument(null);
			}

			setActiveSources((current) =>
				current.filter((source) => source.document_id !== documentId),
			);

			setMessages((current) =>
				current.map((message) => ({
					...message,
					sources: message.sources?.filter(
						(source) => source.document_id !== documentId,
					),
				})),
			);
		} catch (error) {
			console.error('Document deletion failed:', error);
			setDeleteError(error.message || 'Unable to delete document.');
		} finally {
			setDeletingDocumentId(null);
		}
	};

	// Handle document details
	const handleViewDetails = async (doc) => {
		setSelectedDocumentDetails({
			...doc,
			loading: true,
		});

		try {
			const details = await getDocumentDetails(doc.id);

			setSelectedDocumentDetails({
				...details,
				loading: false,
			});
		} catch (error) {
			console.error('Unable to retrieve document details:', error);

			setSelectedDocumentDetails({
				...doc,
				loading: false,
				error: 'Unable to retrieve document details.',
			});
		}
	};

	// Select a document as chat filter (and go back to the chat)
	const handleSelectDocument = (documentId) => {
		setSelectedDocument(documentId);

		if (documentId) setActiveNav('Research');
	};

	const handleAskAboutDocument = (documentId) => {
		setSelectedDocument(documentId);
		setActiveNav('Research');
		focusInput();
	};

	// Open PDF in the side panel
	const handleOpenPdf = (documentId, pageNumber = 1) => {
		setActivePdf({
			documentId,
			pageNumber,
			highlightText: null,
		});

		setSelectedDocumentDetails(null);
		setShowSources(true);
	};

	const handleOpenSource = (source) => {
		setActivePdf({
			documentId: source.document_id,
			pageNumber: source.page_number,
			highlightText: source.text,
		});

		setSelectedDocumentDetails(null);
		setShowSources(true);
	};

	// Handle message submission
	const sendMessage = async (event) => {
		event.preventDefault();

		const currentQuestion = question.trim();

		if (!currentQuestion || isAsking) return;

		setQuestion('');
		setChatError(null);
		setIsAsking(true);

		setMessages((current) => [
			...current,
			{
				role: 'user',
				content: currentQuestion,
			},
		]);

		try {
			const response = await askQuestion({
				question: currentQuestion,
				documentId: selectedDocument,
				topK,
			});

			setMessages((current) => [
				...current,
				{
					role: 'assistant',
					content: response.answer,
					sources: response.sources,
				},
			]);

			setActiveSources(response.sources ?? []);
		} catch (error) {
			console.error('Chat request failed:', error);
			setChatError(error.message);

			setMessages((current) => [
				...current,
				{
					role: 'assistant',
					content: `Sorry, something went wrong: ${error.message}`,
				},
			]);
		} finally {
			setIsAsking(false);
		}
	};

	const isResearch = activeNav === 'Research';

	return (
		<div className="app-shell">
			{!sidebarCollapsed && (
				<Sidebar
					documents={documents}
					documentsLoading={documentsLoading}
					documentsError={documentsError}
					selectedDocument={selectedDocument}
					uploadLoading={uploadLoading}
					onUploadDocument={handleUploadDocument}
					onDeleteDocument={handleDeleteDocument}
					setSelectedDocument={handleSelectDocument}
					activeNav={activeNav}
					setActiveNav={setActiveNav}
					onNewResearch={handleNewResearch}
					deletingDocumentId={deletingDocumentId}
					onViewDetails={handleViewDetails}
					onRetryDocuments={() => setReloadKey((key) => key + 1)}
					onCollapse={() => setSidebarCollapsed(true)}
					onOpenSettings={() => setSettingsOpen(true)}
					shortcutLabel={isMac ? '⌘ K' : 'Ctrl K'}
				/>
			)}

			{uploadError && (
				<div className="upload-error">
					{uploadError}
					<button type="button" onClick={() => setUploadError(null)}>
						×
					</button>
				</div>
			)}

			{deleteError && (
				<div className="upload-error">
					{deleteError}
					<button type="button" onClick={() => setDeleteError(null)}>
						×
					</button>
				</div>
			)}

			<main className="main-area">
				<Topbar
					activeNav={activeNav}
					sidebarCollapsed={sidebarCollapsed}
					onExpandSidebar={() => setSidebarCollapsed(false)}
					apiStatus={apiStatus}
					conversations={conversations}
					currentConversationId={conversationId}
					onSelectConversation={handleSelectConversation}
					onDeleteConversation={handleDeleteConversation}
					hasConversation={!isWelcome}
					onExport={handleExportConversation}
					onClearConversation={handleClearConversation}
					showSources={showSources}
					onToggleSources={() => setShowSources((value) => !value)}
					onOpenSettings={() => setSettingsOpen(true)}
				/>

				<div className="workspace-content">
					{isResearch ? (
						<ChatWindow
							messages={messages}
							isWelcome={isWelcome}
							documents={documents}
							selectedDocument={selectedDocument}
							onClearSelectedDocument={() => setSelectedDocument(null)}
							question={question}
							setQuestion={setQuestion}
							onSend={sendMessage}
							isAsking={isAsking}
							onOpenSource={handleOpenSource}
							inputRef={inputRef}
							onAttach={handleUploadDocument}
							uploadLoading={uploadLoading}
						/>
					) : (
						<LibraryView
							documents={documents}
							loading={documentsLoading}
							error={documentsError}
							onRetry={() => setReloadKey((key) => key + 1)}
							onUpload={handleUploadDocument}
							uploadLoading={uploadLoading}
							onOpenPdf={handleOpenPdf}
							onViewDetails={handleViewDetails}
							onAsk={handleAskAboutDocument}
							onDelete={handleDeleteDocument}
							deletingDocumentId={deletingDocumentId}
						/>
					)}

					{activePdf ? (
						<PDFViewer
							key={activePdf.documentId}
							documentId={activePdf.documentId}
							initialPage={activePdf.pageNumber}
							highlightText={activePdf.highlightText}
							onClose={() => setActivePdf(null)}
						/>
					) : (
						isResearch &&
						(showSources ? (
							<SourcePanel
								documents={documents}
								activeSources={activeSources}
								onClose={() => setShowSources(false)}
								onOpenSource={handleOpenSource}
							/>
						) : (
							<button
								className="reopen-sources"
								onClick={() => setShowSources(true)}
								type="button">
								<FileSearch size={16} /> Sources
							</button>
						))
					)}
				</div>
			</main>

			<DocumentDetailsModal
				document={selectedDocumentDetails}
				onClose={() => setSelectedDocumentDetails(null)}
				onOpenPdf={handleOpenPdf}
			/>

			{settingsOpen && (
				<SettingsModal
					settings={{ ...DEFAULT_SETTINGS, ...settings }}
					onChange={(patch) =>
						setSettings((current) => ({ ...current, ...patch }))
					}
					conversationsCount={conversations.length}
					onClearHistory={handleClearHistory}
					onClose={() => setSettingsOpen(false)}
				/>
			)}
		</div>
	);
}

export default App;