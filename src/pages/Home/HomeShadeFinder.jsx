// Home-ShadeFinder: AI shade finder band + animated stats
import { useUI } from '../../context/UIContext'

const SHADES = [
  { name: 'Berry · 98%', color: '#9E1F4B', best: true },
  { name: 'Rosewood', color: '#B5576A' },
  { name: 'Nude Rose', color: '#C98A84' },
  { name: 'Peach', color: '#F49A86' },
  { name: 'Cherry', color: '#C21E36' },
]

export default function HomeShadeFinder() {
  const { openStudio } = useUI()
  return (
    <section className="container-x sec-sm">
      <div className="ai-band grid items-center gap-8 p-[clamp(28px,4vw,56px)] md:grid-cols-2">
        <div>
          <span className="pill pill-ai"><i className="fa-solid fa-wand-magic-sparkles" /> AI Shade Finder</span>
          <h2 className="h2 mt-3.5">Your perfect shade<br />in <em>ten seconds</em></h2>
          <p className="muted mt-4 max-w-[44ch]">We read your undertone from the live camera and rank every lip and cheek shade by how well it suits you.</p>
          <div className="mt-[22px] flex flex-wrap gap-3">
            {SHADES.map((shade) => (
              <div className={shade.best ? 'shade best' : 'shade'} key={shade.name}><i style={{ background: shade.color }} />{shade.name}</div>
            ))}
          </div>
          <button className="btn btn-primary mt-6" onClick={() => openStudio({ products: ['velvet-berry'] })}>
            <i className="fa-solid fa-wand-magic-sparkles" /> Find my shade
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3.5">
          <div className="ai-stat rv"><b>468</b><span>face points tracked live</span></div>
          <div className="ai-stat rv"><b>3×</b><span>more confident purchases</span></div>
          <div className="ai-stat rv"><b>−42%</b><span>fewer returns vs. guessing</span></div>
        </div>
      </div>
    </section>
  )
}
