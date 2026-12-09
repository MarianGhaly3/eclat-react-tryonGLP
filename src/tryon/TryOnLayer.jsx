// Tryon-Layer: everything that is drawn ON TOP of the camera picture.
//   <div .t-fx>                     <- one box, mirrored with CSS when it is a selfie camera
//      <Canvas>  3D GLB pieces      <- glasses, earrings, necklaces
//      <MakeupLayer>  2D colour     <- lipstick, blush, eye colour
// It is loaded with React.lazy, so three.js is only downloaded when the studio opens.
import { Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { CAMERA_FOV, OCCLUDER_ENABLED } from './config'
import { ANCHORS } from './anchors'
import { coverSourceRect, coverViewOffset } from './geometry'
import { getFaceLandmarker } from './faceTracker'
import ErrorBoundary from './ErrorBoundary'
import FaceRig from './FaceRig'
import HeadOccluder from './HeadOccluder'
import MakeupLayer from './MakeupLayer'
import StudioLight from './StudioLight'
import TuningPanel from './TuningPanel'
import WornModel from './WornModel'

/** Lets capture() draw the 3D layer right now, so the canvas is never blank. */
function CaptureBridge({ renderRef }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    renderRef.current = () => { gl.render(scene, camera); return gl.domElement }
    return () => { renderRef.current = null }
  }, [gl, scene, camera, renderRef])
  return null
}

export default function TryOnLayer({ ref, source, mirror, models, makeup, onFaceChange, onFail, onModelFail, tune }) {
  const boxRef = useRef(null)
  const makeupRef = useRef(null)
  const renderRef = useRef(null)
  const latest = useRef(null)                       // newest face data, shared with the makeup canvas

  const [landmarker, setLandmarker] = useState(null)
  const [dims, setDims] = useState(null)            // real size of the camera picture
  const [box, setBox] = useState({ w: 0, h: 0 })    // size of the stage on screen
  const [overrides, setOverrides] = useState({})    // live values from the tuning panel
  const [showOccluder, setShowOccluder] = useState(false)

  /* ---- tracker ---- */
  useEffect(() => {
    let off = false
    setLandmarker(null)
    getFaceLandmarker(source.kind)
      .then((lm) => { if (!off) setLandmarker(lm) })
      .catch((error) => { console.error('[try-on] tracker', error); if (!off) onFail?.(error) })
    return () => { off = true }
  }, [source.kind]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- size of the camera picture ---- */
  useEffect(() => {
    const el = source.element
    if (!el) return undefined
    const read = () => {
      const w = el.videoWidth || el.naturalWidth
      const h = el.videoHeight || el.naturalHeight
      if (w && h) setDims({ w, h })
    }
    read()
    const events = ['loadedmetadata', 'resize', 'load']
    events.forEach((name) => el.addEventListener(name, read))
    return () => events.forEach((name) => el.removeEventListener(name, read))
  }, [source.element])

  /* ---- size of the stage ---- */
  useEffect(() => {
    const el = boxRef.current
    const observer = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    observer.observe(el)
    setBox({ w: el.clientWidth, h: el.clientHeight })
    return () => observer.disconnect()
  }, [])

  const view = useMemo(() => (dims && box.w ? coverViewOffset(box.w, box.h, dims.w, dims.h) : null), [dims, box])

  /* ---- take a photo: picture + makeup + 3D, all with the same crop and mirror ---- */
  useImperativeHandle(ref, () => ({
    capture() {
      if (!view) return null
      const width = 900
      const height = Math.round((width * box.h) / box.w)
      const out = document.createElement('canvas')
      out.width = width
      out.height = height
      const ctx = out.getContext('2d')
      if (mirror) { ctx.translate(width, 0); ctx.scale(-1, 1) }
      const { sx, sy, sw, sh } = coverSourceRect(dims.w, dims.h, box.w, box.h)
      ctx.drawImage(source.element, sx, sy, sw, sh, 0, 0, width, height)
      if (makeupRef.current) ctx.drawImage(makeupRef.current, 0, 0, width, height)
      const glCanvas = renderRef.current?.()
      if (glCanvas) ctx.drawImage(glCanvas, 0, 0, width, height)
      return out.toDataURL('image/jpeg', 0.88)
    },
  }), [view, box, dims, mirror, source.element])

  const setOverride = (id, value) => setOverrides((current) => ({ ...current, [id]: value }))
  const isBody = (product) => ANCHORS[product.tryOn.type]?.body

  const renderModel = (product) => (
    <ErrorBoundary key={product.id} onError={() => onModelFail?.(product.id)}>
      <Suspense fallback={null}>
        <WornModel product={product} color={product.colors[0].hex} override={overrides[product.id]} />
      </Suspense>
    </ErrorBoundary>
  )

  return (
    <>
    <div
      ref={boxRef}
      className="t-fx"
      style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', transform: mirror ? 'scaleX(-1)' : 'none' }}
    >
      <Canvas
        flat
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: CAMERA_FOV, near: 1, far: 2000, position: [0, 0, 0], manual: true }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        style={{ position: 'absolute', inset: 0 }}
      >
        <StudioLight />
        <CaptureBridge renderRef={renderRef} />
        <FaceRig
          landmarker={landmarker}
          source={source}
          view={view}
          latest={latest}
          onFaceChange={onFaceChange}
          occluder={OCCLUDER_ENABLED || showOccluder ? <HeadOccluder show={showOccluder} /> : null}
          head={models.filter((p) => !isBody(p)).map(renderModel)}
          body={models.filter(isBody).map(renderModel)}
        />
      </Canvas>

      {view && <MakeupLayer ref={makeupRef} products={makeup} latest={latest} view={view} box={box} />}

    </div>

    {/* outside the mirrored box, so the sliders are not flipped */}
    {tune && <TuningPanel products={models} overrides={overrides} setOverride={setOverride} occluder={showOccluder} setOccluder={setShowOccluder} />}
    </>
  )
}
