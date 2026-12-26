
import { useEffect, useState } from 'react'
import { analyzeWebsite } from './api'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import './Results.css'

function Results({ selectedPage, onRedesign, onBack }) {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!selectedPage?.url) {
      setResult(null)
      setError('Please select a website page first.')
      return
    }

    let cancelled = false

    async function fetchAnalysis() {
      setLoading(true)
      setError('')
      setResult(null)

      try {
        const data = await analyzeWebsite(selectedPage.url)
        if (!cancelled) setResult(data)
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Website analysis failed.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchAnalysis()

    return () => {
      cancelled = true
    }
  }, [selectedPage?.url])

  const scores = result
    ? [
        {
          name: 'Overall UX Score',
          score: result.scores.overall,
          color: '#2563eb',
        },
        {
          name: 'Accessibility',
          score: result.scores.accessibility,
          color: '#e59a28',
        },
        {
          name: 'Content Structure',
          score: result.scores.content_structure,
          color: '#16a36a',
        },
      ]
    : []

  const issues = result?.issues || []
  const recommendations = result?.recommendations || []
  const responsive = result?.metrics?.responsive

  const issueSummary = {
    total: issues.reduce((sum, issue) => sum + (issue.count || 1), 0),

    high: issues
      .filter(issue => issue.severity?.toLowerCase() === 'high')
      .reduce((sum, issue) => sum + (issue.count || 1), 0),

    medium: issues
      .filter(issue => issue.severity?.toLowerCase() === 'medium')
      .reduce((sum, issue) => sum + (issue.count || 1), 0),

    low: issues
      .filter(issue => issue.severity?.toLowerCase() === 'low')
      .reduce((sum, issue) => sum + (issue.count || 1), 0),
  }

  const chartData = [
    { name: 'High', value: issueSummary.high, color: '#dc2626' },
    { name: 'Medium', value: issueSummary.medium, color: '#d97706' },
    { name: 'Low', value: issueSummary.low, color: '#16a34a' },
  ].filter(item => item.value > 0)

  return (
    <div className="results-page">

      {/* Page Heading */}
      <div className="results-heading">
        <div>
          <span className="results-label">WEBSITE ANALYSIS</span>
          <h1>UX Analysis Results</h1>
          <p>
            Review the actual findings and discover ways to improve your website.
          </p>
        </div>

        <button className="results-back" onClick={onBack}>
          ← Website Scanner
        </button>
      </div>

      {/* Selected Website */}
      {selectedPage && (
        <section className="selected-page-card">
          <div className="results-section-heading">
            <div>
              <h2>Selected Website Page</h2>
              <p>Page selected for UX analysis and redesign.</p>
            </div>
            <span className="selected-page-badge">SELECTED</span>
          </div>

          <div className="selected-page-preview">
            <img
              src={selectedPage.screenshot}
              alt={`Screenshot of ${selectedPage.title}`}
            />
          </div>

          <div className="selected-page-info">
            <h3>{selectedPage.title}</h3>
            <a
              href={selectedPage.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {selectedPage.url} ↗
            </a>
          </div>
        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="analysis-status">
          <div className="analysis-loader"></div>
          <h3>Analysing Website...</h3>
          <p>Inspecting page structure and accessibility.</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="analysis-error">
          <h3>Analysis Failed</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      )}

      {result && !loading && (
        <>
          <div className="sample-notice">
            ✓ Actual website analysis completed using rule-based checks.
          </div>

          {/* UX Scores - Three Cards */}
          <section className="score-grid">
            {scores.map(item => (
              <div className="score-card" key={item.name}>
                <p>{item.name}</p>

                <div className="score-number">
                  <strong>{item.score}</strong>
                  <span>/100</span>
                </div>

                <div className="score-track">
                  <div
                    className="score-fill"
                    style={{
                      width: `${item.score}%`,
                      background: item.color,
                    }}
                  />
                </div>

                <span className="score-caption">
                  Calculated score
                </span>
              </div>
            ))}
          </section>

          {/* Dashboard: Left Summary + Right Risk Chart */}
          <div className="results-dashboard-grid">

            <div className="results-dashboard-left">

              {/* Responsive Design */}
              {responsive && (
                <section className="issues-card responsive-card">
                  <div className="results-section-heading">
                    <div>
                      <h2>Responsive Design Analysis</h2>
                      <p>Basic mobile layout inspection.</p>
                    </div>
                    <span className="selected-page-badge">
                      MOBILE TEST
                    </span>
                  </div>

                  <div className="inspection-grid">
                    <div>
                      <strong>{responsive.viewportWidth}px</strong>
                      <span>Viewport Width</span>
                    </div>

                    <div>
                      <strong>{responsive.oversizedImages}</strong>
                      <span>Oversized Images</span>
                    </div>

                    <div>
                      <strong>{responsive.overflowingElements}</strong>
                      <span>Overflowing Elements</span>
                    </div>
                  </div>

                  <div className="responsive-status">
                    <span>
                      {responsive.horizontalOverflow ? '✕' : '✓'}
                    </span>
                    <div>
                      <strong>
                        {responsive.horizontalOverflow
                          ? 'Horizontal overflow detected'
                          : 'No horizontal overflow detected'}
                      </strong>
                      <p>
                        {responsive.horizontalOverflow
                          ? 'Some content extends beyond the mobile screen width.'
                          : 'The page fits within the tested mobile viewport width.'}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* UX Issue Summary */}
              <section className="issues-card issue-summary-card">
                <div className="results-section-heading">
                  <div>
                    <h2>UX Issue Summary</h2>
                    <p>Overview of problems detected.</p>
                  </div>
                </div>

                <div className="issue-summary-grid">
                  <div className="summary-box total">
                    <strong>{issueSummary.total}</strong>
                    <span>Total Issues</span>
                  </div>

                  <div className="summary-box high">
                    <strong>{issueSummary.high}</strong>
                    <span>High Severity</span>
                  </div>

                  <div className="summary-box medium">
                    <strong>{issueSummary.medium}</strong>
                    <span>Medium Severity</span>
                  </div>

                  <div className="summary-box low">
                    <strong>{issueSummary.low}</strong>
                    <span>Low Severity</span>
                  </div>
                </div>
              </section>

            </div>

            {/* Risk Distribution Chart - Right */}
            <section className="issues-card chart-card">
              <div className="results-section-heading">
                <div>
                  <h2>Risk Distribution</h2>
                  <p>Issues grouped by severity.</p>
                </div>
              </div>

              {chartData.length > 0 ? (
                <div className="issue-chart">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={85}
                        innerRadius={52}
                        paddingAngle={3}
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {chartData.map(entry => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="no-issues">
                  No issues available for the chart.
                </p>
              )}
            </section>

          </div>

          {/* Detected Issues */}
          <section className="issues-card">
            <div className="results-section-heading">
              <div>
                <h2>Detected UX Issues</h2>
                <p>Problems identified during website inspection.</p>
              </div>

              <span className="issue-count">
                {issues.length} Issues
              </span>
            </div>

            {issues.length > 0 ? (
              <div className="issues-list">
                {issues.map((issue, index) => (
                  <div
                    className="issue-item"
                    key={`${issue.title}-${index}`}
                  >
                    <div className="issue-number">{index + 1}</div>

                    <div className="issue-details">
                      <h3>{issue.title}</h3>
                      <p>{issue.description}</p>

                      {issue.count > 1 && (
                        <small>Occurrences: {issue.count}</small>
                      )}
                    </div>

                    <span
                      className={`severity ${issue.severity.toLowerCase()}`}
                    >
                      {issue.severity}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-issues">
                No issues were detected by the current analysis rules.
              </p>
            )}
          </section>

          {/* Recommendations */}
          <section className="recommendations-card">
            <div className="results-section-heading">
              <div>
                <h2>Improvement Recommendations</h2>
                <p>Suggestions based on detected website issues.</p>
              </div>
              <span className="recommendation-icon">✧</span>
            </div>

            {recommendations.length > 0 ? (
              <div className="recommendation-list">
                {recommendations.map((item, index) => (
                  <div className="recommendation-item" key={index}>
                    <span>✓</span>
                    <p>{item}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-issues">
                No recommendations are currently required.
              </p>
            )}

            <button className="redesign-button" onClick={onRedesign}>
              Redesign Website →
            </button>
          </section>

          {/* Website Inspection Details */}
          <section className="issues-card analysis-details">
            <div className="results-section-heading">
              <div>
                <h2>Website Inspection Details</h2>
                <p>Information collected from the selected webpage.</p>
              </div>
            </div>

            <div className="inspection-grid">
              <div>
                <strong>{result.metrics.imageCount}</strong>
                <span>Images</span>
              </div>

              <div>
                <strong>{result.metrics.linkCount}</strong>
                <span>Links</span>
              </div>

              <div>
                <strong>{result.metrics.buttonCount}</strong>
                <span>Buttons</span>
              </div>

              <div>
                <strong>{result.metrics.headingCount}</strong>
                <span>Headings</span>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default Results
