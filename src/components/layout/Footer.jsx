// Global-Footer: newsletter, link columns, outlined wordmark.
import { Link } from 'react-router-dom'
import { useUI } from '../../context/UIContext'

export default function Footer() {
  const { showToast, openStudio } = useUI()
  const soon = (e) => { e.preventDefault(); showToast('This page is not part of the prototype yet') }

  const onSubscribe = (e) => {
    e.preventDefault()
    showToast('You’re on the list. Welcome to ÉCLAT.')
    e.currentTarget.reset()
  }

  return (
    <footer className="footer mt-10 pt-14 pb-6">
      <div className="container-x grid grid-cols-2 gap-8 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <div className="brand"><span className="brand-name">ÉCLAT</span><span className="brand-sub">Virtual Try-On</span></div>
          <p className="my-4 max-w-[36ch] text-[#BFA0AB]">See it on you before it ships. Eyewear, jewelry and makeup, tried live with on-device AI.</p>
          <form className="news flex max-w-[380px] gap-2" onSubmit={onSubscribe}>
            <input type="email" required placeholder="Your email" aria-label="Email" />
            <button className="btn btn-primary">Join</button>
          </form>
        </div>

        <div>
          <h4>Shop</h4>
          <Link className="flink" to="/category/eyewear">Eyewear</Link>
          <Link className="flink" to="/category/earrings">Earrings</Link>
          <Link className="flink" to="/category/necklaces">Necklaces</Link>
          <Link className="flink" to="/category/makeup">Makeup</Link>
        </div>

        <div>
          <h4>Try-On</h4>
          <button className="flink" onClick={() => openStudio()}>Live Studio</button>
          <Link className="flink" to="/get-the-look">Get the look</Link>
          <Link className="flink" to="/shop?tryon=1">Try-on ready</Link>
          <Link className="flink" to="/category/eyewear#guide">Face-shape guide</Link>
          <Link className="flink" to="/category/makeup#guide">Shade finder</Link>
        </div>

        <div>
          <h4>Help</h4>
          <a className="flink" href="#" onClick={soon}>Shipping</a>
          <a className="flink" href="#" onClick={soon}>Returns</a>
          <a className="flink" href="#" onClick={soon}>Privacy &amp; camera</a>
          <a className="flink" href="#" onClick={soon}>Contact</a>
        </div>
      </div>

      <div className="container-x foot-word" aria-hidden="true">ÉCLAT</div>
      <div className="container-x foot-base mt-10 flex flex-wrap justify-between gap-3 pt-5">
        <span>© 2026 ÉCLAT</span>
        <span>Camera frames are processed on your device and never uploaded.</span>
      </div>
    </footer>
  )
}
