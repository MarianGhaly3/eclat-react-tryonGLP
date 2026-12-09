// Mobile search: type to see matching products.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DrawerHead } from '../Drawer'
import { useProducts } from '../../context/ProductsContext'
import { useUI } from '../../context/UIContext'
import { asset, money } from '../../utils/format'

export default function SearchDrawer() {
  const { products } = useProducts()
  const { closeDrawer } = useUI()
  const [query, setQuery] = useState('')

  const text = query.toLowerCase().trim()
  const results = text
    ? products.filter((p) => `${p.name} ${p.subcategory} ${p.category}`.toLowerCase().includes(text))
    : []

  return (
    <>
      <DrawerHead title="Search" onClose={closeDrawer} />
      <div className="drawer-body">
        <label className="search" style={{ width: '100%' }}>
          <i className="fa-solid fa-magnifying-glass" />
          <input type="search" placeholder="Search glasses, lipstick…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
        </label>

        <div style={{ marginTop: 12 }}>
          {text && results.length === 0 && <p className="muted">No matches.</p>}
          {results.map((product) => (
            <Link className="line-item" key={product.id} to={`/product/${product.id}`}>
              <img src={asset(product.image)} alt="" />
              <div><strong>{product.name}</strong><small>{money(product.price)}</small></div>
              <i className="fa-solid fa-arrow-right" />
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
