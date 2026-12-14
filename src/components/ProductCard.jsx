import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext'
import { useStore } from '../context/StoreContext'
import { useUI } from '../context/UIContext'
import { asset, discountPercent, money } from '../utils/format'
import { colorImage } from '../utils/catalog'

// One product in a grid: photo (swaps to the model photo on hover), tags, save button,
// "Try it on live" button, name, colour swatches and price.
// Keep this className constant: the motion hook adds the "in" and "tilt-on" classes to it.
export default function ProductCard({ product }) {
  const { getCategory } = useProducts()
  const { isSaved, toggleSaved } = useStore()
  const { openStudio } = useUI()
  const saved = isSaved(product.id)
  const [colorName, setColorName] = useState(product.colors[0].name)   // the swatch you clicked: the photo changes to that colour
  const link = `/product/${product.id}`

  return (
    <article className="card rv" data-testid={`card-product-${product.id}`}>
      <Link className="media" to={link} aria-label={product.name}>
        <img className="main" src={asset(colorImage(product, colorName))} alt={product.name} loading="lazy" />
        <img className="alt" src={asset(product.images[1])} alt="" loading="lazy" />
      </Link>

      <div className="tags">
        {product.oldPrice && <span className="pill sale">-{discountPercent(product)}%</span>}
        {product.badge && (
          <span className="pill">
            {product.badge === 'AI Match' && <i className="fa-solid fa-wand-magic-sparkles" />}
            {product.badge}
          </span>
        )}
      </div>

      <button
        className={saved ? 'fav on' : 'fav'}
        onClick={() => toggleSaved(product.id)}
        aria-label={`Save ${product.name}`}
      >
        <i className={`fa-${saved ? 'solid' : 'regular'} fa-heart`} />
      </button>

      {product.tryOn && (
        <button className="try" onClick={() => openStudio({ products: [product.id] })}>
          <i className="fa-solid fa-camera" /> Try it on live
        </button>
      )}

      <div className="body">
        <div className="meta">
          <span>{getCategory(product.category).shortName} · {product.subcategory}</span>
          <span className="stars"><i className="fa-solid fa-star" />{product.rating.toFixed(1)}</span>
        </div>
        <h3><Link to={link}>{product.name}</Link></h3>
        <div className="swatches">
          {product.colors.map((color) => (
            <i
              key={color.name}
              className={color.image && color.name === colorName ? 'on' : ''}
              style={{ background: color.hex, cursor: color.image ? 'pointer' : 'default' }}
              title={color.name}
              onClick={() => color.image && setColorName(color.name)}
            />
          ))}
        </div>
        <div className="price">
          <b>{money(product.price)}</b>
          {product.oldPrice && <s>{money(product.oldPrice)}</s>}
        </div>
      </div>
    </article>
  )
}
