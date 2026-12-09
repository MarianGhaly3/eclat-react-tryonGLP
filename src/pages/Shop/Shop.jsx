// Shop page (/shop). The filters live in the URL, so links like /shop?cat=makeup&tryon=1 work:
//   ?q=text  ?cat=id (can repeat)  ?tryon=1  ?sort=value
// Max price and colours are kept in normal React state.
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Breadcrumb from '../../components/Breadcrumb'
import Drawer, { DrawerHead } from '../../components/Drawer'
import ProductGrid from '../../components/ProductGrid'
import SortSelect from '../../components/SortSelect'
import { useProducts } from '../../context/ProductsContext'
import { useUI } from '../../context/UIContext'
import { MAX_PRICE, SORT_OPTIONS, filterProducts } from '../../utils/catalog'
import { asset } from '../../utils/format'
import ShopFilters from './ShopFilters'

export default function Shop() {
  const { products, categories, getCategory } = useProducts()
  const { openStudio } = useUI()
  const [params, setParams] = useSearchParams()
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE)
  const [colors, setColors] = useState([])
  const [filtersOpen, setFiltersOpen] = useState(false) // the filter drawer on phones

  /* ---- read the filters from the URL ---- */
  const query = params.get('q') || ''
  const tryOnOnly = params.get('tryon') === '1'
  const selectedCategories = params.getAll('cat').filter((id) => getCategory(id))
  const sort = SORT_OPTIONS.some((o) => o.value === params.get('sort')) ? params.get('sort') : 'featured'

  /* ---- change the URL: copy the params, edit the copy, save it ---- */
  const updateUrl = (edit) => {
    const next = new URLSearchParams(params)
    edit(next)
    setParams(next, { replace: true })
  }
  const setCategories = (ids) => updateUrl((next) => {
    next.delete('cat')
    ids.forEach((id) => next.append('cat', id))
  })
  const toggleCategory = (id) =>
    setCategories(selectedCategories.includes(id) ? selectedCategories.filter((x) => x !== id) : [...selectedCategories, id])
  const setTryOnOnly = (on) => updateUrl((next) => (on ? next.set('tryon', '1') : next.delete('tryon')))
  const setSort = (value) => updateUrl((next) => next.set('sort', value))
  const toggleColor = (name) => setColors(colors.includes(name) ? colors.filter((c) => c !== name) : [...colors, name])
  const reset = () => {
    setParams(new URLSearchParams(), { replace: true })
    setMaxPrice(MAX_PRICE)
    setColors([])
  }

  const results = filterProducts(products, { categories: selectedCategories, tryOnOnly, maxPrice, colors, query, sort }, getCategory)
  const tryOnCount = products.filter((p) => p.tryOn).length

  // All the filter controls are passed to ShopFilters (it is used twice: sidebar + phone drawer)
  const filters = { categories, products, selectedCategories, toggleCategory, tryOnOnly, setTryOnOnly, maxPrice, setMaxPrice, colors, toggleColor, reset }

  // The "See it on you" tile that sits inside the grid
  const promoTile = (
    <div key="promo" className="promo-card rv col-span-2 flex flex-col justify-between gap-4 p-5 md:p-7">
      <img src={asset('img/look1.webp')} alt="" />
      <span className="pill pill-live" style={{ alignSelf: 'flex-start', position: 'relative' }}><span className="dot-live" />Live studio</span>
      <h3 className="text-[26px] leading-tight md:text-[32px]">Not sure? <em>See it on you.</em></h3>
      <p className="max-w-[34ch]">Open the camera and try every piece on this page in one session.</p>
      <button className="btn self-start" onClick={() => openStudio()}><i className="fa-solid fa-camera" /> Open camera</button>
    </div>
  )

  return (
    <div className="container-x pt-4 md:pt-5">
      {/* Shop-Hero */}
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Shop' }]} />
      <section className="page-hero reveal mt-4 flex flex-col items-start justify-between gap-5 p-[22px] md:mt-5 md:flex-row md:items-center md:px-9 md:py-7">
        <div>
          <span className="eyebrow">The collection</span>
          <h1 className="h2 mt-2.5">Shop <em>all</em></h1>
          <p className="muted mt-3 text-[15px] md:text-base">{products.length} pieces — {tryOnCount} ready to try live on camera.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openStudio()}><i className="fa-solid fa-camera" /> Try everything live</button>
      </section>

      {/* Shop-QuickCats: one-tap category chips */}
      <div className="chips-row mt-3.5 mb-6" role="group" aria-label="Quick category filter">
        <button className={selectedCategories.length === 0 ? 'chip active' : 'chip'} onClick={() => setCategories([])}>All</button>
        {categories.map((category) => {
          const active = selectedCategories.length === 1 && selectedCategories[0] === category.id
          return <button key={category.id} className={active ? 'chip active' : 'chip'} onClick={() => setCategories([category.id])}>{category.name}</button>
        })}
      </div>

      <div className="grid gap-8 md:grid-cols-[260px_minmax(0,1fr)]">
        {/* Shop-Side: filters column (desktop) */}
        <aside className="hidden self-start md:sticky md:top-[96px] md:block" aria-label="Filters">
          <ShopFilters {...filters} />
        </aside>

        <div>
          {/* Shop-Toolbar */}
          <div className="mb-4 flex items-center gap-3 md:mb-5">
            <button className="btn btn-ghost btn-sm md:hidden" onClick={() => setFiltersOpen(true)}><i className="fa-solid fa-sliders" /> Filters</button>
            <span className="muted text-sm">{results.length} {results.length === 1 ? 'item' : 'items'}</span>
            <SortSelect value={sort} onChange={setSort} />
          </div>

          {/* Shop-Grid */}
          <div className="pb-12 md:pb-16"><ProductGrid products={results} promo={promoTile} onReset={reset} /></div>
        </div>
      </div>

      {/* Shop-Side: the same filters inside a drawer (phones) */}
      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <DrawerHead title="Filters" onClose={() => setFiltersOpen(false)} />
        <div className="drawer-body"><ShopFilters {...filters} /></div>
        <div className="drawer-foot">
          <button className="btn btn-primary btn-block" onClick={() => setFiltersOpen(false)}>Show {results.length} items</button>
        </div>
      </Drawer>
    </div>
  )
}
