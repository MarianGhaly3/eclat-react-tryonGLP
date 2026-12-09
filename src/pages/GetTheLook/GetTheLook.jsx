// "Get the look" page (/get-the-look): hero, the curated looks (data/looks.js) and a call to action.
import Breadcrumb from '../../components/Breadcrumb'
import { LOOKS } from '../../data/looks'
import { useUI } from '../../context/UIContext'
import { asset } from '../../utils/format'
import LookRow from './LookRow'

export default function GetTheLook() {
  const { openStudio } = useUI()

  return (
    <div className="container-x pt-4 md:pt-5">
      {/* Look-Hero */}
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Get the look' }]} />
      <section className="page-hero reveal mt-4 flex flex-col items-start justify-between gap-5 p-[22px] md:mt-5 md:flex-row md:items-center md:px-9 md:py-7">
        <div>
          <span className="eyebrow">Mix &amp; Match</span>
          <h1 className="h2 mt-2.5">Get the <em>look</em></h1>
          <p className="muted mt-3 max-w-[52ch] text-[15px] md:text-base">Three outfits, styled by our team. Try the whole look live on your face, then bag every piece in one tap.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openStudio()}><i className="fa-solid fa-camera" /> Build your own live</button>
      </section>

      {/* Look-List */}
      <div className="flex flex-col gap-10 py-10 md:gap-16 md:py-16">
        {LOOKS.map((look, index) => <LookRow key={look.id} look={look} index={index} />)}
      </div>

      {/* Look-Build: "Not seeing your style?" */}
      <section className="pb-10 md:pb-16">
        <div className="promo-card rv flex flex-col items-start gap-4 p-7 md:flex-row md:items-center md:justify-between md:gap-8 md:p-12">
          <img src={asset('img/look1.webp')} alt="" />
          <div className="relative max-w-[520px]">
            <span className="pill pill-live" style={{ position: 'relative' }}><span className="dot-live" />Live studio</span>
            <h2 className="h2 mt-4 !text-white">Not seeing your style? <em>Build it live.</em></h2>
            <p className="mt-3">Open the camera, mix any pieces from the shop and save the look you love.</p>
          </div>
          <button className="btn relative" onClick={() => openStudio()}><i className="fa-solid fa-camera" /> Open try-on studio</button>
        </div>
      </section>
    </div>
  )
}
