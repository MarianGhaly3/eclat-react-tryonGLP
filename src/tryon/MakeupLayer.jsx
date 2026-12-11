// Tryon-Makeup: lipstick, blush and eye colour are drawn as flat colour on a 2D canvas (they are not GLB files).
import { useEffect, useRef } from 'react'
import { FACE_LOST_MS } from './config'
import { landmarkToView } from './geometry'
import { CHEEKS, EYES, FACE_SIDES, LIPS_INNER, LIPS_OUTER } from './faceData'

const colorOf = (product) => product.tryOn.color || product.colors[0].hex

function drawLips(ctx, pts, color, glossy) {
  const trace = (indexes) => indexes.forEach((n, i) => (i ? ctx.lineTo(pts[n].x, pts[n].y) : ctx.moveTo(pts[n].x, pts[n].y)))
  ctx.beginPath()
  trace(LIPS_OUTER); ctx.closePath()
  trace(LIPS_INNER); ctx.closePath()        // inner loop is cut out, so the open mouth stays clear
  ctx.globalAlpha = glossy ? 0.45 : 0.62
  ctx.fillStyle = color
  ctx.fill('evenodd')
  ctx.globalAlpha = 1
}

function drawBlush(ctx, pts, color) {
  const width = Math.hypot(pts[FACE_SIDES[0]].x - pts[FACE_SIDES[1]].x, pts[FACE_SIDES[0]].y - pts[FACE_SIDES[1]].y)
  CHEEKS.forEach((n) => {
    const { x, y } = pts[n]
    const r = width * 0.16
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color + 'aa')
    g.addColorStop(1, color + '00')
    ctx.fillStyle = g
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
  })
}

function drawEyes(ctx, pts, color) {
  EYES.forEach(({ outer, inner, lid }) => {
    const a = pts[outer], b = pts[inner], c = pts[lid]
    const w = Math.hypot(a.x - b.x, a.y - b.y)
    const angle = Math.atan2(a.y - b.y, a.x - b.x)
    ctx.save()
    ctx.translate(c.x, c.y - w * 0.18)
    ctx.rotate(angle)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.75)
    g.addColorStop(0, color + 'bb')
    g.addColorStop(1, color + '00')
    ctx.fillStyle = g
    ctx.scale(1, 0.55)
    ctx.beginPath(); ctx.arc(0, 0, w * 0.75, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
  })
}

export default function MakeupLayer({ ref, products, latest, view, box }) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const painted = useRef(null)     // seenAt of the face we drew last (null = canvas is empty)

  useEffect(() => {
    let frame = 0
    painted.current = null          // products / size changed: draw again even for the same face
    const loop = () => {
      frame = requestAnimationFrame(loop)
      const canvas = ref.current
      const data = latest.current
      if (!canvas || !view) return
      const fresh = !!data?.landmarks && performance.now() - data.seenAt <= FACE_LOST_MS
      if (fresh ? data.seenAt === painted.current : painted.current === null) return   // nothing new to draw
      painted.current = fresh ? data.seenAt : null
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, box.w, box.h)
      if (!fresh) return              // face lost: leave the canvas empty
      const pts = data.landmarks.map((p) => landmarkToView(p, view))
      products.forEach((product) => {
        const { type, gloss } = product.tryOn
        if (type === 'lips') drawLips(ctx, pts, colorOf(product), gloss)
        if (type === 'blush') drawBlush(ctx, pts, colorOf(product))
        if (type === 'eyes') drawEyes(ctx, pts, colorOf(product))
      })
    }
    loop()
    return () => cancelAnimationFrame(frame)
  }, [ref, products, latest, view, box, dpr])

  return (
    <canvas
      ref={ref}
      width={Math.round(box.w * dpr)}
      height={Math.round(box.h * dpr)}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  )
}
