// Tryon-Tuning: open the site with ?tune=1, pick a worn piece and move it until it sits right.
// "Copy" gives you the three numbers to paste into that product's tryOn in products.json.
import { useState } from 'react'
import { resolveAnchor } from './anchors'

const AXES = ['x', 'y', 'z']
const round = (n) => Math.round(n * 100) / 100

export default function TuningPanel({ products, overrides, setOverride, occluder, setOccluder }) {
  const [id, setId] = useState(products[0]?.id)
  const product = products.find((p) => p.id === id) ?? products[0]
  if (!product) return null

  const current = overrides[product.id] ?? {
    offset: product.tryOn.offset ?? [0, 0, 0],
    rotation: product.tryOn.rotation ?? [0, 0, 0],
    scale: product.tryOn.scale ?? 1,
  }
  const set = (patch) => setOverride(product.id, { ...current, ...patch })
  const setAt = (key, index, value) => set({ [key]: current[key].map((v, i) => (i === index ? Number(value) : v)) })
  const final = resolveAnchor(product.tryOn, current)

  const copy = () => {
    const text = `"offset": [${current.offset.map(round)}], "rotation": [${current.rotation.map(round)}], "scale": ${round(current.scale)}`
    navigator.clipboard?.writeText(text)
  }

  const row = (label, key, index, min, max, step) => (
    <label key={label} style={{ display: 'grid', gridTemplateColumns: '34px 1fr 44px', gap: 6, alignItems: 'center' }}>
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={current[key][index]} onChange={(e) => setAt(key, index, e.target.value)} />
      <b>{round(current[key][index])}</b>
    </label>
  )

  return (
    <div style={{ position: 'absolute', top: 70, left: 12, zIndex: 6, width: 250, padding: 12, borderRadius: 14, background: 'rgba(20,10,16,.82)', color: '#fff', fontSize: 12, display: 'grid', gap: 6 }}>
      <select value={product.id} onChange={(e) => setId(e.target.value)}>
        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      {AXES.map((a, i) => row('pos ' + a, 'offset', i, -10, 10, 0.1))}
      {AXES.map((a, i) => row('rot ' + a, 'rotation', i, -45, 45, 1))}
      <label style={{ display: 'grid', gridTemplateColumns: '34px 1fr 44px', gap: 6, alignItems: 'center' }}>
        <span>size</span>
        <input type="range" min={0.5} max={1.6} step={0.01} value={current.scale} onChange={(e) => set({ scale: Number(e.target.value) })} />
        <b>{round(current.scale)}</b>
      </label>
      <label><input type="checkbox" checked={occluder} onChange={(e) => setOccluder(e.target.checked)} /> try head occluder (green mesh)</label>
      <small>final position (cm): {final.position.map(round).join(', ')}</small>
      <button type="button" onClick={copy}>Copy numbers for products.json</button>
    </div>
  )
}
