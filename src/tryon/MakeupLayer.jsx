// Tryon-Makeup: lipstick, blush and eye colour are drawn as flat colour on a 2D canvas (they are not GLB files).
import { useEffect, useRef } from 'react'
import { FACE_LOST_MS } from './config'
import { coverSourceRect, landmarkToView } from './geometry'
import { CHEEKS, EYES, FACE_SIDES, LIPS_INNER, LIPS_OUTER } from './faceData'

const colorOf = (product) => product.tryOn.color || product.colors[0].hex

/* Each product is drawn in 2 steps:
   1. a soft "mask" of the colour (lips shape, blush circle, eye-lid oval), feathered at the edges;
   2. the mask is blended with the REAL skin pixels of the camera picture (multiply + a little plain colour),
      so skin texture, lip lines and shadows stay visible. A flat fill looked like a stamp. */

// the lips: outer loop minus inner loop, so an open mouth stays clear
function lipsMask(ctx, pts, color) {
  const trace = (indexes) => indexes.forEach((n, i) => (i ? ctx.lineTo(pts[n].x, pts[n].y) : ctx.moveTo(pts[n].x, pts[n].y)))
  const width = Math.hypot(pts[LIPS_OUTER[0]].x - pts[LIPS_OUTER[10]].x, pts[LIPS_OUTER[0]].y - pts[LIPS_OUTER[10]].y)
  ctx.filter = `blur(${Math.max(0.8, width * 0.012).toFixed(1)}px)`          // feathered edge (ignored by browsers without ctx.filter)
  ctx.beginPath()
  trace(LIPS_OUTER); ctx.closePath()
  trace(LIPS_INNER); ctx.closePath()
  ctx.fillStyle = color
  ctx.fill('evenodd')
  ctx.filter = 'none'
}

function blushMask(ctx, pts, color) {
  const width = Math.hypot(pts[FACE_SIDES[0]].x - pts[FACE_SIDES[1]].x, pts[FACE_SIDES[0]].y - pts[FACE_SIDES[1]].y)
  CHEEKS.forEach((n) => {
    const { x, y } = pts[n]
    const r = width * 0.17
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color + 'cc')
    g.addColorStop(0.5, color + '66')
    g.addColorStop(1, color + '00')
    ctx.fillStyle = g
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
  })
}

function eyesMask(ctx, pts, color) {
  EYES.forEach(({ outer, inner, lid }) => {
    const a = pts[outer], b = pts[inner], c = pts[lid]
    const w = Math.hypot(a.x - b.x, a.y - b.y)
    const angle = Math.atan2(a.y - b.y, a.x - b.x)
    ctx.save()
    ctx.translate(c.x, c.y - w * 0.18)
    ctx.rotate(angle)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.75)
    g.addColorStop(0, color + 'dd')
    g.addColorStop(0.6, color + '66')
    g.addColorStop(1, color + '00')
    ctx.fillStyle = g
    ctx.scale(1, 0.55)
    ctx.beginPath(); ctx.arc(0, 0, w * 0.75, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
  })
}

const SHAPES = {
  lips:  { mask: lipsMask,  indexes: [...LIPS_OUTER], pad: 0.12, tint: 0.28 },
  blush: { mask: blushMask, indexes: [...CHEEKS],     pad: 0,    tint: 0.30 },
  eyes:  { mask: eyesMask,  indexes: EYES.flatMap((e) => [e.outer, e.inner, e.lid]), pad: 0, tint: 0.25 },
}

/** The rectangle (in view pixels) that contains the shape, so we only blend a small area, not the whole screen. */
function boundsOf(pts, indexes, pad, box) {
  const xs = indexes.map((n) => pts[n].x), ys = indexes.map((n) => pts[n].y)
  const w0 = Math.max(...xs) - Math.min(...xs)
  const margin = pad > 0 ? w0 * pad + 6 : w0 * 0.45 + 8        // blush / eye gradients reach out of their points
  const x = Math.max(0, Math.floor(Math.min(...xs) - margin)), y = Math.max(0, Math.floor(Math.min(...ys) - margin))
  const r = Math.min(box.w, Math.ceil(Math.max(...xs) + margin)), b = Math.min(box.h, Math.ceil(Math.max(...ys) + margin))
  return { x, y, w: r - x, h: b - y }
}

