// Home-Band: tilted word marquee (Try · Style · Glow …). The words repeat so the loop is seamless.
const WORDS = ['Try', 'Style', 'Glow', 'Discover', 'Match', 'Shine']
const REPEATS = 4

export default function HomeBand() {
  return (
    <div className="band mt-2 mb-2 md:mt-6" aria-hidden="true">
      <div className="band-track py-3 md:py-4">
        {Array.from({ length: REPEATS }).flatMap((_, round) =>
          WORDS.map((word) => (
            <span key={`${round}-${word}`} style={{ display: 'contents' }}>
              <span>{word}</span><i>✦</i>
            </span>
          )),
        )}
      </div>
    </div>
  )
}
