import { useState, useEffect } from 'react';
import { Clock3, MoreHorizontal, FileSearch } from 'lucide-react';

import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import SourcePanel from './components/SourcePanel';
import PDFViewer from './components/PDFViewer';

import {
	getDocuments,
	getDocumentDetails,
	uploadDocument,
	deleteDocument,
	askQuestion,
} from './services/api';

import './App.css';
import DocumentDetailsModal from './components/DocumentDetailsModal';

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
	// Document management
	const [documents, setDocuments] = useState([]);
	const [documentsLoading, setDocumentsLoading] = useState(true);
	const [documentsError, setDocumentsError] = useState(null);

	const [uploadLoading, setUploadLoading] = useState(false);
	const [uploadError, setUploadError] = useState(null);

	// Workspace state
	const [selectedDocument, setSelectedDocument] = useState(null);
	const [selectedDocumentDetails, setSelectedDocumentDetails] = useState(null);
	const [messages, setMessages] = useState(initialMessages);
	const [question, setQuestion] = useState('');
	const [activeNav, setActiveNav] = useState('Research');
	const [showSources, setShowSources] = useState(true);
	const [activePdf, setActivePdf] = useState(null);
	const [activeSources, setActiveSources] = useState([]);

	// Chat state
	const [isAsking, setIsAsking] = useState(false);
	const [chatError, setChatError] = useState(null);

	const [deletingDocumentId, setDeletingDocumentId] = useState(null);
	const [deleteError, setDeleteError] = useState(null);

	const [detailsLoading, setDetailsLoading] = useState(false);
	const [reloadKey, setReloadKey] = useState(0);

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
		const document = documents.find((doc) => doc.id === documentId);

		if (!document || deletingDocumentId) return;

		const confirmed = window.confirm(
			`Are you sure you want to delete "${document.name}"?\n\nThis will permanently remove the PDF and its indexed content.`,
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
	// Handle document details
	const handleViewDetails = async (document) => {
		setSelectedDocumentDetails({
			...document,
			loading: true,
		});

		setDetailsLoading(true);

		try {
			const details = await getDocumentDetails(document.id);

			setSelectedDocumentDetails({
				...details,
				loading: false,
			});
		} catch (error) {
			console.error('Unable to retrieve document details:', error);

			setSelectedDocumentDetails({
				...document,
				loading: false,
				error: 'Unable to retrieve document details.',
			});
		} finally {
			setDetailsLoading(false);
		}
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
		console.log('SOURCE CLICK:', source);

		setActivePdf({
			documentId: source.document_id,
			pageNumber: source.page_number,
			highlightText: source.text,
		});

		setSelectedDocumentDetails(null);
		setShowSources(true);
	};
	// Close PDF viewer
	const handleClosePdf = () => {
		setActivePdf(null);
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
				topK: 5,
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

	// Start a new research conversation
	const handleNewResearch = () => {
		setMessages(initialMessages);
		setActiveSources([]);
		setSelectedDocument(null);
		setQuestion('');
		setChatError(null);
	};

	return (
		<div className="app-shell">
			<Sidebar
				documents={documents}
				documentsLoading={documentsLoading}
				documentsError={documentsError}
				selectedDocument={selectedDocument}
				uploadLoading={uploadLoading}
				onUploadDocument={handleUploadDocument}
				onDeleteDocument={handleDeleteDocument}
				setSelectedDocument={setSelectedDocument}
				activeNav={activeNav}
				setActiveNav={setActiveNav}
				onNewResearch={handleNewResearch}
				deletingDocumentId={deletingDocumentId}
				onViewDetails={handleViewDetails}
				onRetryDocuments={() => setReloadKey((key) => key + 1)}
			/>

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

						<button className="icon-button" type="button">
							<Clock3 size={17} />
						</button>

						<button className="icon-button" type="button">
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
						isAsking={isAsking}
						onOpenSource={handleOpenSource}
					/>

					{activePdf ? (
						<PDFViewer
							documentId={activePdf.documentId}
							initialPage={activePdf.pageNumber}
							highlightText={activePdf.highlightText}
							onClose={handleClosePdf}
						/>
					) : showSources ? (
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
					)}
				</div>
			</main>

			<DocumentDetailsModal
				document={selectedDocumentDetails}
				onClose={() => setSelectedDocumentDetails(null)}
				onOpenPdf={handleOpenPdf}
			/>
		</div>
	);
}

export default App;