// Product-Gallery: thumbnails + main picture (click to zoom) + live try-on shortcuts
import { useState } from 'react'
import { useUI } from '../../context/UIContext'
import { asset } from '../../utils/format'
import { colorImage, fitScore } from '../../utils/catalog'

const IMAGE_LABELS = ['Product photo', 'On-model photo', 'Lifestyle photo']

export default function ProductGallery({ product, color }) {
  const { openStudio } = useUI()
  // the first picture is the chosen colour; the other pictures (on-model, lifestyle) stay the same
  const images = [colorImage(product, color), ...product.images.slice(1)]
  const [index, setIndex] = useState(0)
  const current = images[index]
  const [zoom, setZoom] = useState({ on: false, origin: '50% 50%' })
  const tryLive = () => openStudio({ products: [product.id], shades: { [product.id]: color } })

  const pick = (position) => {
    setIndex(position)
    setZoom({ on: false, origin: '50% 50%' })
  }

  // Click the picture to zoom in on the spot you clicked
  const toggleZoom = (event) => {
    if (event.target.closest('button')) return
    if (zoom.on) return setZoom({ on: false, origin: zoom.origin })
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 100
    const y = ((event.clientY - box.top) / box.height) * 100
    setZoom({ on: true, origin: `${x}% ${y}%` })
  }

  return (
    <div className="flex flex-col-reverse gap-3.5 md:sticky md:top-[96px] md:flex-row md:gap-3.5">
      <div className="thumbs flex gap-2.5 md:flex-col md:gap-3">
        {images.map((image, position) => (
          <button key={position} className={position === index ? 'on' : ''} onClick={() => pick(position)} aria-label={IMAGE_LABELS[position]}>
            <img src={asset(image)} alt="" />
          </button>
        ))}
        {product.tryOn && (
          <button className="live-thumb" onClick={tryLive} aria-label="Try on live"><i className="fa-solid fa-camera" />LIVE</button>
        )}
      </div>

      <div className="stage-wrap min-w-0 flex-1">
        <div className={zoom.on ? 'stage zoom' : 'stage'} onClick={toggleZoom}>
          <img src={asset(current)} alt={product.name} style={{ transformOrigin: zoom.origin }} />
          {product.tryOn && (
            <>
              <span className="pill tag-live"><span className="dot-live" />Try-on ready</span>
              <span className="stage-chip"><i className="fa-solid fa-wand-magic-sparkles" /><span><b>{fitScore(product)}%</b> fit for you</span></span>
              <button className="btn btn-primary try-float" onClick={tryLive}><i className="fa-solid fa-camera" /> Try it on live</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
