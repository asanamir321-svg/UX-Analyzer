
import './Results.css'

function Results({ onRedesign, onBack }) {
  const scores = [
    { name: 'Overall UX Score', score: 72, color: '#2563eb' },
    { name: 'Accessibility', score: 68, color: '#e59a28' },
    { name: 'Visual Design', score: 75, color: '#16a36a' },
  ]

  const issues = [
    {
      title: 'Poor Colour Contrast',
      description: 'Some text may be difficult to read against its background.',
      severity: 'High',
    },
    {
      title: 'Small Button Sizes',
      description: 'Some buttons may be difficult to tap or interact with.',
      severity: 'High',
    },
    {
      title: 'Inconsistent Spacing',
      description: 'Spacing between sections and elements is not consistent.',
      severity: 'Medium',
    },
    {
      title: 'Weak Visual Hierarchy',
      description: 'Important content could be more visually prominent.',
      severity: 'Low',
    },
  ]

  const recommendations = [
    'Use stronger colour contrast for better readability.',
    'Increase button sizes and clickable areas.',
    'Maintain consistent spacing throughout the website.',
    'Improve heading sizes and content hierarchy.',
  ]

  return (
    <div className="results-page">

      <div className="results-heading">
        <div>
          <span className="results-label">WEBSITE ANALYSIS</span>
          <h1>UX Analysis Results</h1>
          <p>Review the UX findings and discover ways to improve your website.</p>
        </div>

        <button className="results-back" onClick={onBack}>
          ← Dashboard
        </button>
      </div>

      <div className="sample-notice">
        ℹ These are illustrative demo scores, not results from a real UX scan.
      </div>

      <section className="score-grid">
        {scores.map((item) => (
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
            <span className="score-caption">Demo score</span>
          </div>
        ))}
      </section>

      <section className="issues-card">
        <div className="results-section-heading">
          <div>
            <h2>Detected UX Issues</h2>
            <p>Example usability issues for demonstration.</p>
          </div>
          <span className="issue-count">4 Issues</span>
        </div>

        <div className="issues-list">
          {issues.map((issue, index) => (
            <div className="issue-item" key={issue.title}>
              <div className="issue-number">{index + 1}</div>

              <div className="issue-details">
                <h3>{issue.title}</h3>
                <p>{issue.description}</p>
              </div>

              <span className={`severity ${issue.severity.toLowerCase()}`}>
                {issue.severity}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="recommendations-card">
        <div className="results-section-heading">
          <div>
            <h2>Improvement Recommendations</h2>
            <p>Suggested actions to improve user experience.</p>
          </div>
          <span className="recommendation-icon">✧</span>
        </div>

        <div className="recommendation-list">
          {recommendations.map((item, index) => (
            <div className="recommendation-item" key={index}>
              <span>✓</span>
              <p>{item}</p>
            </div>
          ))}
        </div>

        <button className="redesign-button" onClick={onRedesign}>
          Redesign Website →
        </button>
      </section>

    </div>
  )
}

export default Results
