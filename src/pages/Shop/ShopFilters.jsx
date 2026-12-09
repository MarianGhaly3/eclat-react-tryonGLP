// Shop-Side: category · try-on ready · max price · colour.
// A sticky column on desktop and inside a drawer on phones (see Shop.jsx).
import { COLOR_FAMILIES, MAX_PRICE } from '../../utils/catalog'
import { money } from '../../utils/format'

export default function ShopFilters({
  categories, products, selectedCategories, toggleCategory,
  tryOnOnly, setTryOnOnly, maxPrice, setMaxPrice, colors, toggleColor, reset,
}) {
  return (
    <>
      <div className="fgroup">
        <h4>Category</h4>
        {categories.map((category) => (
          <label className="check" key={category.id}>
            <input type="checkbox" checked={selectedCategories.includes(category.id)} onChange={() => toggleCategory(category.id)} />
            {category.name}
            <small>{products.filter((p) => p.category === category.id).length}</small>
          </label>
        ))}
      </div>

      <div className="fgroup">
        <label className="toggle">
          Try-on ready
          <input type="checkbox" checked={tryOnOnly} onChange={(e) => setTryOnOnly(e.target.checked)} />
        </label>
      </div>

      <div className="fgroup">
        <h4>Max price</h4>
        <input className="range" type="range" min="20" max={MAX_PRICE} step="5" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} aria-label="Maximum price" />
        <div className="range-vals"><span>$20</span><span>Up to {money(maxPrice)}</span></div>
      </div>

      <div className="fgroup">
        <h4>Color</h4>
        <div className="color-dots">
          {COLOR_FAMILIES.map((family) => (
            <button
              key={family.name}
              className={colors.includes(family.name) ? 'on' : ''}
              style={{ background: family.hex }}
              title={family.name}
              aria-label={family.name}
              aria-pressed={colors.includes(family.name)}
              onClick={() => toggleColor(family.name)}
            />
          ))}
        </div>
      </div>

      <div className="fgroup" style={{ border: 0 }}>
        <button className="btn btn-ghost btn-sm btn-block" onClick={reset}>Clear all filters</button>
      </div>
    </>
  )
}
