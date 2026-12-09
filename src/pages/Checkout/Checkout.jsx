// Checkout page (/checkout). It shows one of three screens:
//   the bag has items            -> the checkout form
//   the bag is empty + an order was just placed -> the confirmation
//   the bag is empty, no order   -> "Your bag is empty"
// This file keeps the form values, the validation and "Place order".
import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from 'react-use-cart'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import { formatCardNumber, formatExpiry, onlyDigits } from '../../utils/format'
import CheckoutForm from './CheckoutForm'
import CheckoutSummary from './CheckoutSummary'
import CheckoutSuccess from './CheckoutSuccess'

/* ---- Validation: each rule gets the typed text and returns true when it is OK ---- */
const digits = (text) => text.replace(/\D/g, '')
const filled = (min) => (text) => text.trim().length >= min

function isFutureExpiry(text) {
  const match = text.match(/^(\d{2}) \/ (\d{2})$/) // "MM / YY"
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const now = new Date()
  return month >= 1 && month <= 12 && (year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1))
}

const RULES = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
  phone: (v) => !v || digits(v).length >= 7, // optional
  first: filled(1),
  last: filled(1),
  addr: filled(4),
  city: filled(1),
  zip: filled(3),
  card: (v) => digits(v).length >= 13 && digits(v).length <= 19,
  cname: filled(2),
  exp: isFutureExpiry,
  cvc: (v) => /^\d{3,4}$/.test(v),
}

// Fields that are re-formatted while the shopper types
const FORMAT = { card: formatCardNumber, exp: formatExpiry, cvc: (v) => onlyDigits(v, 4) }

const EMPTY = {
  email: '', phone: '', first: '', last: '', addr: '', apt: '', city: '', zip: '',
  country: 'United States', card: '', cname: '', exp: '', cvc: '',
}

export default function Checkout() {
  const { items, isEmpty, emptyCart } = useCart()
  const { getTotals, lastOrder, saveOrder, clearPromo } = useStore()
  const { showToast } = useUI()

  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({}) // { fieldName: true } for every field that is wrong
  const [method, setMethod] = useState('standard') // delivery: 'standard' | 'express'

  const screen = !isEmpty ? 'form' : lastOrder ? 'success' : 'empty'
  const totals = getTotals(method)

  // Typing in a field (the input's name matches a key of values)
  const change = (event) => {
    const { name, value } = event.target
    const text = FORMAT[name] ? FORMAT[name](value) : value
    setValues({ ...values, [name]: text })
    if (errors[name]) setErrors({ ...errors, [name]: !RULES[name](text) }) // re-check a field that showed an error
  }

  // Leaving a field that has text: check it
  const blur = (event) => {
    const { name } = event.target
    if (RULES[name] && values[name]) setErrors({ ...errors, [name]: !RULES[name](values[name]) })
  }

  const placeOrder = (event) => {
    event.preventDefault()

    // Check every field; if some are wrong, mark them and jump to the first one
    const wrong = Object.keys(RULES).filter((name) => !RULES[name](values[name]))
    setErrors(Object.fromEntries(wrong.map((name) => [name, true])))
    if (wrong.length) {
      const field = document.getElementById(`f-${wrong[0]}`)
      field.scrollIntoView({ behavior: 'smooth', block: 'center' })
      field.focus({ preventScroll: true })
      showToast('Please check the highlighted fields')
      return
    }

    // Everything is fine: keep a copy of the order for the confirmation, then empty the bag
    saveOrder({
      no: `EC-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      items,
      totals,
      method,
      name: values.first.trim(),
      email: values.email.trim(),
      ship: [values.addr.trim(), values.apt.trim(), `${values.city.trim()} ${values.zip.trim()}`, values.country].filter(Boolean),
    })
    clearPromo()
    emptyCart()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /* ---- Checkout-Steps: Bag → Checkout → Confirmation ---- */
  const done = screen === 'success'
  const STEPS = ['Bag', 'Checkout', 'Confirmation']
  const stepClass = (i) => (done ? (i < 2 ? 'done' : 'on') : i === 0 ? 'done' : i === 1 ? 'on' : '')

  return (
    <>
      {/* Checkout-Header: a minimal header */}
      <header className="topbar">
        <div className="container-x relative flex h-[64px] items-center justify-between gap-4 md:h-[76px]">
          <Link className="brand" to="/" aria-label="ÉCLAT home"><span className="brand-name">ÉCLAT</span><span className="brand-sub">Virtual Try-On</span></Link>
          <span className="flex items-center gap-2 text-sm font-medium text-ink-2"><i className="fa-solid fa-lock text-primary" /> Secure checkout</span>
          <Link className="link-more" to="/cart" aria-label="Back to bag"><i className="fa-solid fa-arrow-left" /> <span className="hidden sm:inline">Back to bag</span></Link>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="min-h-[70vh] overflow-x-clip outline-none">
        <div className="container-x pt-5 pb-16 md:pt-8 md:pb-24">
          {screen !== 'empty' && (
            <div className="stepper mx-auto mb-7 max-w-[560px] md:mb-10" aria-label="Progress">
              {STEPS.map((label, i) => (
                <Fragment key={label}>
                  <span className={`flex items-center gap-2.5 ${stepClass(i)}`}>
                    <span className="dot">{stepClass(i) === 'done' || done ? <i className="fa-solid fa-check" /> : i + 1}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </span>
                  {i < STEPS.length - 1 && <i className="bar" />}
                </Fragment>
              ))}
            </div>
          )}

          {screen === 'empty' && (
            <div className="empty mx-auto max-w-[640px]">
              <h3 className="font-display">Your bag is empty</h3>
              <p>Add a few pieces before checking out.</p>
              <Link className="btn btn-primary" to="/shop">Shop the collection</Link>
            </div>
          )}

          {screen === 'form' && (
            <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
              <form id="checkoutForm" className="flex flex-col gap-5" onSubmit={placeOrder} noValidate autoComplete="on">
                <CheckoutForm form={{ values, errors, change, blur }} method={method} onMethod={setMethod} getTotals={getTotals} />
              </form>
              <CheckoutSummary items={items} totals={totals} />
            </div>
          )}

          {screen === 'success' && <CheckoutSuccess order={lastOrder} />}
        </div>
      </main>

      {/* Checkout-Footer */}
      <footer className="footer pt-8 pb-8">
        <div className="container-x foot-base flex flex-wrap justify-between gap-3">
          <span>© 2026 ÉCLAT</span>
          <span>Secure checkout · 30-day returns · Free shipping over $60</span>
        </div>
      </footer>
    </>
  )
}
