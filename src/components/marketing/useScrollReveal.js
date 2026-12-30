import { useEffect } from 'react'

/**
 * Observes `.fx` elements within `containerRef` and adds `.in` when they enter
 * the viewport. Respects `prefers-reduced-motion: reduce`.
 */
export function useScrollReveal(containerRef, deps = []) {
  useEffect(() => {
    const root = containerRef.current
    if (!root) return undefined

    const targets = root.querySelectorAll('.fx')
    if (!targets.length) return undefined

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('in'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px' },
    )

    targets.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
