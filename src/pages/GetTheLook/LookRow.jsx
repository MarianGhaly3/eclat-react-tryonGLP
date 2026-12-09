// One curated look: photo on one side; pieces, total and actions on the other.
import { Link } from 'react-router-dom'
import { useProducts } from '../../context/ProductsContext'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import { asset, money } from '../../utils/format'

export default function LookRow({ look, index }) {
  const { getProduct, getCategory } = useProducts()
  const { addToCart } = useStore()
  const { openStudio, openDrawer, showToast } = useUI()

  const pieces = look.pieces.map(getProduct)
  const total = pieces.reduce((sum, p) => sum + p.price, 0)
  const flip = index % 2 === 1 // every second look has the photo on the right

  // "Golden Hour" -> Golden <em>Hour</em>
  const words = look.name.split(' ')
  const lastWord = words.pop()

  const addAll = () => {
    pieces.forEach((p) => addToCart(p.id, undefined, 1, { silent: true }))
    showToast(`${look.name} — ${pieces.length} pieces added to your bag`)
    openDrawer('cart')
  }

  return (
    <article className="look-row rv grid items-center gap-6 md:grid-cols-2 md:gap-14" id={look.id}>
      <figure className={`relative m-0 overflow-hidden rounded-[28px] shadow-[var(--shadow-md)] md:rounded-[32px] ${flip ? 'md:order-2' : ''}`}>
        <img className="aspect-[4/5] w-full object-cover md:aspect-[5/5]" src={asset(look.image)} alt={`${look.name} look`} loading="lazy" />
        <span className="pill absolute top-4 left-4 z-10 w-fit whitespace-nowrap" style={{ background: 'rgba(255,255,255,.92)', color: 'var(--ink)' }}>
          <i className="fa-solid fa-wand-magic-sparkles" /> {look.tag}
        </span>
      </figure>

      <div className="flex flex-col gap-5">
        <div>
          <span className="eyebrow">Look 0{index + 1}</span>
          <h2 className="h2 mt-2.5">{words.join(' ')} <em>{lastWord}</em></h2>
          <p className="muted mt-3 max-w-[46ch]">{look.blurb}</p>
        </div>

        <div className="panel p-2 md:p-3">
          {pieces.map((product) => (
            <div className="flex items-center gap-3.5 rounded-2xl p-2" key={product.id}>
              <Link to={`/product/${product.id}`}><img className="h-[68px] w-[68px] rounded-[14px] object-cover" src={asset(product.image)} alt="" /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`/product/${product.id}`} className="block text-[15px] font-semibold">{product.name}</Link>
                <small className="text-[13px] text-muted">{getCategory(product.category).shortName} · {product.subcategory}</small>
              </div>
              <b className="text-[15px]">{money(product.price)}</b>
              <button className="icon-btn" onClick={() => openStudio({ products: [product.id] })} aria-label={`Try ${product.name} live`} title="Try it on live">
                <i className="fa-solid fa-camera" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-baseline justify-between px-1">
          <span className="muted">Complete look</span>
          <b className="text-2xl">{money(total)}</b>
        </div>

        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary flex-1" onClick={addAll}><i className="fa-solid fa-bag-shopping" /> Add all to bag</button>
          <button className="btn btn-outline flex-1" onClick={() => openStudio({ products: look.pieces })}><i className="fa-solid fa-camera" /> Try this look live</button>
        </div>
      </div>
    </article>
  )
}
