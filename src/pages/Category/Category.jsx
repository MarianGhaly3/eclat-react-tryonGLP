// Category page (/category/eyewear ...): hero, category switch, guide, sub-category filter, grid.
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Breadcrumb from '../../components/Breadcrumb'
import ProductCard from '../../components/ProductCard'
import ProductGrid from '../../components/ProductGrid'
import SortSelect from '../../components/SortSelect'
import { useProducts } from '../../context/ProductsContext'
import { useUI } from '../../context/UIContext'
import { filterProducts } from '../../utils/catalog'
import { asset } from '../../utils/format'
import CategoryGuide from './CategoryGuide'

// Finds the category from the URL. CategoryPage is keyed by the id,
// so moving to another category starts again with fresh filters.
export default function Category() {
  const { categoryId } = useParams()
  const { getCategory } = useProducts()
  const category = getCategory(categoryId)

  if (!category) return <Navigate to="/shop" replace />
  return <CategoryPage key={category.id} category={category} />
}

function CategoryPage({ category }) {
  const { products, categories, getCategory } = useProducts()
  const { openStudio } = useUI()
  const [subcategory, setSubcategory] = useState('') // '' = all
  const [sort, setSort] = useState('featured')
  const switchRef = useRef(null)

  useEffect(() => { document.title = `${category.name} — ÉCLAT` }, [category])

  // On phones, scroll the category pills so the current one is visible
  useEffect(() => {
    const active = switchRef.current.querySelector('.active')
    if (active && window.innerWidth < 901) switchRef.current.scrollLeft = active.offsetLeft - 16
  }, [category])

  const inCategory = products.filter((p) => p.category === category.id)
  const tryOnCount = inCategory.filter((p) => p.tryOn).length
  const results = filterProducts(inCategory, { subcategory, sort }, getCategory)
  const pairs = products.filter((p) => p.category !== category.id && p.tryOn).slice(0, 4) // "Complete the look"
  const count = `${results.length} ${results.length === 1 ? 'item' : 'items'}`

  return (
    <div className="container-x pt-4 md:pt-5">
      {/* Category-Hero */}
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: category.name }]} />
      <section className="cat-hero reveal mt-4 md:mt-5">
        <img src={asset(category.banner)} alt="" />
        <div className="inner">
          <span className="eyebrow">{tryOnCount ? `${tryOnCount} try-on ready` : 'New season'}</span>
          <h1 className="h1 text-[clamp(36px,4.6vw,60px)]">{category.name}</h1>
          <p>{category.description}</p>
          <div className="hero-ctas flex flex-wrap gap-3">
            {tryOnCount > 0 && (
              <button className="btn btn-primary" onClick={() => openStudio({ category: category.id })}>
                <i className="fa-solid fa-camera" /> Try {category.shortName.toLowerCase()} live
              </button>
            )}
            <Link className="btn btn-ghost" to="/shop">All categories</Link>
          </div>
        </div>
      </section>

      {/* Category-Switch: links to the other categories */}
      <nav className="cat-switch mt-6 flex gap-3 overflow-x-auto pb-1" aria-label="Categories" ref={switchRef}>
        {categories.map((item) => (
          <Link key={item.id} to={`/category/${item.id}`} className={item.id === category.id ? 'active' : ''}>
            <img src={asset(item.image)} alt="" />{item.name}
          </Link>
        ))}
      </nav>

      <CategoryGuide category={category} />

      {/* Category-Toolbar: sub-category chips · count · sort */}
      <div className="mt-2 mb-5 flex flex-wrap items-center gap-3 md:mt-4">
        <div className="chips-row min-w-0 max-w-full" role="group" aria-label="Sub-categories">
          <button className={subcategory === '' ? 'chip active' : 'chip'} onClick={() => setSubcategory('')}>All {category.shortName.toLowerCase()}</button>
          {category.subcategories.map((name) => (
            <button key={name} className={subcategory === name ? 'chip active' : 'chip'} onClick={() => setSubcategory(name)}>{name}</button>
          ))}
        </div>
        <span className="muted hidden text-sm md:inline">{count}</span>
        <SortSelect value={sort} onChange={setSort} />
      </div>

      <div className="pb-6 md:pb-10"><ProductGrid products={results} onReset={() => setSubcategory('')} /></div>

      {/* Category-CompleteLook */}
      <section className="sec-sm">
        <div className="sec-head rv">
          <div><span className="eyebrow">Pairs well with</span><h2 className="h2 mt-2.5">Complete the <em>look</em></h2></div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {pairs.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
    </div>
  )
}
