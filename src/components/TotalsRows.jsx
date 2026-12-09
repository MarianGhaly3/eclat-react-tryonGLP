import { money } from '../utils/format'

// Subtotal / promo / shipping / total rows, shared by the Bag summary and the Checkout summary.
export default function TotalsRows({ totals, showCount = false }) {
  const items = `${totals.count} ${totals.count === 1 ? 'item' : 'items'}`
  return (
    <>
      <div className="flex justify-between">
        <span className="text-ink-2">Subtotal{showCount && ` (${items})`}</span>
        <span>{money(totals.subtotal)}</span>
      </div>
      {totals.discount > 0 && (
        <div className="flex justify-between text-success">
          <span>Promo {totals.promoCode}</span>
          <span>−{money(totals.discount)}</span>
        </div>
      )}
      <div className="flex justify-between">
        <span className="text-ink-2">Shipping</span>
        <span>{totals.shipping ? money(totals.shipping) : 'Free'}</span>
      </div>
      <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
        <span>Total</span>
        <span>{money(totals.total)}</span>
      </div>
    </>
  )
}
