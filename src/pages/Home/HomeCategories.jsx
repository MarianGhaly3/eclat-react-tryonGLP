// Home-Categories: "Trending categories" tiles
import { Link } from 'react-router-dom'
import { useProducts } from '../../context/ProductsContext'
import { asset } from '../../utils/format'

export default function HomeCategories() {
  const { categories, products } = useProducts()

  return (
    <section className="container-x sec-sm">
      <div className="sec-head rv">
        <div><span className="eyebrow">Shop by category</span><h2 className="h2 mt-2.5">Trending <em>categories</em></h2></div>
        <Link className="link-more" to="/shop">View all <i className="fa-solid fa-arrow-right" /></Link>
      </div>

      <div className="grid snap-x snap-mandatory grid-cols-[repeat(6,42%)] gap-4 overflow-x-auto pb-1.5 -mr-[clamp(16px,4vw,40px)] [scrollbar-width:none] md:mr-0 md:grid-cols-3 md:overflow-visible lg:grid-cols-6">
        {categories.map((category) => (
          <Link className="cat rv" to={`/category/${category.id}`} key={category.id}>
            <div className="img"><img src={asset(category.image)} alt={category.name} loading="lazy" /></div>
            <span className="cam" aria-hidden="true"><i className="fa-solid fa-camera" /></span>
            <div className="lbl">
              <strong>{category.shortName}</strong>
              <small>{products.filter((p) => p.category === category.id).length} items</small>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
