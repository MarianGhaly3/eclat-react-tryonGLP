// Home-Hero: headline slider (changes every 6 seconds), buttons and floating try-on stickers
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useUI } from '../../context/UIContext'
import { asset } from '../../utils/format'

const SLIDES = [
  {
    image: 'img/hero.webp',
    title: <>Try, Style<br />&amp; <em>Discover</em></>,
    text: 'Glasses, jewelry and makeup — all tried live on your face with AI, before you buy.',
  },
  {
    image: 'img/look1.webp',
    title: <>Your shade,<br /><em>matched</em> by AI</>,
    text: 'Our skin-tone scan suggests the lip and cheek shades that flatter you most.',
  },
  {
    image: 'img/look3.webp',
    title: <>Build the<br /><em>whole look</em></>,
    text: 'Layer frames, hoops and a lip together, then save the look or shop it in one tap.',
  },
]

export default function HomeHero() {
  const { openStudio } = useUI()
  const [index, setIndex] = useState(0) // which slide is showing

  // Every time the slide changes, wait 6 seconds and go to the next one.
  // (Clicking a dot changes `index` too, which restarts this timer.)
  useEffect(() => {
    const timer = setTimeout(() => setIndex((index + 1) % SLIDES.length), 6000)
    return () => clearTimeout(timer)
  }, [index])

  const slide = SLIDES[index]

  return (
    <section className="container-x pt-3 md:pt-6 reveal">
      <div className="hero-card grid min-h-0 rounded-[26px] md:min-h-[560px] md:grid-cols-[1fr_1.1fr] md:rounded-[32px]">
        <div className="hero-copy relative z-[1] flex max-w-[560px] flex-col justify-center gap-4 px-[22px] pt-7 md:gap-[22px] md:p-[clamp(32px,5vw,72px)]">
          <span className="eyebrow">Virtual Try-On</span>
          {/* key={index}: React rebuilds these when the slide changes, so the fade-in plays again */}
          <h1 className="h1 fade-in" key={`t${index}`}>{slide.title}</h1>
          <p className="fade-in" key={`p${index}`}>{slide.text}</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary glow-cta" onClick={() => openStudio()}>
              <i className="fa-solid fa-camera" /> Try It On Now <i className="fa-solid fa-arrow-right" />
            </button>
            <Link className="btn btn-ghost" to="/shop">Shop collection</Link>
          </div>
          <div className="hero-dots mt-2 flex gap-2">
            {SLIDES.map((_, i) => (
              <button key={i} className={i === index ? 'on' : ''} onClick={() => setIndex(i)} aria-label={`Slide ${i + 1}`} />
            ))}
          </div>
        </div>

        <div className="hero-img">
          <img className="fade-in" key={`i${index}`} src={asset(slide.image)} alt="Woman wearing aviator sunglasses, gold hoops and a flower pendant" />
        </div>
        <div className="hero-orb" aria-hidden="true" />
        <div className="hero-scan" aria-hidden="true"><i /><i /><i /><i /><b /></div>

        <div className="sticker s1" aria-hidden="true"><img src={asset('img/p-lipstick.webp')} alt="" /><span>Berry · 98%</span></div>
        <div className="sticker s2" aria-hidden="true"><img src={asset('img/p-hoops.webp')} alt="" /><span>Lou Hoops</span></div>
        <div className="sticker s3" aria-hidden="true"><i className="fa-solid fa-wand-magic-sparkles" /><span>AI match</span></div>

        <div className="live-now rv"><span className="dot-live" /><b>2,148</b> people trying on now</div>

        <Link className="hero-float" to="/product/sol-aviator">
          <img src={asset('img/p-aviator.webp')} alt="" />
          <div className="flex-1">
            <strong>Solène Aviator</strong>
            <small>AI fit score · 96% for oval faces</small>
            <div className="fit-meter"><span style={{ width: '96%' }} /></div>
          </div>
        </Link>
      </div>
    </section>
  )
}
