// Home-MixMatch: fan of looks + "Start styling" button
import { Link } from 'react-router-dom'
import { asset } from '../../utils/format'

const FAN = [
  { image: 'img/look1.webp', alt: 'Cat-eye sunglasses look' },
  { image: 'img/look2.webp', alt: 'Round glasses and pearl earrings look' },
  { image: 'img/look3.webp', alt: 'Gold hoops and rose lip look' },
]

export default function HomeMixMatch() {
  return (
    <section className="container-x sec-sm">
      <div className="look-banner grid items-center gap-6 p-6 md:grid-cols-[1.1fr_1fr] md:p-[clamp(28px,4vw,56px)]">
        <i className="spark k1" /><i className="spark k2" /><i className="spark k3" />
        <div className="fan order-first h-[230px] md:order-none md:h-[340px]">
          {FAN.map((item) => <figure key={item.image}><img src={asset(item.image)} alt={item.alt} /></figure>)}
        </div>
        <div>
          <span className="eyebrow">Mix &amp; Match</span>
          <h2 className="h2 mt-2.5">Create your<br /><em>perfect look</em></h2>
          <p className="mt-3.5 mb-6 max-w-[42ch] text-[17px] text-ink-2">Try multiple items together and see how they work as one outfit. Save looks, share them with a friend, then shop the whole set.</p>
          <Link className="btn btn-outline" to="/get-the-look">Start styling <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      </div>
    </section>
  )
}
