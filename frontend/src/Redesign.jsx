
import './Redesign.css'

function Redesign({ selectedPage, onSelect, onBack }) {
  const designs = [
    {
      id: 'minimal',
      name: 'Modern Minimal',
      description:
        'A clean and professional design with simple typography, balanced spacing and a minimal colour palette.',
      tag: 'CLEAN & PROFESSIONAL',
      className: 'minimal-preview',
    },
    {
      id: 'creative',
      name: 'Modern Creative',
      description:
        'A bold and expressive design with vibrant colours, strong visual hierarchy and modern layouts.',
      tag: 'BOLD & CREATIVE',
      className: 'creative-preview',
    },
  ]

  return (
    <div className="redesign-page">

      <div className="redesign-heading">
        <div>
          <span className="redesign-label">WEBSITE REDESIGN</span>
          <h1>Choose Your Design</h1>
          <p>
            Select a design direction to customize your website.
          </p>
        </div>

        <button className="redesign-back" onClick={onBack}>
          ← Analysis Results
        </button>
      </div>

      {/* AI Template Banner */}
      <div className="ai-template-banner">
        <div>
          <span>✧ AI POWERED REDESIGN</span>
          <h2>Want a smarter website design?</h2>
          <p>
            Generate a fresh template based on your website UX analysis.
          </p>
        </div>

        <button
          className="ai-template-button"
          onClick={() => alert('AI Template Generation - Coming Soon!')}
        >
          ✧ Get AI Template →
        </button>
      </div>

      <div className="design-info">
        <span>✧</span>
        <p>
          Explore two predefined redesign concepts.
          You can customize colours, fonts and spacing in the next step.
        </p>
      </div>

      <div className="design-grid">
        {designs.map((design) => (
          <div className="design-card" key={design.id}>

            <div className={`design-preview ${design.className}`}>

              <div className="mock-browser">
                <span>● ● ●</span>
                <span>yourwebsite.com</span>
              </div>

              {design.id === 'minimal' ? (
                <div className="mock-minimal">
                  <div className="mock-nav">
                    <strong>Brand.</strong>
                    <span>Home&nbsp;&nbsp; About&nbsp;&nbsp; Contact</span>
                  </div>

                  <div className="mock-minimal-content">
                    <span>WELCOME TO OUR WEBSITE</span>
                    <h2>Build Something<br />Amazing.</h2>
                    <p>
                      Simple solutions for a better digital experience.
                    </p>
                    <button>Get Started</button>
                  </div>

                  <div className="mock-minimal-footer">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              ) : (
                <div className="mock-creative">
                  <div className="mock-nav">
                    <strong>CREATIVE.</strong>
                    <span>Home&nbsp;&nbsp; Explore</span>
                  </div>

                  <div className="mock-creative-content">
                    <span>THINK DIFFERENT</span>
                    <h2>Make Your<br />Ideas Stand Out.</h2>
                    <p>
                      Discover a fresh and creative digital experience.
                    </p>
                    <button>Explore Now →</button>
                  </div>

                  <div className="creative-shape shape-one"></div>
                  <div className="creative-shape shape-two"></div>
                </div>
              )}

            </div>

            <div className="design-details">
              <div className="design-tag">{design.tag}</div>
              <h2>{design.name}</h2>
              <p>{design.description}</p>

              <button
                className="select-design-button"
                onClick={() => onSelect(design.id)}
              >
                Select Design →
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  )
}

export default Redesign
