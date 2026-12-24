
import { useState } from 'react'
import './Scanner.css'

function Scanner({ url, onViewResults, onBack }) {
  const [scanning, setScanning] = useState(false)
  const [completed, setCompleted] = useState(false)

  function startScan() {
    setScanning(true)
    setCompleted(false)

    // Temporary demo scanning animation.
    // Real website scanning will be connected to FastAPI later.
    setTimeout(() => {
      setScanning(false)
      setCompleted(true)
    }, 2500)
  }

  return (
    <div className="scanner-page">
      <div className="scanner-heading">
        <div>
          <span className="scanner-label">WEBSITE ANALYSIS</span>
          <h1>Website Scanner</h1>
          <p>Capture your website and prepare it for UX analysis.</p>
        </div>
        <button className="scanner-back" onClick={onBack}>
          ← Dashboard
        </button>
      </div>

      <div className="scanner-url-card">
        <span>WEBSITE URL</span>
        <h3>↗ &nbsp; {url}</h3>
        <span className="connection-status">
          ● Public URL submitted
        </span>
      </div>

      <div className="scanner-content">
        <div className="screenshot-card">
          <div className="card-heading">
            <h2>Website Preview</h2>
            <span>LIVE PREVIEW</span>
          </div>

          <div className="website-preview">
            <div className="preview-browser">
              <span>● ● ●</span>
              <div>{url}</div>
            </div>
            <div className="preview-placeholder">
              <div className="preview-symbol">▣</div>
              <h2>Website Screenshot</h2>
              <p>
                Your website screenshot will appear here
                after scanning.
              </p>
            </div>
          </div>

          <button
            className="start-scan-button"
            onClick={startScan}
            disabled={scanning}
          >
            {scanning ? 'Scanning Website...' : 'Start Website Scan →'}
          </button>
        </div>

        <div className="progress-card">
          <h2>Scanning Progress</h2>
          <p>Track the progress of your website analysis.</p>

          <div className="scan-steps">
            <div className="scan-step">
              <span className="scan-step-icon">
                {scanning || completed ? '✓' : '1'}
              </span>
              <div>
                <h4>Connecting to Website</h4>
                <p>Checking website availability</p>
              </div>
            </div>

            <div className="scan-step">
              <span className="scan-step-icon">
                {completed ? '✓' : '2'}
              </span>
              <div>
                <h4>Capturing Screenshot</h4>
                <p>Preparing website preview</p>
              </div>
            </div>

            <div className="scan-step">
              <span className="scan-step-icon">
                {completed ? '✓' : '3'}
              </span>
              <div>
                <h4>Analyzing UX</h4>
                <p>Checking website design and usability</p>
              </div>
            </div>
          </div>

          {scanning && (
            <p className="scanning-message">
              Please wait. Your demo scan is in progress...
            </p>
          )}

          {completed && (
            <p className="completed-message">
              ✓ Demo scan completed successfully!
            </p>
          )}

          <button
            className="results-button"
            onClick={onViewResults}
            disabled={!completed}
          >
            View Analysis Results →
          </button>
        </div>
      </div>
    </div>
  )
}

export default Scanner
