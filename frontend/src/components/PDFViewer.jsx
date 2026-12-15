import { useEffect, useRef, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

import { getDocumentFileUrl } from '../services/api'

import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

function PDFViewer({ documentId, initialPage = 1, onClose }) {
  const [numPages, setNumPages] = useState(null)
  const [pageNumber, setPageNumber] = useState(initialPage)
  const [zoom, setZoom] = useState(1)
  const [pageWidth, setPageWidth] = useState(null)
  const [panelWidth, setPanelWidth] = useState(380)
  const [error, setError] = useState(null)

  const contentRef = useRef(null)
  const dragRef = useRef(null)

  const pdfUrl = getDocumentFileUrl(documentId).split('#')[0]

  // Misura lo spazio disponibile per adattare automaticamente il PDF.
  useEffect(() => {
    const container = contentRef.current

    if (!container) return

    const resizeObserver = new ResizeObserver((entries) => {
      const availableWidth = entries[0].contentRect.width
      setPageWidth(Math.max(200, availableWidth - 16))
    })

    resizeObserver.observe(container)

    return () => resizeObserver.disconnect()
  }, [])

  const handleResizeStart = (event) => {
    event.preventDefault()

    dragRef.current = {
      startX: event.clientX,
      startWidth: panelWidth,
    }

    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handleResizeMove = (event) => {
    if (!dragRef.current) return

    const workspaceWidth =
      event.currentTarget.parentElement?.parentElement?.clientWidth || 1200

    const maxWidth = Math.min(900, workspaceWidth * 0.65)
    const minWidth = 300

    const delta = dragRef.current.startX - event.clientX
    const newWidth = dragRef.current.startWidth + delta

    setPanelWidth(Math.min(maxWidth, Math.max(minWidth, newWidth)))
  }

  const handleResizeEnd = (event) => {
    dragRef.current = null

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const goToPage = (nextPage) => {
    const page = Math.max(1, Math.min(numPages || 1, nextPage))

    setPageNumber(page)

    document.getElementById(`pdf-page-${page}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  return (
    <aside
      className="pdf-viewer"
      style={{
        width: `${panelWidth}px`,
        flex: `0 0 ${panelWidth}px`,
      }}
    >
      <div
        className="pdf-viewer-resize-handle"
        onPointerDown={handleResizeStart}
        onPointerMove={handleResizeMove}
        onPointerUp={handleResizeEnd}
        onPointerCancel={handleResizeEnd}
        title="Trascina per ridimensionare il pannello"
      />

      <header className="pdf-viewer-header">
        <div className="pdf-viewer-heading">
          <h3>Document viewer</h3>
          <span>
            {numPages ? `${numPages} pages` : 'Loading document...'}
          </span>
        </div>

        <button
          className="icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close PDF viewer"
        >
          <X size={18} />
        </button>
      </header>

      <div className="pdf-viewer-content" ref={contentRef}>
        {error ? (
          <p>Unable to load this PDF: {error}</p>
        ) : (
          <Document
            file={pdfUrl}
            onLoadSuccess={({ numPages }) => {
              setNumPages(numPages)
              setError(null)
            }}
            onLoadError={(error) => setError(error.message)}
            loading={<p>Loading PDF...</p>}
          >
            {Array.from(new Array(numPages || 0), (_, index) => (
              <div
                className="pdf-page-wrapper"
                id={`pdf-page-${index + 1}`}
                key={`page_${index + 1}`}
              >
                <Page
                  pageNumber={index + 1}
                  width={pageWidth || undefined}
                  scale={zoom}
                  renderTextLayer
                  renderAnnotationLayer
                />
              </div>
            ))}
          </Document>
        )}
      </div>

      <footer className="pdf-viewer-navigation">
        <div className="pdf-zoom-controls">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.5, value - 0.1))}
            disabled={zoom <= 0.5}
            title="Zoom out"
          >
            <ZoomOut size={15} />
          </button>

          <span>{Math.round(zoom * 100)}%</span>

          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(2, value + 0.1))}
            disabled={zoom >= 2}
            title="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
        </div>

        <div className="pdf-page-controls">
          <button
            type="button"
            onClick={() => goToPage(pageNumber - 1)}
            disabled={pageNumber <= 1}
          >
            <ChevronLeft size={16} />
          </button>

          <span>{pageNumber} / {numPages || '—'}</span>

          <button
            type="button"
            onClick={() => goToPage(pageNumber + 1)}
            disabled={!numPages || pageNumber >= numPages}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </footer>
    </aside>
  )
}

export default PDFViewer