import { checkBackend } from './api'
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
  const testBackend = async () => {
  try {
    const result = await checkBackend()
    alert("Backend Connected: " + result.status)
  } catch {
    alert("Backend connection failed")
  }
}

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
      setError('')
      setActivePage('Analyze Website')
    } catch {
      setError('Please enter a valid website URL.')
    }
  }

  return (
    <div className="app-container">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⌗</div>
          <h2>UX Analyzer</h2>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p>ⓘ &nbsp; Help</p>
          <div className="version">
            <span>UX Analyzer</span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <span>Workspace</span>
            <span className="slash">/</span>
            <strong>{activePage}</strong>
          </div>

          <span className="demo-badge">DEMO WORKSPACE</span>
        </header>

        {activePage === 'Dashboard' ? (

          <div className="dashboard">
            <button onClick={testBackend}>
  Test Backend Connection
</button>

            <section className="welcome-banner">
              <div className="welcome-text">
                <span className="eyebrow">WELCOME TO UX ANALYZER</span>
                <h1>Improve Your<br />Website Experience</h1>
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
                <div className="url-input">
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
                </div>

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

          <Scanner
            url={url}
            onBack={() => setActivePage('Dashboard')}
            onViewResults={() => setActivePage('Analysis Results')}
          />

        ) : activePage === 'Analysis Results' ? (

          <Results
            onBack={() => setActivePage('Dashboard')}
            onRedesign={() => setActivePage('Redesign')}
          />

               ) : activePage === 'Redesign' ? (

          <Redesign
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

          <Editor
            design={selectedDesign}
            onBack={() => setActivePage('Redesign')}
          />

        ) : (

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
