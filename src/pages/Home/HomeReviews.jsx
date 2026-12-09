// Home-Reviews: "Tried on. Loved." testimonials
import { REVIEWS } from '../../data/reviews'

export default function HomeReviews() {
  return (
    <section className="container-x sec-sm">
      <div className="sec-head rv"><div><span className="eyebrow">Real customers</span><h2 className="h2 mt-2.5">Tried on. <em>Loved.</em></h2></div></div>
      <div className="grid gap-4 md:grid-cols-3">
        {REVIEWS.map((review) => (
          <figure className="review rv" key={review.name}>
            <div className="stars">
              {Array.from({ length: review.stars }, (_, i) => <i className="fa-solid fa-star" key={i} />)}
            </div>
            <p>“{review.text}”</p>
            <footer className="mt-auto flex items-center gap-2.5 text-sm">
              <span className="avatar">{review.name[0]}</span>
              <div><strong>{review.name}</strong><div className="muted text-[13px]">{review.city}</div></div>
            </footer>
          </figure>
        ))}
      </div>
    </section>
  )
}
