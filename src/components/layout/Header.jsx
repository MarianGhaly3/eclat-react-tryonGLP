// Global-Nav: promo ticker + header navigation (logo, links, search, saved looks, bag).
import { Fragment, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from 'react-use-cart'
import { useProducts } from '../../context/ProductsContext'
import { useStore } from '../../context/StoreContext'
import { useUI } from '../../context/UIContext'
import { asset } from '../../utils/format'

const TICKER = ['Free shipping over $60', 'Try anything live before you buy', '30-day returns', 'New: AI shade finder']

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { products, categories } = useProducts()
  const { savedIds } = useStore()
  const { totalItems: cartCount } = useCart() // number of pieces in the bag
  const { openDrawer, openStudio } = useUI()

  // Add a shadow once the page has scrolled a little
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Search box: on the Shop page it filters live through ?q=, elsewhere Enter opens the Shop.
  const onShop = pathname === '/shop'
  const [typed, setTyped] = useState('')
  const searchValue = onShop ? params.get('q') || '' : typed

  const onSearchChange = (value) => {
    if (!onShop) return setTyped(value)
    const next = new URLSearchParams(params)
    if (value) next.set('q', value)
    else next.delete('q')
    setParams(next, { replace: true })
  }
  const onSearchKey = (e) => {
    if (e.key === 'Enter' && !onShop && typed.trim()) navigate(`/shop?q=${encodeURIComponent(typed.trim())}`)
  }

  const linkClass = (active) => (active ? 'navlink active' : 'navlink')
  // The ticker text is repeated 4 times so the scrolling loop never shows a gap
  const ticker = Array(4).fill(TICKER).flat().map((text, i) => (
    <Fragment key={i}><span>{text}</span><span>✦</span></Fragment>
  ))

  return (
    <header className={scrolled ? 'topbar scrolled' : 'topbar'}>
      <div className="promo"><div className="promo-track">{ticker}</div></div>

      <div className="container-x relative flex h-[62px] items-center gap-2 md:h-[72px] md:gap-7">
        <button className="icon-btn md:hidden" onClick={() => openDrawer('menu')} aria-label="Open menu">
          <i className="fa-solid fa-bars" />
        </button>

        <Link className="brand absolute left-1/2 -translate-x-1/2 items-center md:static md:translate-x-0 md:items-start" to="/" aria-label="ÉCLAT home">
          <span className="brand-name">ÉCLAT</span>
          <span className="brand-sub">Virtual Try-On</span>
        </Link>

        <nav className="ml-3 hidden gap-1.5 md:flex" aria-label="Main">
          <Link to="/" className={linkClass(pathname === '/')}>Home</Link>
          <Link to="/shop" className={linkClass(pathname === '/shop' && params.get('sort') !== 'new')}>Shop</Link>

          <div className="dd">
            <Link to="/category/eyewear" className={linkClass(pathname.startsWith('/category'))}>
              Categories <i className="fa-solid fa-chevron-down" />
            </Link>
            <div className="dd-panel">
              {categories.map((category) => (
                <Link key={category.id} to={`/category/${category.id}`}>
                  <img src={asset(category.image)} alt="" />
                  <div>
                    <strong>{category.name}</strong>
                    <small>{products.filter((p) => p.category === category.id).length} pieces</small>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <button className="navlink" onClick={() => openStudio()}>Try-On Studio</button>
          <Link to="/shop?sort=new" className={linkClass(pathname === '/shop' && params.get('sort') === 'new')}>New In</Link>
        </nav>

        <div className="ml-auto flex items-center gap-0 md:gap-1.5">
          <label className="search hidden w-[200px] md:flex lg:w-[260px]">
            <i className="fa-solid fa-magnifying-glass" />
            <input
              type="search"
              placeholder="Search glasses, lipstick…"
              autoComplete="off"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={onSearchKey}
            />
          </label>
          <button className="icon-btn md:hidden" onClick={() => openDrawer('search')} aria-label="Search">
            <i className="fa-solid fa-magnifying-glass" />
          </button>
          <button className="icon-btn hidden md:grid" onClick={() => openDrawer('looks')} aria-label="Saved looks">
            <i className="fa-regular fa-heart" />
            {savedIds.length > 0 && <span className="badge">{savedIds.length}</span>}
          </button>
          <button className="icon-btn" onClick={() => openDrawer('cart')} aria-label="Shopping bag">
            <i className="fa-solid fa-bag-shopping" />
            {/* the key makes the badge "bump" every time the number changes */}
            {cartCount > 0 && <span key={cartCount} className="badge bump">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}
