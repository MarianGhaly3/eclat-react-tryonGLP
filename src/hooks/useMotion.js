import { useEffect } from 'react'

/**
 * Scroll reveal. Elements with the class "rv" start hidden (see M-12 in public/css/motion.css)
 * and get the class "in" when they scroll into view, which fades them in.
 * Call it once, in AppShell.
 *
 * Note: keep the className of an "rv" element constant between renders, otherwise React
 * would overwrite the "in" class that is added here.
 */
export default function useMotion() {
  useEffect(() => {
    // Users who asked for less motion (or old browsers) just see everything
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !('IntersectionObserver' in window)) return
    document.body.classList.add('js-rv')

    // The observer calls this when an element enters the screen
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('in')
        observer.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -8% 0px' })

    // Pages change and products load later, so look for new ".rv" elements whenever the page changes
    const watchNewElements = () => {
      document.querySelectorAll('.rv:not([data-rv])').forEach((el) => {
        el.dataset.rv = '1'
        observer.observe(el)
      })
    }
    watchNewElements()
    const mutations = new MutationObserver(watchNewElements)
    mutations.observe(document.getElementById('root'), { childList: true, subtree: true })

    return () => { observer.disconnect(); mutations.disconnect() }
  }, [])
}
