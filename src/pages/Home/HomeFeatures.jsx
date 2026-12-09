// Home-Features: four capability tiles
import { Link } from 'react-router-dom'
import { useUI } from '../../context/UIContext'

function Tile({ icon, title, text }) {
  return (
    <>
      <span className="ico"><i className={`fa-solid ${icon}`} /></span>
      <div><strong>{title}</strong><span className="desc">{text}</span></div>
    </>
  )
}

export default function HomeFeatures() {
  const { openStudio } = useUI()
  return (
    <section className="container-x sec-sm">
      <div className="grid grid-cols-2 gap-2.5 md:gap-4 lg:grid-cols-4">
        <button className="feature" onClick={() => openStudio()}>
          <Tile icon="fa-camera" title="Live Try-On" text="Real-time face tracking at 30fps, right in your browser." />
        </button>
        <Link className="feature" to="/category/makeup">
          <Tile icon="fa-wand-magic-sparkles" title="AI Recommendation" text="Face-shape and skin-tone analysis picks what suits you." />
        </Link>
        <Link className="feature" to="/get-the-look">
          <Tile icon="fa-sliders" title="Mix & Match" text="Wear several pieces at once and save complete looks." />
        </Link>
        <div className="feature">
          <Tile icon="fa-shield-halved" title="Private & Secure" text="Video stays on your device. Nothing is uploaded." />
        </div>
      </div>
    </section>
  )
}
