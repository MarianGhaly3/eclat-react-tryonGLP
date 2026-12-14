// Mini bag: a quick look at what is in the cart.
import { Link } from 'react-router-dom'
import { useCart } from 'react-use-cart'
import { DrawerHead } from '../Drawer'
import { useProducts } from '../../context/ProductsContext'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import { asset, money } from '../../utils/format'
import { colorImage } from '../../utils/catalog'

export default function CartDrawer() {
  const { getProduct } = useProducts()
  const { items, isEmpty } = useCart()
  const { changeQty, getTotals } = useStore()
  const { closeDrawer, openStudio } = useUI()
  const totals = getTotals()

  return (
    <>
      <DrawerHead title={`Your bag (${totals.count})`} onClose={closeDrawer} />

      <div className="drawer-body">
        {isEmpty && (
          <div className="empty" style={{ marginTop: 20 }}>
            <h3>Your bag is empty</h3>
            <p>Try something on — you’ll know when it’s the one.</p>
            <button className="btn btn-primary" onClick={() => openStudio()}>
              <i className="fa-solid fa-camera" /> Open live try-on
            </button>
          </div>
        )}

        {items.map((item) => {
          const product = getProduct(item.productId)
          return (
            <div className="line-item" key={item.id}>
              <img src={asset(colorImage(product, item.color))} alt="" />
              <div>
                <strong>{product.name}</strong>
                <small>{item.color}</small>
                <div className="qty">
                  <button onClick={() => changeQty(item.id, -1)} aria-label="Decrease">−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => changeQty(item.id, 1)} aria-label="Increase">+</button>
                </div>
              </div>
              <b>{money(item.itemTotal)}</b>
            </div>
          )
        })}
      </div>

      {!isEmpty && (
        <div className="drawer-foot">
          {totals.remainingForFreeShipping > 0 ? (
            <div className="pill pill-gold" style={{ justifyContent: 'center', padding: 8 }}>
              Add {money(totals.remainingForFreeShipping)} more for free shipping
            </div>
          ) : (
            <div className="pill" style={{ justifyContent: 'center', padding: 8, background: '#E4F3EC', color: 'var(--success)' }}>
              You’ve unlocked free shipping
            </div>
          )}
          <div className="sum"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          <div className="sum"><span>Shipping</span><span>{totals.shipping ? money(totals.shipping) : 'Free'}</span></div>
          <div className="sum total"><span>Total</span><span>{money(totals.total)}</span></div>
          <Link className="btn btn-ghost btn-block" to="/cart">View bag</Link>
          <Link className="btn btn-primary btn-block" to="/checkout">Checkout securely</Link>
        </div>
      )}
    </>
  )
}
