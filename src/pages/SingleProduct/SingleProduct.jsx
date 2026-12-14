// Product page (/product/:productId): gallery on the left, details on the right,
// "More to try on" below, and an add-to-bag bar that appears on phones.
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Breadcrumb from '../../components/Breadcrumb'
import ProductCard from '../../components/ProductCard'
import { useProducts } from '../../context/ProductsContext'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import useScrolledPast from '../../hooks/useScrolledPast'
import { money } from '../../utils/format'
import ProductGallery from './ProductGallery'
import ProductInfo from './ProductInfo'

// Finds the product from the URL. ProductPage is keyed by the id,
// so opening another product resets the colour, quantity and gallery.
export default function SingleProduct() {
  const { productId } = useParams()
  const { getProduct } = useProducts()
  const product = getProduct(productId)

  if (!product) return <Navigate to="/shop" replace />
  return <ProductPage key={product.id} product={product} />
}

function ProductPage({ product }) {
  const { products, getCategory } = useProducts()
  const { addToCart } = useStore()
  const { openStudio } = useUI()
  const category = getCategory(product.category)

  // The choices are kept here because the info panel and the phone bar both use them
  const [color, setColor] = useState(product.colors[0].name)
  const [qty, setQty] = useState(1)

  // The phone bar appears once the main "Add to bag" button has scrolled out of view
  const addButtonRef = useRef(null)
  const addButtonGone = useScrolledPast(addButtonRef)

  useEffect(() => { document.title = `${product.name} — ÉCLAT` }, [product])

  const related = products.filter((p) => p.id !== product.id && (p.category === product.category || p.tryOn)).slice(0, 4)

  return (
    <div className="container-x pt-4 md:pt-5">
      {/* Product-Breadcrumb */}
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: category.name, to: `/category/${category.id}` }, { label: product.name }]} />

      <div className="mt-4 grid items-start gap-6 md:mt-5 md:grid-cols-[1.152fr_1fr] md:gap-14">
        <ProductGallery key={color} product={product} color={color} />
        <ProductInfo product={product} category={category} color={color} onColor={setColor} qty={qty} onQty={setQty} addButtonRef={addButtonRef} />
      </div>

      {/* Product-Related */}
      <section className="sec-sm mt-8 md:mt-14">
        <div className="sec-head rv">
          <div><span className="eyebrow">You may also like</span><h2 className="h2 mt-2.5">More to <em>try on</em></h2></div>
          <Link className="link-more" to={`/category/${category.id}`}>All {category.name.toLowerCase()} <i className="fa-solid fa-arrow-right" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {related.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>

      {/* Product-StickyBuy (phones) */}
      <div className={`sticky-buy${addButtonGone ? ' on' : ''} fixed inset-x-0 bottom-[76px] z-[55] flex gap-2.5 px-4 py-2.5 md:hidden`}>
        {product.tryOn && (
          <button className="btn btn-outline" onClick={() => openStudio({ products: [product.id], shades: { [product.id]: color } })}><i className="fa-solid fa-camera" /> Try on</button>
        )}
        <button className="btn btn-primary flex-1" onClick={() => addToCart(product.id, color, qty)}>Add · {money(product.price)}</button>
      </div>
    </div>
  )
}
