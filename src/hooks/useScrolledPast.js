import { useEffect, useState } from 'react'

/** True once the referenced element has scrolled out of view above the screen. */
export default function useScrolledPast(ref) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])

  return past
}
