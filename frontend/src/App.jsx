
import { useState } from 'react'
import Scanner from './Scanner'
import Results from './Results'
import Redesign from './Redesign'
import Editor from './Editor'
import './App.css'

function App() {
  const [url, setUrl] = useState('')
  const [activePage, setActivePage] = useState('Dashboard')
  const [error, setError] = useState('')
  const [selectedDesign, setSelectedDesign] = useState('minimal')
  const [selectedPage, setSelectedPage] = useState(null)
  const [scannedPages, setScannedPages] = useState([])
  const [skippedPages, setSkippedPages] = useState(0)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const navigation = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Analyze Website', icon: '⌗' },
    { name: 'Analysis Results', icon: '⌁' },
    { name: 'Redesign', icon: '◈' },
  ]

  function analyzeWebsite() {
    if (!url.trim()) {
      setError('Please enter a website URL.')
      return
    }

    let websiteUrl = url.trim()

    if (!/^https?:\/\//i.test(websiteUrl)) {
      websiteUrl = 'https://' + websiteUrl
    }

    try {
      const parsedUrl = new URL(websiteUrl)

      if (
        !['http:', 'https:'].includes(parsedUrl.protocol) ||
        !parsedUrl.hostname.includes('.')
      ) {
        throw new Error()
      }

      setUrl(websiteUrl)
      setScannedPages([])
      setSkippedPages(0)
      setSelectedPage(null)
      setError('')
      setActivePage('Analyze Website')
    } catch {
      setError('Please enter a valid website URL.')
    }
  }

  return (
    <div className={`app-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">⌗</div>

          <h2>UX Analyzer</h2>

          <button
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Minimize sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Minimize sidebar'}
          >
            {sidebarCollapsed ? '»' : '«'}
          </button>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              title={sidebarCollapsed ? item.name : ''}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => {
                if (item.name === 'Analysis Results' && !selectedPage) {
                  return
                }

                if (item.name === 'Redesign' && !selectedPage) {
                  return
                }

                setActivePage(item.name)
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.name}</span>
            </button>
          ))}
        </nav>

        {/* UPLOAD SCREENSHOT NAVIGATION */}
        <button
          className={`nav-item sidebar-upload-button ${
            activePage === 'Upload Screenshot' ? 'active' : ''
          }`}
          title="Upload Screenshot"
          onClick={() => setActivePage('Upload Screenshot')}
        >
          <span className="nav-icon">⇧</span>
          <span className="nav-label">Upload Screenshot</span>
        </button>

        <div className="sidebar-bottom">
          <p>ⓘ &nbsp; <span>Help</span></p>

          <div className="version">
            <span>UX Analyzer</span>
            <span>v1.0</span>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <span>Workspace</span>
            <span className="slash">/</span>
            <strong>{activePage}</strong>
          </div>

          <span className="demo-badge">DEMO WORKSPACE</span>
        </header>

        {/* DASHBOARD */}
        {activePage === 'Dashboard' ? (

          <div className="dashboard">

            <section className="welcome-banner">
              <div className="welcome-text">
                <span className="eyebrow">WELCOME TO UX ANALYZER</span>

                <h1>
                  Improve Your<br />
                  Website Experience
                </h1>

                <p>
                  Analyze your website and discover opportunities
                  to improve its user experience.
                </p>
              </div>

              <div className="welcome-art">
                <div className="art-window">
                  <div className="art-chart">⌁</div>

                  <div className="art-lines">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>

                  <div className="art-check">✓</div>
                </div>
              </div>
            </section>

            <section className="url-card">
              <label htmlFor="website-url">Enter Website URL</label>

              <div className="url-input-row">
               <label className="url-input" htmlFor="website-url">
                  <span>↗</span>

                  <input
                    id="website-url"
                    type="text"
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value)
                      setError('')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') analyzeWebsite()
                    }}
                  />
                </label>

                <button
                  className="analyze-button"
                  onClick={analyzeWebsite}
                >
                  Analyze Website <span>→</span>
                </button>
              </div>

              {error ? (
                <p className="error-message">{error}</p>
              ) : (
                <p className="url-hint">
                  ⓘ &nbsp; Enter a public website address.
                  For this demo: &nbsp;

                  <button onClick={() => setUrl('https://example.com')}>
                    Use sample URL
                  </button>

                  <button onClick={() => setUrl('invalid-url')}>
                    Use invalid URL
                  </button>
                </p>
              )}
            </section>

            <section className="features-section">
              <h2>What you can do</h2>

              <div className="feature-grid">

                <div className="feature-card">
                  <div className="feature-icon">⌗</div>
                  <h3>UX Analysis</h3>
                  <p>
                    See where usability, accessibility, and visual
                    design fall short.
                  </p>
                </div>

                <div className="feature-card">
                  <div className="feature-icon">✧</div>
                  <h3>Smart Recommendations</h3>
                  <p>
                    Get prioritized fixes you can put into practice.
                  </p>
                </div>

                <div className="feature-card">
                  <div className="feature-icon">▣</div>
                  <h3>Website Redesign</h3>
                  <p>
                    Explore and customize two refreshed design
                    directions.
                  </p>
                </div>

              </div>
            </section>

            <section className="how-section">
              <h2>How it works</h2>

              <div className="steps-card">

                <div className="step">
                  <span className="step-number">01</span>
                  <div>
                    <h4>Submit a URL</h4>
                    <p>Start with a public page.</p>
                  </div>
                </div>

                <div className="step">
                  <span className="step-number">02</span>
                  <div>
                    <h4>Review your findings</h4>
                    <p>See scores and recommended fixes.</p>
                  </div>
                </div>

                <div className="step">
                  <span className="step-number">03</span>
                  <div>
                    <h4>Explore a redesign</h4>
                    <p>Compare and customize a direction.</p>
                  </div>
                </div>

              </div>
            </section>

          </div>

        ) : activePage === 'Analyze Website' ? (

          /* WEBSITE SCANNER */
          <Scanner
            url={url}
            selectedPage={selectedPage}
            pages={scannedPages}
            setPages={setScannedPages}
            skippedPages={skippedPages}
            setSkippedPages={setSkippedPages}
            onSelectPage={setSelectedPage}
            onBack={() => setActivePage('Dashboard')}
            onViewResults={() => {
              if (selectedPage) {
                setActivePage('Analysis Results')
              }
            }}
          />

        ) : activePage === 'Analysis Results' ? (

          /* ANALYSIS RESULTS */
          <Results
            selectedPage={selectedPage}
            onBack={() => setActivePage('Analyze Website')}
            onRedesign={() => setActivePage('Redesign')}
          />

        ) : activePage === 'Redesign' ? (

          /* REDESIGN TEMPLATES */
          <Redesign
            selectedPage={selectedPage}
            onBack={() => setActivePage('Analysis Results')}
            onSelect={(design) => {
              setSelectedDesign(
                typeof design === 'string'
                  ? design
                  : design?.name || design?.id || 'minimal'
              )

              setActivePage('Redesign Editor')
            }}
          />

        ) : activePage === 'Redesign Editor' ? (

          /* REDESIGN EDITOR */
          <Editor
            design={selectedDesign}
            selectedPage={selectedPage}
            onBack={() => setActivePage('Redesign')}
          />

        ) : activePage === 'Upload Screenshot' ? (

          /* UPLOAD SCREENSHOT PAGE */
          <div className="upload-page">

            <div className="upload-page-heading">
              <span className="eyebrow">WEBSITE ANALYSIS</span>

              <h1>Upload Screenshot</h1>

              <p>
                Upload a screenshot of your website to begin UX analysis.
              </p>
            </div>

            <div className="upload-card">

              <div className="upload-dropzone">

                <div className="upload-large-icon">
                  ⇧
                </div>

                <h2>Upload your website screenshot</h2>

                <p>
                  Drag and drop your screenshot here, or browse
                  files from your computer.
                </p>

                <button
                  className="upload-browse-button"
                  disabled
                >
                  Browse Files
                </button>

                <span className="upload-formats">
                  Supported formats: PNG, JPG, JPEG, WebP
                </span>

              </div>

            </div>

          </div>

        ) : (

          /* OTHER PAGES */
          <div className="placeholder-page">
            <h1>{activePage}</h1>

            <p>This section will be developed in the next step.</p>

            <button onClick={() => setActivePage('Dashboard')}>
              Back to Dashboard
            </button>
          </div>

        )}

      </main>
    </div>
  )
}

export default App
