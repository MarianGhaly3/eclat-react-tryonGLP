// "My Looks": photos captured in the try-on studio + pieces saved with the heart button.
import { Link } from 'react-router-dom'
import { DrawerHead } from '../Drawer'
import { useProducts } from '../../context/ProductsContext'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import { asset, money } from '../../utils/format'

export default function LooksDrawer() {
  const { getProduct } = useProducts()
  const { savedIds } = useStore()
  const { capturedLooks, closeDrawer } = useUI()

  return (
    <>
      <DrawerHead title="My Looks" onClose={closeDrawer} />
      <div className="drawer-body">
        {capturedLooks.length > 0 && (
          <>
            <div className="opt-label">Captured looks</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {capturedLooks.map((photo, i) => (
                <img key={i} src={photo} alt="Captured look" style={{ borderRadius: 14, aspectRatio: '3/4', objectFit: 'cover' }} />
              ))}
            </div>
          </>
        )}

        <div className="opt-label">Saved pieces</div>
        {savedIds.length === 0 && (
          <p className="muted">Tap the heart on any piece — or snap a photo in the try-on studio — to keep it here.</p>
        )}
        {savedIds.map((id) => {
          const product = getProduct(id)
          return (
            <Link className="line-item" key={id} to={`/product/${id}`}>
              <img src={asset(product.image)} alt="" />
              <div><strong>{product.name}</strong><small>{money(product.price)}</small></div>
              <i className="fa-solid fa-arrow-right" />
            </Link>
          )
        })}
      </div>
    </>
  )
}
