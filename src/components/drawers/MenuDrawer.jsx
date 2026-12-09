// Mobile menu (opens from the left).
import { Link } from 'react-router-dom'
import { DrawerHead } from '../Drawer'
import { useProducts } from '../../context/ProductsContext'
import { useUI } from '../../context/UIContext'
import { asset } from '../../utils/format'

export default function MenuDrawer() {
  const { categories } = useProducts()
  const { closeDrawer, openStudio } = useUI()

  return (
    <>
      <DrawerHead onClose={closeDrawer}>
        <div className="brand"><span className="brand-name">ÉCLAT</span><span className="brand-sub">Virtual Try-On</span></div>
      </DrawerHead>
      <div className="drawer-body mnav">
        <Link to="/">Home</Link>
        <Link to="/shop">Shop all</Link>
        {categories.map((category) => (
          <Link key={category.id} to={`/category/${category.id}`}>
            <img src={asset(category.image)} alt="" />{category.name}
          </Link>
        ))}
        <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={() => openStudio()}>
          <i className="fa-solid fa-camera" /> Live Try-On Studio
        </button>
      </div>
    </>
  )
}
