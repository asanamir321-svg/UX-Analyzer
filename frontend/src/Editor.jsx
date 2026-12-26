
import { useMemo, useState, useRef } from 'react'
import { Rnd } from 'react-rnd'
import html2canvas from 'html2canvas'
import './Editor.css'

const makeId = () =>
  `element-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

function Editor({ design, selectedPage, onBack }) {
  const creative = String(design).toLowerCase().includes('creative')

  const initialItems = useMemo(() => [
    { id: 'brand', type: 'text', text: 'BrandName', x: 55, y: 28, w: 170, h: 42, fontSize: 22, bold: true },
    { id: 'home', type: 'text', text: 'Home', x: 650, y: 34, w: 65, h: 34, fontSize: 15 },
    { id: 'about', type: 'text', text: 'About', x: 730, y: 34, w: 65, h: 34, fontSize: 15 },
    { id: 'contact', type: 'text', text: 'Contact', x: 810, y: 34, w: 75, h: 34, fontSize: 15 },
    { id: 'eyebrow', type: 'text', text: 'WELCOME TO OUR WEBSITE', x: 90, y: 155, w: 300, h: 30, fontSize: 13, color: creative ? '#A78BFA' : '#2563EB', bold: true },
    { id: 'hero-title', type: 'heading', text: 'Build Something Amazing', x: 85, y: 195, w: 610, h: 100, fontSize: 46, bold: true },
    { id: 'hero-desc', type: 'paragraph', text: 'Create better experiences with a modern and simple website design.', x: 90, y: 310, w: 520, h: 65, fontSize: 18, color: '#64748B' },
    { id: 'hero-button', type: 'button', text: 'Get Started', x: 90, y: 405, w: 155, h: 52, fontSize: 16 },
    { id: 'features-title', type: 'heading', text: 'What We Offer', x: 90, y: 555, w: 400, h: 55, fontSize: 30, bold: true },
    { id: 'feature-1', type: 'card', text: 'Simple Design\nClean and easy-to-use experiences.', x: 90, y: 635, w: 250, h: 145, fontSize: 17 },
    { id: 'feature-2', type: 'card', text: 'Modern Style\nBeautiful layouts for your visitors.', x: 370, y: 635, w: 250, h: 145, fontSize: 17 },
    { id: 'feature-3', type: 'card', text: 'Better Experience\nDesigned with users in mind.', x: 650, y: 635, w: 250, h: 145, fontSize: 17 },
    { id: 'footer', type: 'paragraph', text: '© 2026 BrandName. All rights reserved.', x: 300, y: 850, w: 420, h: 35, fontSize: 13, color: '#64748B' },
  ], [creative])

  const [items, setItems] = useState(initialItems)

  const [mobileItems, setMobileItems] = useState({
    brand: { x: 20, y: 20, w: 160, h: 42 },
    home: { x: 20, y: 75, w: 65, h: 34 },
    about: { x: 105, y: 75, w: 65, h: 34 },
    contact: { x: 190, y: 75, w: 85, h: 34 },
    eyebrow: { x: 20, y: 145, w: 340, h: 30 },
    'hero-title': { x: 20, y: 185, w: 350, h: 110 },
    'hero-desc': { x: 20, y: 305, w: 350, h: 85 },
    'hero-button': { x: 20, y: 405, w: 155, h: 52 },
    'features-title': { x: 20, y: 500, w: 350, h: 55 },
    'feature-1': { x: 20, y: 570, w: 350, h: 135 },
    'feature-2': { x: 20, y: 725, w: 350, h: 135 },
    'feature-3': { x: 20, y: 880, w: 350, h: 135 },
    footer: { x: 20, y: 1045, w: 350, h: 40 },
  })

  const [selected, setSelected] = useState('hero-title')
  const [preview, setPreview] = useState('desktop')
  const [pageBackground, setPageBackground] = useState('#FFFFFF')
  const [primary, setPrimary] = useState(creative ? '#7C3AED' : '#2563EB')
  const [font, setFont] = useState('Inter')
  const [grid, setGrid] = useState(false)
  const [comparison, setComparison] = useState(false)
  const [exporting, setExporting] = useState(false)

  const canvasRef = useRef(null)

  const active = items.find(item => item.id === selected)

  const updateItem = (id, patch) =>
    setItems(old =>
      old.map(item => item.id === id ? { ...item, ...patch } : item)
    )

  const updateMobileItem = (id, patch) =>
    setMobileItems(old => ({
      ...old,
      [id]: { ...(old[id] || { x: 20, y: 1150, w: 350, h: 90 }), ...patch }
    }))

  async function downloadDesign() {
    if (!canvasRef.current) {
      alert('Design canvas not found. Please try again.')
      return
    }

    setExporting(true)

    try {
     const canvas = await html2canvas(canvasRef.current, {
  scale: 2,
  backgroundColor: pageBackground,
  useCORS: true,
  logging: false,
  onclone: (clonedDocument) => {
    clonedDocument
      .querySelectorAll('.canvas-item-selected')
      .forEach(element => {
        element.classList.remove('canvas-item-selected')
      })

    clonedDocument
      .querySelectorAll('.react-resizable-handle')
      .forEach(element => element.remove())

    clonedDocument
      .querySelector('.free-canvas')
      ?.classList.remove('show-grid')
  }
})

      const link = document.createElement('a')
      link.download = `ux-analyzer-redesign-${preview}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()

    } catch (error) {
      console.error('Export failed:', error)
      alert('Unable to export the design. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  function addItem(type) {
    const defaults = {
      heading: ['New Heading', 300, 80, 40],
      paragraph: ['Write your text here.', 320, 70, 18],
      button: ['New Button', 170, 54, 16],
      card: ['New Feature Card\nAdd your content here.', 250, 145, 17],
    }

    const [text, w, h, fontSize] = defaults[type]
    const id = makeId()

    const item = {
      id,
      type,
      text,
      x: 100 + (items.length % 5) * 24,
      y: 950 + (items.length % 5) * 20,
      w,
      h,
      fontSize
    }

    setItems(old => [...old, item])

    setMobileItems(old => ({
      ...old,
      [id]: {
        x: 20,
        y: 1130 + items.length * 155,
        w: 350,
        h: Math.max(h, 75)
      }
    }))

    setSelected(id)
  }

  function deleteSelected() {
    setItems(old => old.filter(item => item.id !== selected))
    setSelected('')
  }

  function duplicateSelected() {
    if (!active) return

    const copy = {
      ...active,
      id: makeId(),
      x: active.x + 25,
      y: active.y + 25
    }

    setItems(old => [...old, copy])
    setSelected(copy.id)
  }

  function resetDesign() {
    setItems(initialItems)
    setSelected('hero-title')
    setPageBackground('#FFFFFF')
    setPrimary(creative ? '#7C3AED' : '#2563EB')
    setFont('Inter')
    setGrid(false)

    setMobileItems({
      brand: { x: 20, y: 20, w: 160, h: 42 },
      home: { x: 20, y: 75, w: 65, h: 34 },
      about: { x: 105, y: 75, w: 65, h: 34 },
      contact: { x: 190, y: 75, w: 85, h: 34 },
      eyebrow: { x: 20, y: 145, w: 340, h: 30 },
      'hero-title': { x: 20, y: 185, w: 350, h: 110 },
      'hero-desc': { x: 20, y: 305, w: 350, h: 85 },
      'hero-button': { x: 20, y: 405, w: 155, h: 52 },
      'features-title': { x: 20, y: 500, w: 350, h: 55 },
      'feature-1': { x: 20, y: 570, w: 350, h: 135 },
      'feature-2': { x: 20, y: 725, w: 350, h: 135 },
      'feature-3': { x: 20, y: 880, w: 350, h: 135 },
      footer: { x: 20, y: 1045, w: 350, h: 40 },
    })
  }

  const canvasWidth = preview === 'mobile' ? 390 : 1000

  function renderCanvas() {
    return (
      <div className={`canvas-viewport ${preview}`}>
        <div
          ref={canvasRef}
          className={`free-canvas ${grid ? 'show-grid' : ''}`}
          style={{
            width: canvasWidth,
            minHeight: preview === 'mobile' ? 1450 : 1100,
            background: pageBackground,
            fontFamily: font,
            '--editor-primary': primary,
          }}
          onClick={() => setSelected('')}
        >
          {items.map(item => (
            <Rnd
              key={item.id}
              bounds="parent"
              size={
                preview === 'mobile'
                  ? {
                      width: mobileItems[item.id]?.w ?? 350,
                      height: mobileItems[item.id]?.h ?? Math.max(item.h, 75)
                    }
                  : { width: item.w, height: item.h }
              }
              position={
                preview === 'mobile'
                  ? {
                      x: mobileItems[item.id]?.x ?? 20,
                      y: mobileItems[item.id]?.y ?? 1150
                    }
                  : { x: item.x, y: item.y }
              }
              minWidth={45}
              minHeight={28}
              dragGrid={[1, 1]}
              resizeGrid={[1, 1]}
              enableResizing={{
                top: true,
                right: true,
                bottom: true,
                left: true,
                topRight: true,
                bottomRight: true,
                bottomLeft: true,
                topLeft: true
              }}
              onDragStart={() => setSelected(item.id)}
              onDragStop={(e, d) =>
                preview === 'mobile'
                  ? updateMobileItem(item.id, {
                      x: Math.round(d.x),
                      y: Math.round(d.y)
                    })
                  : updateItem(item.id, {
                      x: Math.round(d.x),
                      y: Math.round(d.y)
                    })
              }
              onResizeStart={() => setSelected(item.id)}
              onResizeStop={(e, direction, ref, delta, position) => {
                const patch = {
                  x: Math.round(position.x),
                  y: Math.round(position.y),
                  w: Math.round(ref.offsetWidth),
                  h: Math.round(ref.offsetHeight)
                }

                if (preview === 'mobile') {
                  updateMobileItem(item.id, patch)
                } else {
                  updateItem(item.id, patch)
                }
              }}
              onClick={e => {
                e.stopPropagation()
                setSelected(item.id)
              }}
              className={`canvas-item ${selected === item.id ? 'canvas-item-selected' : ''} type-${item.type}`}
            >
              <div
                className={`canvas-item-content ${item.type}`}
                style={{
                  color: item.color || (item.type === 'button' ? '#FFFFFF' : '#172033'),
                  background: item.background || (
                    item.type === 'button'
                      ? primary
                      : item.type === 'card'
                        ? '#F8FAFC'
                        : 'transparent'
                  ),
                  borderRadius: item.radius ?? (
                    item.type === 'button' || item.type === 'card' ? 10 : 0
                  ),
                  fontSize: `${item.fontSize}px`,
                  fontWeight: item.bold || item.type === 'heading' ? 700 : 400,
                  textAlign: item.textAlign || 'left',
                }}
              >
                {item.text.split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </div>
            </Rnd>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="editor-page">

      <div className="editor-heading">
        <div>
          <span className="editor-label">WEBSITE CUSTOMIZATION</span>
          <h1>Redesign Editor</h1>
          <p>Drag, resize and position every element freely on the canvas.</p>
        </div>

        <button className="editor-back" onClick={onBack}>
          ← Back to Designs
        </button>
      </div>

      <div className="editor-toolbar">
        <div>
          <strong>{creative ? 'Modern Creative' : 'Modern Minimal'}</strong>
          <span className="editor-status">Free-position canvas</span>
        </div>

        <div className="preview-controls">
          <button
            className={preview === 'desktop' ? 'selected' : ''}
            onClick={() => setPreview('desktop')}
          >
            ▣ Desktop
          </button>

          <button
            className={preview === 'mobile' ? 'selected' : ''}
            onClick={() => setPreview('mobile')}
          >
            ▯ Mobile
          </button>

          <button
            className={grid ? 'selected' : ''}
            onClick={() => setGrid(v => !v)}
          >
            Grid {grid ? 'On' : 'Off'}
          </button>

          <button
            className="download-design-button"
            onClick={downloadDesign}
            disabled={exporting}
          >
            {exporting ? 'Exporting...' : '↓ Download PNG'}
          </button>

          <button
            className={comparison ? 'selected' : ''}
            onClick={() => setComparison(v => !v)}
          >
            ⇄ Compare
          </button>
        </div>
      </div>

      <div className="editor-layout">

        <aside className="customization-panel">

          <h2>Add Elements</h2>

          <div className="add-element-grid">
            <button onClick={() => addItem('heading')}>＋ Heading</button>
            <button onClick={() => addItem('paragraph')}>＋ Text</button>
            <button onClick={() => addItem('button')}>＋ Button</button>
            <button onClick={() => addItem('card')}>＋ Card</button>
          </div>

          <div className="property-section">
            <h3>Page Settings</h3>

            <label>Page Background</label>
            <input
              type="color"
              value={pageBackground}
              onChange={e => setPageBackground(e.target.value)}
            />

            <label>Primary Colour</label>
            <input
              type="color"
              value={primary}
              onChange={e => setPrimary(e.target.value)}
            />

            <label>Font Family</label>
            <select value={font} onChange={e => setFont(e.target.value)}>
              <option>Inter</option>
              <option>Arial</option>
              <option>Georgia</option>
              <option>Roboto</option>
              <option>Verdana</option>
            </select>
          </div>

          {active && (
            <div className="property-section">

              <div className="property-title-row">
                <h3>Selected Element</h3>
                <button className="delete-element" onClick={deleteSelected}>
                  Delete
                </button>
              </div>

              <label>Text / Content</label>
              <textarea
                value={active.text}
                rows="3"
                onChange={e => updateItem(active.id, { text: e.target.value })}
              />

              <label>Text Colour</label>
              <input
                type="color"
                value={active.color || '#172033'}
                onChange={e => updateItem(active.id, { color: e.target.value })}
              />

              <label>Background Colour</label>
              <input
                type="color"
                value={active.background || (
                  active.type === 'button' ? primary : '#FFFFFF'
                )}
                onChange={e => updateItem(active.id, { background: e.target.value })}
              />

              <label>Font Size: {active.fontSize}px</label>
              <input
                type="range"
                min="10"
                max="72"
                value={active.fontSize}
                onChange={e => updateItem(active.id, {
                  fontSize: Number(e.target.value)
                })}
              />
              <label>Text Alignment</label>

<select
  value={active.textAlign || 'left'}
  onChange={e =>
    updateItem(active.id, { textAlign: e.target.value })
  }
>
  <option value="left">Left</option>
  <option value="center">Center</option>
  <option value="right">Right</option>
</select>

              <label>Corner Radius: {active.radius ?? 10}px</label>
              <input
                type="range"
                min="0"
                max="40"
                value={active.radius ?? 10}
                onChange={e => updateItem(active.id, {
                  radius: Number(e.target.value)
                })}
              />

              <div className="element-actions">
                <button onClick={duplicateSelected}>Duplicate</button>
                <button onClick={deleteSelected}>Delete</button>
              </div>
            </div>
          )}

          <button className="reset-design" onClick={resetDesign}>
            Reset Design
          </button>

        </aside>

        <section className="editor-preview-area">

          {comparison ? (
            <>
              <div className="comparison-heading">
                <h2>Website Comparison</h2>
                <p>Compare the original website with your redesigned preview.</p>
              </div>

              <div className="comparison-layout">

                <div className="original-preview">
                  <h3>Original Website</h3>

                  <div className={`original-screenshot ${preview}`}>
                    {selectedPage?.screenshot ? (
                      <img
                        src={selectedPage.screenshot}
                        alt="Original website screenshot"
                      />
                    ) : (
                      <p>No original screenshot available.</p>
                    )}
                  </div>
                </div>

                <div className="redesigned-preview">
                  <h3>Redesigned Website</h3>

                  <div className="canvas-help">
                    Select an element, then drag it or resize it.
                  </div>

                  {renderCanvas()}
                </div>

              </div>
            </>
          ) : (
            <>
              <div className="canvas-help">
                Select an element, then drag it anywhere. Drag its corners to resize.
              </div>

              {renderCanvas()}
            </>
          )}

          <p className="preview-note">
            This is a customizable sample website. Changes apply to this preview,
            not the original live website.
          </p>

        </section>

      </div>
    </div>
  )
}

export default Editor
