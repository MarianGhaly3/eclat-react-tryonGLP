// Global-TabBar: bottom navigation on phones.
import { Link, useLocation } from 'react-router-dom'
import { useUI } from '../../context/UIContext'

export default function TabBar() {
  const { pathname } = useLocation()
  const { openDrawer, openStudio } = useUI()
  const on = (active) => (active ? 'on' : undefined)

  return (
    <nav className="tabbar md:hidden" aria-label="App">
      <Link to="/" className={on(pathname === '/')}><i className="fa-solid fa-house" />Home</Link>
      <Link to="/shop" className={on(pathname === '/shop')}><i className="fa-solid fa-bag-shopping" />Shop</Link>
      <button className="tab-cam" onClick={() => openStudio()} aria-label="Open live try-on">
        <span><i className="fa-solid fa-camera" /></span>Try-On
      </button>
      <Link to="/category/eyewear" className={on(pathname.startsWith('/category') || pathname.startsWith('/product'))}>
        <i className="fa-solid fa-table-cells-large" />Browse
      </Link>
      <button onClick={() => openDrawer('looks')}><i className="fa-regular fa-heart" />My Looks</button>
    </nav>
  )
}
