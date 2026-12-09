import { createContext, useContext, useMemo } from 'react'
import { useCart } from 'react-use-cart'
import useLocalStorage from '../hooks/useLocalStorage'
import { calculateTotals, PROMOS } from '../utils/cart'
import { useProducts } from './ProductsContext'
import { useUI } from './UIContext'

// The shop logic that sits next to the bag: adding products with a colour, the quantity limit,
// saved pieces (My Looks), the promo code and the last order.
//
// The bag itself (items, totals, localStorage) is handled by the react-use-cart library:
//   <CartProvider> in main.jsx  +  useCart() in any component.
// Each bag item is { id, productId, color, price, quantity, itemTotal }.
const StoreContext = createContext(null)

const MAX_QTY = 9

// react-use-cart needs ONE unique id per bag row. The same product in two colours is two rows.
const cartItemId = (productId, color) => `${productId}__${color}`

export function StoreProvider({ children }) {
  const { getProduct } = useProducts()
  const { showToast } = useUI()
  const cart = useCart()

  const [wishIds, setWishIds] = useLocalStorage('eclat.wish', [])
  const [promoCode, setPromoCode] = useLocalStorage('eclat.promo', null)
  const [lastOrder, setLastOrder] = useLocalStorage('eclat.lastOrder', null)

  /* ---- Bag (uses react-use-cart) ---- */
  const addToCart = (productId, color, qty = 1, { silent = false } = {}) => {
    const product = getProduct(productId)
    if (!product) return
    const chosenColor = color || product.colors[0].name
    const id = cartItemId(productId, chosenColor)
    const inBag = cart.getItem(id)

    if (inBag) {
      cart.updateItemQuantity(id, Math.min(MAX_QTY, inBag.quantity + qty))
    } else {
      cart.addItem({ id, productId, color: chosenColor, price: product.price }, Math.min(MAX_QTY, qty))
    }
    if (!silent) showToast(`${product.name} added to your bag`)
  }

  /** + / − buttons. Going below 1 removes the item. */
  const changeQty = (id, delta) => {
    const item = cart.getItem(id)
    if (!item) return
    const next = Math.min(MAX_QTY, item.quantity + delta)
    if (next < 1) cart.removeItem(id)
    else cart.updateItemQuantity(id, next)
  }

  /* ---- Saved pieces ("My Looks") ---- */
  const savedIds = useMemo(() => wishIds.filter((id) => getProduct(id)), [wishIds, getProduct])
  const isSaved = (id) => savedIds.includes(id)

  const toggleSaved = (id) => {
    const nowSaved = !isSaved(id)
    setWishIds(nowSaved ? [...savedIds, id] : savedIds.filter((x) => x !== id))
    showToast(nowSaved ? 'Saved to My Looks' : 'Removed from My Looks')
  }
  const saveMany = (ids) => setWishIds([...new Set([...savedIds, ...ids])])

  /* ---- Promo code ---- */
  const applyPromo = (code) => {
    const clean = String(code).trim().toUpperCase()
    if (!PROMOS[clean]) return false
    setPromoCode(clean)
    return true
  }
  const clearPromo = () => setPromoCode(null)

  /* ---- Totals (method: 'standard' | 'express') ---- */
  // cartTotal and totalItems come from react-use-cart
  const getTotals = (method = 'standard') => calculateTotals(cart.cartTotal, cart.totalItems, promoCode, method)

  const value = {
    addToCart, changeQty,
    savedIds, isSaved, toggleSaved, saveMany,
    promoCode, applyPromo, clearPromo, getTotals,
    lastOrder, saveOrder: setLastOrder,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
