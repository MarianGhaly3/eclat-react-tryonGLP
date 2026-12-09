// Product-Tabs: Details / Fit (Shade guide for makeup) / Reviews
import { REVIEWS } from '../../data/reviews'

const BAR_VALUES = [78, 15, 5, 1, 1] // % of 5★, 4★ … 1★ ratings (demo numbers)

function DetailsTab({ product }) {
  const material = {
    eyewear: 'Lightweight frame with spring hinges; 100% UV400 lenses',
    makeup: 'Long-wear, transfer-resistant formula; vegan & cruelty-free',
  }[product.category] || 'Recycled 18k gold vermeil over sterling silver; hypoallergenic'

  return (
    <ul>
      <li>{material}</li>
      <li>Best for: {product.fit}</li>
      <li>Includes ÉCLAT pouch and care card</li>
      <li>Virtual try-on: {product.tryOn ? 'Available — tracks live on camera' : 'Coming soon'}</li>
    </ul>
  )
}

function FitTab({ product }) {
  if (product.category === 'makeup') {
    return (
      <>
        <p style={{ margin: '0 0 10px' }}>Shades ranked by our AI for each undertone.</p>
        <div className="shade-row flex gap-3">
          {product.colors.map((color, index) => (
            <div className={index === 0 ? 'shade best' : 'shade'} key={color.name}>
              <i style={{ background: color.hex, width: 44, height: 44 }} />{color.name}
            </div>
          ))}
        </div>
      </>
    )
  }
  return (
    <ul>
      <li>Recommended face shapes: {product.fit}</li>
      {product.category === 'eyewear'
        ? <><li>Lens width 56mm · Bridge 17mm · Temple 145mm</li><li>Frame width 140mm — medium fit</li></>
        : <li>Drop length 28mm · Weight 4.2g per piece</li>}
      <li>Use the live try-on to get your personal fit score.</li>
    </ul>
  )
}

function ReviewsTab({ product }) {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 20, alignItems: 'center', marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 44, lineHeight: 1, color: 'var(--ink)' }}>{product.rating.toFixed(1)}</div>
          <div className="stars">{[1, 2, 3, 4, 5].map((n) => <i className="fa-solid fa-star" key={n} />)}</div>
        </div>
        <div className="bars">
          {BAR_VALUES.map((value, index) => (
            <div key={index}><span>{5 - index}★</span><i><b style={{ width: `${value}%` }} /></i><span>{value}%</span></div>
          ))}
        </div>
      </div>
      {REVIEWS.slice(0, 2).map((review) => (
        <p style={{ margin: '0 0 10px' }} key={review.name}>
          <strong>{review.name}</strong> · <span className="muted">verified try-on</span><br />“{review.text}”
        </p>
      ))}
    </>
  )
}

export default function ProductTabs({ product, tab, onTab }) {
  const tabs = [
    { id: 'details', label: 'Details' },
    { id: 'fit', label: product.category === 'makeup' ? 'Shade guide' : 'Fit' },
    { id: 'reviews', label: `Reviews (${product.reviewCount})` },
  ]

  return (
    <div id="pTabs">
      <div className="tab-btns" role="tablist">
        {tabs.map((item) => (
          <button key={item.id} className={tab === item.id ? 'on' : ''} role="tab" aria-selected={tab === item.id} onClick={() => onTab(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="tab-body">
        {tab === 'details' && <DetailsTab product={product} />}
        {tab === 'fit' && <FitTab product={product} />}
        {tab === 'reviews' && <ReviewsTab product={product} />}
      </div>
    </div>
  )
}
