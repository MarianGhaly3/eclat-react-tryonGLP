import ProductCard from './ProductCard'

// A responsive grid of ProductCards.
//   promo   optional element placed after the 6th card (Shop page "See it on you" tile)
//   onReset called by the empty-state button
export default function ProductGrid({ products, promo, onReset }) {
  if (!products.length) {
    return (
      <div className="empty">
        <h3>Nothing matches — yet</h3>
        <p>Try widening the price range or clearing a filter.</p>
        {onReset && <button className="btn btn-primary" onClick={onReset}>Clear filters</button>}
      </div>
    )
  }

  const cards = products.map((product) => <ProductCard key={product.id} product={product} />)
  if (promo && products.length > 5) cards.splice(6, 0, promo)

  return <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">{cards}</div>
}
