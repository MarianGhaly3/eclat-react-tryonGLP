// Checkout-Summary: the items, the totals and the "Place order" button.
// OrderLines is also used by the confirmation screen.
import TotalsRows from '../../components/TotalsRows'
import { useProducts } from '../../context/ProductsContext'
import { asset, money } from '../../utils/format'
import { colorImage } from '../../utils/catalog'

export function OrderLines({ items }) {
  const { getProduct } = useProducts()
  return items.map((item) => {
    const product = getProduct(item.productId)
    return (
      <div className="sum-line" key={item.id}>
        <div className="th"><img src={asset(colorImage(product, item.color))} alt="" /><span className="q">{item.quantity}</span></div>
        <div className="min-w-0">
          <b className="block truncate text-[15px] font-semibold">{product.name}</b>
          <small className="text-[13px] text-muted">{item.color}</small>
        </div>
        <b className="text-[15px]">{money(item.itemTotal)}</b>
      </div>
    )
  })
}

export default function CheckoutSummary({ items, totals }) {
  return (
    <aside className="panel flex flex-col gap-4 p-5 md:sticky md:top-[96px] md:p-6" aria-label="Order summary">
      <h2 className="font-display text-[22px] font-medium md:text-2xl">Order summary</h2>
      <div className="flex flex-col gap-3.5"><OrderLines items={items} /></div>
      <div className="flex flex-col gap-2.5 border-t border-line pt-4 text-[15px]"><TotalsRows totals={totals} /></div>
      {/* form="checkoutForm": this button is outside the <form> but still submits it */}
      <button className="btn btn-primary btn-block !h-[54px]" type="submit" form="checkoutForm"><i className="fa-solid fa-check" /> Place order · Pay on delivery</button>
      <p className="text-center text-[12px] text-muted">By placing your order you agree to the ÉCLAT terms &amp; 30-day returns policy.</p>
    </aside>
  )
}
