// Global-TryOnStudio: the full-screen live try-on.
// The camera (or a demo photo) is shown here. On top of it <TryOnLayer> tracks the face and draws
// the GLB pieces (glasses, earrings, necklaces) and the makeup. A piece without a GLB file,
// or a GLB that fails to load, falls back to the small "sticker" so the studio never breaks.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useProducts } from '../context/ProductsContext'
import { useStore } from '../context/StoreContext'
import { useUI } from '../context/UIContext'
import { asset, money } from '../utils/format'
import { colorImage } from '../utils/catalog'
import { MAKEUP_TYPES } from '../tryon/config'
import { explainTrackerError } from '../tryon/faceTracker'

// three.js + MediaPipe are big: download them only when the studio is opened
const TryOnLayer = lazy(() => import('../tryon/TryOnLayer'))

const SLOT_LABEL = { glasses: 'Eyewear', earrings: 'Earrings', necklace: 'Necklace', lips: 'Lips', blush: 'Cheeks', eyes: 'Eyes' }
const CATEGORY_TABS = [
  ['all', 'All'], ['eyewear', 'Eyewear'], ['earrings', 'Earrings'], ['necklaces', 'Necklaces'], ['makeup', 'Makeup'],
]

export default function TryOnStudio() {
  const { products, getProduct } = useProducts()
  const { addToCart, saveMany } = useStore()
  const { studio, closeStudio, showToast, addCapturedLook } = useUI()

  const [selected, setSelected] = useState({})        // { slot: productId } -> one piece per slot
  const [shades, setShades] = useState({})            // { productId: colour name } -> the colour you picked for each piece
  const [category, setCategory] = useState('all')
  const [mode, setMode] = useState('demo')             // 'live' camera or 'demo' model
  const [status, setStatus] = useState(null)           // { spinner, text } shown over the picture
  const [snapshot, setSnapshot] = useState(null)       // small preview after taking a photo
  const [faceSeen, setFaceSeen] = useState(false)      // is a face found right now?
  const [trackerFailed, setTrackerFailed] = useState(false)  // MediaPipe / WebGL could not start -> stickers only
  const [trackerError, setTrackerError] = useState('')  // the reason, shown on screen so the problem is never silent
  const [threeFailed, setThreeFailed] = useState(false)      // WebGL / three.js failed -> no 3D, but makeup still works
  const [failedModels, setFailedModels] = useState(() => new Set()) // pieces whose GLB did not load
  const tune = new URLSearchParams(window.location.search).has('tune') // ?tune=1 shows the fitting sliders

  const videoRef = useRef(null)
  const demoRef = useRef(null)
  const streamRef = useRef(null)
  const layerRef = useRef(null)                        // <TryOnLayer> -> layerRef.current.capture()
  const session = useRef(0)                            // lets us ignore a camera request that is out of date

  /* ---- camera ---- */
  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }

  const useDemoModel = (reason) => {
    stopCamera()
    setMode('demo')
    if (!reason) return setStatus(null)
    const current = session.current
    setStatus({ text: `${reason} Showing our demo model so you can still try every piece.` })
    setTimeout(() => { if (session.current === current) setStatus(null) }, 3600)
  }

  const startCamera = async () => {
    stopCamera()
    const current = ++session.current
    setStatus({ spinner: true, text: 'Starting camera…' })
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported')
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 9000))
      const camera = navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
      const stream = await Promise.race([timeout, camera])
      if (current !== session.current) return stream.getTracks().forEach((track) => track.stop())

      streamRef.current = stream
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      setMode('live')
      setStatus(null)
    } catch (error) {
      if (current === session.current) {
        useDemoModel(error.name === 'NotAllowedError' ? 'Camera permission was declined.' : 'No camera available here.')
      }
    }
  }

  /* ---- open / close ---- */
  useEffect(() => {
    if (!studio.open) return
    const { products: ids = [], category: tab } = studio.options

    // Start with the pieces we were opened with (one product, or a whole look)
    const start = {}
    ids.map(getProduct).filter((p) => p?.tryOn).forEach((p) => { start[p.tryOn.type] = p.id })
    setSelected(start)
    setShades(studio.options.shades || {})      // opened from a product page: keep the colour chosen there
    setTrackerFailed(false)
    setTrackerError('')
    setThreeFailed(false)
    setFailedModels(new Set())
    setCategory(tab || (ids.length === 1 ? getProduct(ids[0]).category : 'all'))

    document.documentElement.style.overflow = 'hidden'
    startCamera()

    return () => {
      session.current++
      stopCamera()
      document.documentElement.style.overflow = ''
    }
  }, [studio.open, studio.options]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- pieces ---- */
  const tryOnProducts = products.filter((p) => p.tryOn)
  const visibleProducts = tryOnProducts.filter((p) => category === 'all' || p.category === category)
  const worn = Object.values(selected).map(getProduct)

  // the colour picked for a piece (the first colour until you pick another)
  const shadeOf = (product) => product.colors.find((c) => c.name === shades[product.id]) || product.colors[0]
  // the same product with the picked colour moved to the front: makeup and tinted GLBs use colors[0] as their colour
  const withShade = (product) => ({ ...product, colors: [shadeOf(product), ...product.colors.filter((c) => c !== shadeOf(product))] })

  // How each worn piece is shown: GLB in 3D, makeup on the face, or the old sticker as a fallback
  const models = trackerFailed || threeFailed ? [] : worn.filter((p) => p.tryOn.model && !failedModels.has(p.id)).map(withShade)
  const makeup = trackerFailed ? [] : worn.filter((p) => MAKEUP_TYPES.includes(p.tryOn.type)).map(withShade)
  const stickers = worn.filter((p) => !models.some((m) => m.id === p.id) && !makeup.some((m) => m.id === p.id))
  const source = mode === 'live'
    ? { kind: 'video', element: videoRef.current }
    : { kind: 'image', element: demoRef.current }
  const showLayer = studio.open && !status?.spinner && !trackerFailed
  const needFace = showLayer && !faceSeen && models.length + makeup.length > 0
  const message = status?.text || trackerError || (needFace ? 'Look straight at the camera' : '')

  const togglePiece = (product) => {
    const slot = product.tryOn.type
    setSelected((current) => {
      const next = { ...current }
      if (next[slot] === product.id) delete next[slot]
      else next[slot] = product.id
      return next
    })
  }

  const saveLook = () => {
    if (!worn.length) return showToast('Pick a piece first')
    saveMany(worn.map((p) => p.id))
    showToast('Look saved to My Looks')
  }

  const buyLook = () => {
    if (!worn.length) return showToast('Pick a piece first')
    worn.forEach((p) => addToCart(p.id, shadeOf(p).name, 1, { silent: true }))
    closeStudio()
    showToast(`${worn.length} ${worn.length === 1 ? 'piece' : 'pieces'} added to your bag`)
  }

  /* ---- take a photo ---- */
  const finishPhoto = (photo) => {
    addCapturedLook(photo)
    setSnapshot(photo)
    setTimeout(() => setSnapshot(null), 2600)
    showToast('Look captured — find it in My Looks')
  }

  const takePhoto = () => {
    try {
      // 1. normal way: picture + makeup + 3D pieces, already cropped and mirrored by the layer
      const layered = layerRef.current?.capture()
      if (layered) return finishPhoto(layered)

      // 2. fallback: only the picture (no tracking running)
      const canvas = document.createElement('canvas')
      canvas.width = 600
      canvas.height = 800
      const context = canvas.getContext('2d')
      const element = mode === 'live' ? videoRef.current : demoRef.current
      const sw = element.videoWidth || element.naturalWidth
      const sh = element.videoHeight || element.naturalHeight
      let cropW = sw
      let cropH = sw / (3 / 4)
      if (cropH > sh) { cropH = sh; cropW = sh * (3 / 4) }
      if (mode === 'live') { context.translate(canvas.width, 0); context.scale(-1, 1) } // mirror the selfie
      context.drawImage(element, (sw - cropW) / 2, (sh - cropH) / 2, cropW, cropH, 0, 0, canvas.width, canvas.height)
      finishPhoto(canvas.toDataURL('image/jpeg', 0.85))
    } catch {
      showToast('Could not capture this frame')
    }
  }

  return (
    <div className={studio.open ? 'tryon on' : 'tryon'} role="dialog" aria-label="Live virtual try-on" aria-hidden={!studio.open}>
      {/* ---------- camera side ---------- */}
      <div className="t-stage">
        <div className="t-view">
          <video ref={videoRef} playsInline muted style={{ display: mode === 'live' ? 'block' : 'none' }} />
          <img ref={demoRef} className="t-demo" src={asset('img/model-bare.webp')} alt="Demo model" style={{ display: mode === 'demo' ? 'block' : 'none' }} />
          <div className="scan-frame" aria-hidden="true"><i /><i /><i /><i /><b /></div>

          {showLayer && (
            <Suspense fallback={null}>
              <TryOnLayer
                ref={layerRef}
                source={source}
                mirror={mode === 'live'}
                models={models}
                makeup={makeup}
                tune={tune}
                onFaceChange={setFaceSeen}
                onFail={(error) => { setTrackerFailed(true); setTrackerError(explainTrackerError(error)) }}
                onCanvasFail={() => setThreeFailed(true)}
                onModelFail={(id) => setFailedModels((set) => new Set(set).add(id))}
              />
            </Suspense>
          )}

          <div className="t-worn">
            {stickers.map((product) => (
              <div className="sticker" key={product.id}>
                <img src={asset(colorImage(product, shadeOf(product).name))} alt="" />
                <span>{product.name}</span>
              </div>
            ))}
          </div>

          {snapshot && (
            <div className="snap-preview rise" style={{ position: 'absolute', right: 20, bottom: 110, width: 90, borderRadius: 14, overflow: 'hidden', border: '3px solid #fff', zIndex: 3, boxShadow: 'var(--shadow-lg)' }}>
              <img src={snapshot} alt="" style={{ width: '100%', display: 'block' }} />
            </div>
          )}
        </div>

        {message && (
          <div className="t-status">
            {status?.spinner && <div className="spinner" />}
            <div>{message}</div>
          </div>
        )}

        <div className="t-top">
          <button className="t-btn" onClick={closeStudio} aria-label="Close try-on"><i className="fa-solid fa-xmark" /></button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="pill">{mode === 'live' ? <><span className="dot-live" />LIVE</> : 'Demo model'}</span>
            <span className="pill"><i className="fa-solid fa-wand-magic-sparkles" /> AI fit</span>
          </div>
          <span style={{ width: 44 }} />
        </div>

        <div className="t-bottom">
          <button className="t-btn" onClick={() => (mode === 'live' ? useDemoModel() : startCamera())} aria-label="Switch camera or demo model" title="Switch camera / demo model">
            <i className="fa-solid fa-rotate" />
          </button>
          <button className="shutter" onClick={takePhoto} aria-label="Capture look"><span /></button>
          <button className="t-btn" onClick={() => setSelected({})} aria-label="Remove all products" title="Clear all">
            <i className="fa-regular fa-trash-can" />
          </button>
        </div>
      </div>

      {/* ---------- product side ---------- */}
      <aside className="t-panel">
        <div className="head">
          <span className="eyebrow">Try-On Studio</span>
          <h3 style={{ marginTop: 6 }}>Mix &amp; match live</h3>
          <p className="muted" style={{ margin: '6px 0 0', fontSize: 14 }}>Tap pieces to wear them together. One per slot.</p>
        </div>

        <div className="t-cats">
          {CATEGORY_TABS.map(([id, label]) => (
            <button key={id} className={category === id ? 'chip active' : 'chip'} onClick={() => setCategory(id)}>{label}</button>
          ))}
        </div>

        <div className="ai-tip">
          <i className="fa-solid fa-wand-magic-sparkles" />
          <span>Look straight at the camera — AI is reading your face shape and undertone.</span>
        </div>

        <div className="t-list">
          {visibleProducts.map((product) => {
            const on = selected[product.tryOn.type] === product.id
            const shade = shadeOf(product)
            return (
              <div key={product.id} className="t-row">
                <button className={on ? 't-item on' : 't-item'} onClick={() => togglePiece(product)}>
                  <img src={asset(colorImage(product, shade.name))} alt="" />
                  <div>
                    <strong>{product.name}</strong>
                    <small>{SLOT_LABEL[product.tryOn.type]} · {money(product.price)}</small>
                  </div>
                  <span className="chk">{on && <i className="fa-solid fa-check" />}</span>
                </button>
                {on && product.colors.length > 1 && (
                  <div className="t-shades" aria-label="Choose a colour">
                    <span>{shade.name}</span>
                    {product.colors.map((color) => (
                      <button
                        key={color.name}
                        className={color.name === shade.name ? 'on' : ''}
                        style={{ background: color.hex }}
                        title={color.name}
                        aria-label={color.name}
                        onClick={() => setShades({ ...shades, [product.id]: color.name })}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="t-foot">
          <div className="sum" style={{ fontSize: 14 }}>
            <span>{worn.length} {worn.length === 1 ? 'piece' : 'pieces'} on</span>
            <b>{money(worn.reduce((sum, p) => sum + p.price, 0))}</b>
          </div>
          <button className="btn btn-outline btn-sm" onClick={saveLook}><i className="fa-regular fa-heart" /> Save look</button>
          <button className="btn btn-primary btn-sm" onClick={buyLook}>Shop the look</button>
        </div>
      </aside>
    </div>
  )
}
