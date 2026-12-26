
import { useState, useEffect } from 'react'
import { scanWebsite } from './api'
import './Scanner.css'

function Scanner({
  url,
  selectedPage,
  onSelectPage,
  onViewResults,
  onBack,
  pages,
  setPages,
  skippedPages,
  setSkippedPages
}) {
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')
  const [previewPage, setPreviewPage] = useState(null)
  const [progress, setProgress] = useState(0)

  const scanSteps = [
    'Connecting to website...',
    'Discovering website pages...',
    'Capturing website screenshots...',
    'Inspecting page structure...',
    'Preparing UX analysis...'
  ]

  const currentStep = Math.min(
    Math.floor(progress / 20),
    scanSteps.length - 1
  )

  useEffect(() => {
    if (!scanning) return

    const interval = setInterval(() => {
      setProgress(previous => Math.min(previous + 1, 90))
    }, 350)

    return () => clearInterval(interval)
  }, [scanning])

  async function startScan() {
    setScanning(true)
    setProgress(0)
    setError('')
    setPages([])
    setSkippedPages(0)
    onSelectPage(null)

    try {
      const result = await scanWebsite(url)

      if (!result.pages || result.pages.length === 0) {
        throw new Error('No website pages could be captured.')
      }

      setProgress(100)
      setPages(result.pages)
      setSkippedPages(result.skipped_pages || 0)

    } catch (err) {
      setError(err.message || 'Website scanning failed.')
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="scanner-page">

      {/* HEADER */}
      <div className="scanner-heading">
        <div>
          <span className="scanner-label">WEBSITE ANALYSIS</span>
          <h1>Website Scanner</h1>
          <p>Capture your website and select a page for UX analysis.</p>
        </div>

        <button
          className="scanner-back"
          onClick={onBack}
          disabled={scanning}
        >
          ← Dashboard
        </button>
      </div>

      {/* URL CARD */}
      <div className="scanner-url-card">
        <span>WEBSITE URL</span>
        <h3>↗ &nbsp; {url}</h3>

        <span className="connection-status">
          ● Public URL submitted
        </span>
      </div>

      {/* SCREENSHOT CARD */}
      <div className="screenshot-card">

        <div className="card-heading">
          <h2>Website Pages</h2>

          <span>
            {pages.length > 0
              ? `${pages.length} PAGES CAPTURED`
              : 'SCREENSHOT GALLERY'}
          </span>
        </div>

        {/* INITIAL STATE */}
        {pages.length === 0 && !scanning && !error && (
          <div className="preview-placeholder">
            <div className="preview-symbol">▣</div>

            <h2>Ready to Scan</h2>

            <p>
              Start scanning to discover and capture website pages.
            </p>
          </div>
        )}

        {/* SCANNING ANIMATION */}
        {scanning && (
          <div className="scan-loading-panel">

            <div className="scan-animation">
              <div className="scan-ring scan-ring-one"></div>
              <div className="scan-ring scan-ring-two"></div>
              <div className="scan-center-icon">⌗</div>
              <div className="scan-beam"></div>
            </div>

            <span className="scan-loading-label">
              LIVE WEBSITE SCANNING
            </span>

            <h2>Analyzing Your Website</h2>

            <p className="scan-status-text">
              {scanSteps[currentStep]}
            </p>

            <div className="scan-progress-container">
              <div className="scan-progress-info">
                <span>Scanning progress</span>
                <span>{progress}%</span>
              </div>

              <div className="scan-progress-track">
                <div
                  className="scan-progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="scan-step-list">
              {scanSteps.map((step, index) => (
                <div
                  key={step}
                  className={`scan-step ${
                    index < currentStep
                      ? 'completed'
                      : index === currentStep
                        ? 'current'
                        : ''
                  }`}
                >
                  <span className="scan-step-icon">
                    {index < currentStep
                      ? '✓'
                      : index === currentStep
                        ? '◌'
                        : '○'}
                  </span>

                  <span>{step}</span>
                </div>
              ))}
            </div>

            <p className="scan-wait-message">
              Please wait while we capture your website pages.
            </p>

          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="scanner-error">
            <strong>Scan failed</strong>
            <p>{error}</p>
          </div>
        )}

        {/* PAGE GALLERY */}
        {pages.length > 0 && (
          <>
            <p className="gallery-instruction">
              Select one page that you want to analyze and redesign.
            </p>

            <div className="page-gallery">
              {pages.map((page, index) => (
                <button
                  type="button"
                  key={page.url}
                  className={`page-card ${
                    selectedPage?.url === page.url ? 'selected' : ''
                  }`}
                  onClick={() => onSelectPage(page)}
                >
                  <div className="page-image-container">

                    <img
                      src={page.screenshot}
                      alt={`Screenshot of ${page.title}`}
                      className="page-screenshot"
                      onClick={(e) => {
                        e.stopPropagation()
                        setPreviewPage(page)
                      }}
                      title="Click to view full screenshot"
                    />

                    {selectedPage?.url === page.url && (
                      <span className="page-selected-badge">
                        ✓ Selected
                      </span>
                    )}

                  </div>

                  <div className="page-card-details">
                    <span className="page-number">
                      PAGE {index + 1}
                    </span>

                    <h3>{page.title}</h3>
                    <p>{page.url}</p>
                  </div>
                </button>
              ))}
            </div>

            {skippedPages > 0 && (
              <p className="skipped-pages-message">
                {skippedPages} additional page(s) could not be captured.
              </p>
            )}

            <button
              className="results-button"
              onClick={onViewResults}
              disabled={!selectedPage}
            >
              {selectedPage
                ? 'Analyze Selected Page →'
                : 'Select a Page to Continue'}
            </button>
          </>
        )}

        {/* START SCAN BUTTON */}
        {!scanning && (
          <button
            className="start-scan-button"
            onClick={startScan}
          >
            {pages.length > 0
              ? 'Scan Website Again'
              : 'Start Website Scan →'}
          </button>
        )}

      </div>

      {/* SUCCESS MESSAGE */}
      {pages.length > 0 && (
        <div className="scan-complete-message">
          ✓ Website scan completed successfully.
          Select a page above to continue.
        </div>
      )}

      {/* SCREENSHOT MODAL */}
      {previewPage && (
        <div
          className="screenshot-modal"
          onClick={() => setPreviewPage(null)}
        >
          <div
            className="screenshot-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="screenshot-modal-header">
              <h3>{previewPage.title}</h3>

              <button onClick={() => setPreviewPage(null)}>
                ✕
              </button>
            </div>

            <p>{previewPage.url}</p>

            <div className="full-screenshot-container">
              <img
                src={previewPage.screenshot}
                alt={`Full screenshot of ${previewPage.title}`}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Scanner
