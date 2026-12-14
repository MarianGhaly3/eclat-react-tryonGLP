// Checkout-Success: the confirmation shown after "Place order" (check badge, order number, recap)
import { Link } from 'react-router-dom'
import { money } from '../../utils/format'
import TotalsRows from '../../components/TotalsRows'
import { OrderLines } from './CheckoutSummary'

export default function CheckoutSuccess({ order }) {
  return (
    <section className="mx-auto max-w-[640px] text-center">
      <div className="check-badge mx-auto mb-6 pop"><i className="fa-solid fa-check" /></div>
      <span className="eyebrow justify-center">Order confirmed</span>
      <h1 className="h2 mt-3">Thank you, {order.name}</h1>
      <p className="muted mx-auto mt-3 max-w-[46ch]">Your order is confirmed. A confirmation is on its way to {order.email}, and the courier will call {order.phone} before delivery.</p>

      <div className="panel mt-8 p-5 text-left md:p-6">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-4">
          <span className="muted text-sm">Order number</span>
          <b className="font-mono text-base tracking-wide">{order.no}</b>
        </div>
        <div className="flex flex-col gap-3.5"><OrderLines items={order.items} /></div>
        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-[15px]"><TotalsRows totals={order.totals} /></div>
        <div className="mt-4 grid gap-1 border-t border-line pt-4 text-sm text-ink-2">
          <b className="text-ink">Shipping to</b>
          {order.ship.map((line) => <span key={line}>{line}</span>)}
          <span className="mt-1">Payment: cash on delivery · pay {money(order.totals.total)} when it arrives</span>
          <span>{order.method === 'express' ? 'Express · 1–2 business days' : 'Standard · 3–5 business days'}</span>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link className="btn btn-primary" to="/shop">Continue shopping</Link>
        <Link className="btn btn-ghost" to="/">Back to home</Link>
      </div>
    </section>
  )
}
