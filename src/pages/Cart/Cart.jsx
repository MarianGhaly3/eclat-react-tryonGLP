// Cart page (/cart). Everything on the page is in this one file, from top to bottom:
//   1. breadcrumb + title      2. free-shipping bar + the items      3. order summary + promo code
//   4. "Complete your look" suggestions      5. sticky checkout bar (phones only)
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from 'react-use-cart'
import Breadcrumb from '../../components/Breadcrumb'
import ProductCard from '../../components/ProductCard'
import TotalsRows from '../../components/TotalsRows'
import { useProducts } from '../../context/ProductsContext'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import { asset, money } from '../../utils/format'
import { colorImage } from '../../utils/catalog'

export default function Cart() {
  const { items, isEmpty, removeItem } = useCart() // the bag (react-use-cart)
  const { products, getProduct, getCategory } = useProducts()
  const { changeQty, isSaved, toggleSaved, applyPromo, clearPromo, getTotals } = useStore()
  const { showToast, openStudio } = useUI()

  const [code, setCode] = useState('')         // text typed in the promo box
  const [invalid, setInvalid] = useState(false) // show "That code isn't valid"
  const totals = getTotals()

  const remove = (id) => {
    removeItem(id)
    showToast('Removed from your bag')
  }

  const submitCode = (event) => {
    event.preventDefault()
    if (!code.trim()) return
    const ok = applyPromo(code)
    setInvalid(!ok)
    if (ok) {
      setCode('')
      showToast('Promo code applied')
    }
  }

  // "Complete your look": the 4 most-reviewed try-on products that are not in the bag yet
  const inBag = items.map((item) => item.productId)
  const suggestions = products
    .filter((p) => p.tryOn && !inBag.includes(p.id))
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 4)

  return (
    <div className="container-x pt-4 pb-24 md:pt-5 md:pb-0">
      {/* 1. Cart-Head */}
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
      <header className="mt-4 mb-6 flex items-end justify-between gap-4 md:mt-5 md:mb-8">
        <div>
          <span className="eyebrow">Shopping bag</span>
          <h1 className="h2 mt-2.5">Your <em>bag</em></h1>
        </div>
        <Link className="link-more hidden md:inline-flex" to="/shop">Continue shopping <i className="fa-solid fa-arrow-right" /></Link>
      </header>

      {isEmpty ? (
        /* Cart-Empty */
        <div className="empty">
          <h3 className="font-display">Your bag is empty</h3>
          <p>Try something on — you’ll know when it’s the one.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link className="btn btn-primary" to="/shop">Shop the collection</Link>
            <button className="btn btn-ghost" onClick={() => openStudio()}><i className="fa-solid fa-camera" /> Open live try-on</button>
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
          <div className="flex flex-col gap-4">
            {/* 2a. Cart-ShipBar: free-shipping progress */}
            <div className="panel p-5">
              <div className="mb-3 flex items-center gap-2.5 text-[15px] font-medium">
                <i className="fa-solid fa-truck text-primary" />
                <span>
                  {totals.remainingForFreeShipping > 0
                    ? <>Add <b>{money(totals.remainingForFreeShipping)}</b> more for <b>free shipping</b></>
                    : <>You’ve unlocked <b>free shipping</b> 🎉</>}
                </span>
              </div>
              <div className="ship-bar"><span style={{ width: `${totals.freeShippingProgress * 100}%` }} /></div>
            </div>

            {/* 2b. Cart-Items: one row per product */}
            <div className="panel divide-y divide-line overflow-hidden">
              {items.map((item) => {
                const product = getProduct(item.productId)
                const link = `/product/${product.id}`
                return (
                  <div className="cart-line" key={item.id}>
                    <Link to={link}><img src={asset(colorImage(product, item.color))} alt="" /></Link>

                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link className="block text-base font-semibold" to={link}>{product.name}</Link>
                          <small className="text-[13px] text-muted">{getCategory(product.category).shortName} · {item.color}</small>
                        </div>
                        <b className="text-base">{money(item.itemTotal)}</b>
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                        <div className="qty !h-[38px]">
                          <button onClick={() => changeQty(item.id, -1)} aria-label="Decrease quantity">−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => changeQty(item.id, 1)} aria-label="Increase quantity">+</button>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <button className="rounded-lg px-2.5 py-1.5 text-muted hover:text-primary" onClick={() => toggleSaved(product.id)}>
                            <i className={`fa-${isSaved(product.id) ? 'solid' : 'regular'} fa-heart`} /> <span className="hidden sm:inline">Save</span>
                          </button>
                          <button className="rounded-lg px-2.5 py-1.5 text-muted hover:text-primary" onClick={() => remove(item.id)} aria-label={`Remove ${product.name}`}>
                            <i className="fa-regular fa-trash-can" /> <span className="hidden sm:inline">Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 3. Cart-Summary: totals, promo code, checkout button */}
          <aside className="panel flex flex-col gap-4 p-5 md:sticky md:top-[96px] md:p-6" aria-label="Order summary">
            <h2 className="font-display text-[24px] font-medium">Order summary</h2>
            <div className="flex flex-col gap-2.5 text-[15px]"><TotalsRows totals={totals} showCount /></div>

            <div>
              <div className="opt-label">Promo code</div>
              <form className="code-row" onSubmit={submitCode}>
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="ECLAT10" autoComplete="off" aria-label="Promo code" />
                <button className="btn btn-ghost btn-sm !h-[44px]">Apply</button>
              </form>
              <p className="mt-2 min-h-[18px] text-[13px]">
                {totals.promoCode && (
                  <>
                    <span className="text-success"><i className="fa-solid fa-circle-check" /> {totals.promoCode} applied — {totals.promo.label}</span>{' '}
                    <button className="underline text-muted" onClick={clearPromo}>Remove</button>
                  </>
                )}
                {invalid && !totals.promoCode && <span style={{ color: '#D7263D' }}>That code isn’t valid. Try ECLAT10 or FREESHIP.</span>}
              </p>
            </div>

            <Link className="btn btn-primary btn-block" to="/checkout"><i className="fa-solid fa-lock" /> Checkout securely</Link>
            <ul className="grid gap-2 text-[13px] text-ink-2">
              <li><i className="fa-solid fa-rotate-left w-5 text-primary" /> 30-day easy returns</li>
              <li><i className="fa-solid fa-shield-halved w-5 text-primary" /> Secure, encrypted checkout</li>
            </ul>
          </aside>
        </div>
      )}

      {/* 4. Cart-Recommended */}
      <section className="sec-sm mt-6 md:mt-10">
        <div className="sec-head rv">
          <div><span className="eyebrow">Pairs well with</span><h2 className="h2 mt-2.5">Complete your <em>look</em></h2></div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {suggestions.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* 5. Cart-StickyCheckout (phones) */}
      {!isEmpty && (
        <div className="sticky-buy on fixed inset-x-0 bottom-0 z-[55] flex items-center gap-3 px-4 py-3 md:hidden">
          <div className="flex-1 leading-tight">
            <small className="text-muted">Total</small>
            <div className="text-lg font-semibold">{money(totals.total)}</div>
          </div>
          <Link className="btn btn-primary" to="/checkout"><i className="fa-solid fa-lock" /> Checkout</Link>
        </div>
      )}
    </div>
  )
}