function paintProduct(ctx, scratch, { shape, pts, color, glossy, video, crop, box, dpr }) {
  const { x, y, w, h } = boundsOf(pts, shape.indexes, shape.pad, box)
  if (w < 2 || h < 2) return
  const [mask, work] = scratch
  mask.width = work.width = Math.max(1, Math.round(w * dpr))
  mask.height = work.height = Math.max(1, Math.round(h * dpr))

  const m = mask.getContext('2d')
  m.setTransform(dpr, 0, 0, dpr, -x * dpr, -y * dpr)
  shape.mask(m, pts, color)

  const k = work.getContext('2d')
  try {
    // 1. the real camera pixels of this small area
    k.drawImage(video, crop.sx + (x / box.w) * crop.sw, crop.sy + (y / box.h) * crop.sh, (w / box.w) * crop.sw, (h / box.h) * crop.sh, 0, 0, work.width, work.height)
    // 2. colour them: multiply keeps texture + shadows, a little plain colour keeps light shades visible
    k.globalCompositeOperation = 'multiply'
    k.drawImage(mask, 0, 0)
    k.globalCompositeOperation = 'source-over'
    k.globalAlpha = shape.tint
    k.drawImage(mask, 0, 0)
    k.globalAlpha = 1
    // 3. keep only the feathered shape
    k.globalCompositeOperation = 'destination-in'
    k.drawImage(mask, 0, 0)
    ctx.drawImage(work, x, y, w, h)
  } catch {
    ctx.globalAlpha = 0.5                       // camera picture not readable: plain translucent colour
    ctx.drawImage(mask, x, y, w, h)
    ctx.globalAlpha = 1
  }

  if (glossy) {                                 // soft highlight in the middle of the lower lip
    const bottom = pts[LIPS_OUTER[5]], top = pts[LIPS_INNER[5]]      // lower lip: outer middle (17) and inner middle (14)
    const gx = (bottom.x + top.x) / 2, gy = (bottom.y + top.y) / 2, r = Math.max(3, w * 0.07)
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r)
    g.addColorStop(0, 'rgba(255,255,255,0.35)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.beginPath(); ctx.ellipse(gx, gy, r * 1.6, r * 0.7, 0, 0, Math.PI * 2); ctx.fill()
  }
}

export default function MakeupLayer({ ref, products, latest, view, box, video, dims }) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const scratch = useRef(null)     // two small canvases reused for every product
  const painted = useRef(null)     // seenAt of the face we drew last (null = canvas is empty)

  useEffect(() => {
    let frame = 0
    painted.current = null          // products / size changed: draw again even for the same face
    const loop = () => {
      frame = requestAnimationFrame(loop)
      const canvas = ref.current
      const data = latest.current
      if (!canvas || !view || !video || !dims) return
      const fresh = !!data?.landmarks && performance.now() - data.seenAt <= FACE_LOST_MS
      if (fresh ? data.seenAt === painted.current : painted.current === null) return   // nothing new to draw
      painted.current = fresh ? data.seenAt : null
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, box.w, box.h)
      if (!fresh) return              // face lost: leave the canvas empty
      const pts = data.landmarks.map((p) => landmarkToView(p, view))
      scratch.current ??= [document.createElement('canvas'), document.createElement('canvas')]
      const crop = coverSourceRect(dims.w, dims.h, box.w, box.h)
      products.forEach((product) => {
        const { type, gloss } = product.tryOn
        const shape = SHAPES[type]
        if (shape) paintProduct(ctx, scratch.current, { shape, pts, color: colorOf(product), glossy: gloss && type === 'lips', video, crop, box, dpr })
      })
    }
    loop()
    return () => cancelAnimationFrame(frame)
  }, [ref, products, latest, view, box, dpr, video, dims])

  return (
    <canvas
      ref={ref}
      width={Math.round(box.w * dpr)}
      height={Math.round(box.h * dpr)}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  )
}
