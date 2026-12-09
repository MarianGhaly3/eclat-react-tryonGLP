import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { asset } from '../utils/format'

// Loads public/js/products.json once and shares products + categories with the whole app.
const ProductsContext = createContext(null)

export function ProductsProvider({ children }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch(asset('js/products.json'))
      .then((response) => response.json())
      .then(setData)
      .catch(() => setError(true))
  }, [])

  const value = useMemo(() => {
    if (!data) return null
    const { products, categories } = data
    return {
      products,
      categories,
      getProduct: (id) => products.find((p) => p.id === id),
      getCategory: (id) => categories.find((c) => c.id === id),
    }
  }, [data])

  if (error) return <p className="p-10 text-center">Could not load the products. Please refresh the page.</p>
  if (!value) return <p className="p-10 text-center text-muted">Loading…</p>

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
}

export const useProducts = () => useContext(ProductsContext)
