// Home-Bestsellers: "Most tried this week"
import { Link } from 'react-router-dom'
import ProductCard from '../../components/ProductCard'
import { useProducts } from '../../context/ProductsContext'

const BESTSELLER_IDS = ['sol-aviator', 'lou-hoops', 'velvet-berry', 'fleur-pendant', 'mila-cateye', 'peach-blush', 'perla-drops', 'dusk-palette']

export default function HomeBestsellers() {
  const { getProduct } = useProducts()
  const bestsellers = BESTSELLER_IDS.map(getProduct).filter(Boolean)

  return (
    <section className="container-x sec-sm">
      <div className="sec-head rv">
        <div><span className="eyebrow">Most tried this week</span><h2 className="h2 mt-2.5">Bestsellers</h2></div>
        <Link className="link-more" to="/shop">Shop all <i className="fa-solid fa-arrow-right" /></Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {bestsellers.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  )
}
