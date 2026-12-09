// Category-Guide: "Shop by face shape" (or "Pick your undertone" for makeup)
import { useState } from 'react'
import { useUI } from '../../context/UIContext'

const FACE_SHAPES = [
  { name: 'Oval', note: 'Almost anything', svg: <ellipse cx="20" cy="24" rx="13" ry="19" /> },
  { name: 'Round', note: 'Angular, cat-eye', svg: <circle cx="20" cy="24" r="16" /> },
  { name: 'Square', note: 'Round, aviator', svg: <rect x="5" y="7" width="30" height="34" rx="6" /> },
  { name: 'Heart', note: 'Cat-eye, round', svg: <path d="M5 10q15-6 30 0q0 18-15 30Q5 28 5 10z" /> },
  { name: 'Long', note: 'Oversized', svg: <rect x="8" y="3" width="24" height="42" rx="12" /> },
]

const UNDERTONES = [
  { name: 'Cool', color: '#E8B5C0', note: 'Berry, mauve' },
  { name: 'Neutral', color: '#D9A891', note: 'Rose, nude' },
  { name: 'Warm', color: '#D59A6E', note: 'Coral, peach' },
  { name: 'Olive', color: '#B39469', note: 'Brick, bronze' },
  { name: 'Deep', color: '#7A4E3A', note: 'Plum, cherry' },
]

export default function CategoryGuide({ category }) {
  const { showToast } = useUI()
  const isMakeup = category.id === 'makeup'
  const [selected, setSelected] = useState(isMakeup ? 'Neutral' : 'Oval')

  const choose = (name) => {
    setSelected(name)
    showToast(`${name}${isMakeup ? ' undertone' : ' face'} — picks highlighted for you`)
  }

  const options = isMakeup ? UNDERTONES : FACE_SHAPES

  return (
    <section className="sec-sm pt-9 md:pt-12" id="guide">
      <div className="guide grid items-center gap-5 p-5 md:grid-cols-[1fr_minmax(0,708px)] md:gap-8 md:px-9 md:py-9">
        <div>
          <span className="pill pill-ai"><i className="fa-solid fa-wand-magic-sparkles" style={{ fontSize: 11 }} /> {isMakeup ? 'Undertone guide' : 'Fit guide'}</span>
          <h3 className="mt-3 text-[26px]">{isMakeup ? 'Pick your undertone' : 'Shop by face shape'}</h3>
          <p className="muted mt-2">{isMakeup ? 'Or let the camera detect it for you.' : 'Not sure? The camera measures it in seconds.'}</p>
        </div>

        <div className="shapes grid grid-cols-5 gap-2.5">
          {options.map((option) => (
            <button key={option.name} className={selected === option.name ? 'shape on' : 'shape'} onClick={() => choose(option.name)}>
              {isMakeup
                ? <i style={{ width: 36, height: 36, borderRadius: '50%', background: option.color, display: 'block' }} />
                : <svg viewBox="0 0 40 48">{option.svg}</svg>}
              {option.name}
              <small>{option.note}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
