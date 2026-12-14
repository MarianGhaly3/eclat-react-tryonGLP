// Product-Info: title, rating, price, colour, AI fit, quantity + add to bag, perks, tabs, wear-with
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import { useProducts } from '../../context/ProductsContext'
import { asset, money } from '../../utils/format'
import { fitScore } from '../../utils/catalog'
import ProductTabs from './ProductTabs'

const MAX_QTY = 9

export default function ProductInfo({ product, category, color, onColor, qty, onQty, addButtonRef }) {
  const { products, getCategory } = useProducts()
  const { addToCart, isSaved, toggleSaved } = useStore()
  const { openStudio } = useUI()
  const [tab, setTab] = useState('details')
  const fit = fitScore(product)
  const saved = isSaved(product.id)
  const pairs = products.filter((p) => p.category !== product.category && p.tryOn).slice(0, 3) // "Wear it with"

  const readReviews = () => {
    setTab('reviews')
    document.getElementById('pTabs').scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="pill pill-gold">{category.name} · {product.subcategory}</span>
        {product.isNew && <span className="pill pill-ai">New in</span>}
        {product.badge && product.badge !== 'New' && (
          <span className="pill" style={{ background: 'var(--primary-50)', color: 'var(--primary)' }}>{product.badge}</span>
        )}
      </div>

      <h1 className="font-display text-[clamp(32px,3.2vw,44px)] leading-[1.1] font-medium">{product.name}</h1>

      <div className="-mt-1 flex items-center gap-3">
        <span className="stars"><i className="fa-solid fa-star" />{product.rating.toFixed(1)} <span className="muted" style={{ fontWeight: 400 }}>({product.reviewCount})</span></span>
        <button className="muted text-sm underline" onClick={readReviews}>Read reviews</button>
      </div>

      <div className="flex items-baseline gap-2.5 text-[28px] font-semibold md:text-[32px]">
        {money(product.price)}
        {product.oldPrice && <s className="text-lg font-normal text-muted">{money(product.oldPrice)}</s>}
      </div>

      <div>
        <div className="opt-label">{product.category === 'makeup' ? 'Shade' : 'Color'} <span>{color}</span></div>
        <div className="colors">
          {product.colors.map((option) => (
            <button key={option.name} className={option.name === color ? 'on' : ''} style={{ background: option.hex }} onClick={() => onColor(option.name)} aria-label={option.name} />
          ))}
        </div>
      </div>

      {product.tryOn && (
        <div className="fit-card">
          <div className="ring" style={{ '--p': fit }}><span>{fit}%</span></div>
          <div>
            <strong>AI fit score</strong>
            <small>Best for {product.fit.toLowerCase()}{product.category === 'makeup' ? ' undertones' : ''}. Try it live for your personal score.</small>
          </div>
        </div>
      )}

      <div className="grid grid-cols-[auto_1fr] gap-2.5 md:grid-cols-[1fr_1fr_auto]">
        <div className="qty">
          <button onClick={() => onQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
          <span>{qty}</span>
          <button onClick={() => onQty(Math.min(MAX_QTY, qty + 1))} aria-label="Increase quantity">+</button>
        </div>
        <button className="btn btn-primary" ref={addButtonRef} onClick={() => addToCart(product.id, color, qty)}>
          Add to bag · {money(product.price * qty)}
        </button>
        {product.tryOn ? (
          <button className="btn btn-outline col-span-2 md:col-span-1" onClick={() => openStudio({ products: [product.id], shades: { [product.id]: color } })}>
            <i className="fa-solid fa-camera" /> Try on live
          </button>
        ) : (
          <button className="btn btn-outline col-span-2 md:col-span-1" onClick={() => toggleSaved(product.id)}>
            <i className={`fa-${saved ? 'solid' : 'regular'} fa-heart`} /> Save
          </button>
        )}
      </div>

      <div className="grid gap-2.5 md:grid-cols-3">
        <div className="perk"><i className="fa-solid fa-truck" /><span>Free shipping over $60</span></div>
        <div className="perk"><i className="fa-solid fa-rotate-left" /><span>30-day easy returns</span></div>
        <div className="perk"><i className="fa-solid fa-shield-halved" /><span>Private on-device try-on</span></div>
      </div>

      <ProductTabs product={product} tab={tab} onTab={setTab} />

      {/* Product-WearWith: three try-on pieces from other categories */}
      {pairs.length > 0 && (
        <div>
          <div className="opt-label">Wear it with</div>
          <div className="grid gap-2">
            {pairs.map((pair) => (
              <Link className="wear-row flex items-center gap-3.5" to={`/product/${pair.id}`} key={pair.id}>
                <img className="h-[72px] w-[72px] rounded-[14px] object-cover" src={asset(pair.image)} alt="" />
                <div className="min-w-0 flex-1">
                  <strong className="block text-base font-semibold">{pair.name}</strong>
                  <small className="text-sm text-muted">{money(pair.price)} · {getCategory(pair.category).shortName}</small>
                </div>
                <span className="link-more pr-3 text-sm">View <i className="fa-solid fa-arrow-right" /></span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
