// Home-HowItWorks: three steps + a floating phone
import { useUI } from '../../context/UIContext'
import { asset } from '../../utils/format'

const STEPS = [
  { number: '01', title: 'Open your camera', text: 'One tap. No app download, no sign-up.' },
  { number: '02', title: 'Tap to try anything', text: 'Frames, earrings, necklaces and shades snap to your face instantly.' },
  { number: '03', title: 'Snap, save, shop', text: 'Capture the look, compare side by side and check out in seconds.' },
]
const PHONE_THUMBS = ['p-aviator', 'p-cateye', 'p-round', 'p-rose']

export default function HomeHowItWorks() {
  const { openStudio } = useUI()
  return (
    <section className="how-wrap sec">
      <div className="container-x grid items-center gap-[clamp(24px,5vw,72px)] md:grid-cols-[1fr_1.2fr]">
        <div>
          <span className="eyebrow">How it works</span>
          <h2 className="h2 mt-2.5">A fitting room<br />that fits in your <em>pocket</em></h2>
          <div className="mt-7 grid gap-3.5">
            {STEPS.map((step) => (
              <div className="step" key={step.number}>
                <b>{step.number}</b>
                <div><strong>{step.title}</strong><span>{step.text}</span></div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary mt-6" onClick={() => openStudio()}><i className="fa-solid fa-camera" /> Start live try-on</button>
        </div>

        <div className="phone" aria-hidden="true">
          <div className="phone-screen">
            <img src={asset('img/m-aviator.webp')} alt="" />
            <div className="phone-top">
              <span className="pill pill-live"><span className="dot-live" />LIVE</span>
              <span className="pill pill-ai"><i className="fa-solid fa-wand-magic-sparkles" />96% fit</span>
            </div>
            <div className="phone-ui">
              {PHONE_THUMBS.map((name, index) => (
                <span className={index === 0 ? 'on' : ''} key={name}><img src={asset(`img/${name}.webp`)} alt="" /></span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
