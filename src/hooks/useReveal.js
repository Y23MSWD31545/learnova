import { useEffect, useRef } from 'react'

/**
 * useReveal — attaches an IntersectionObserver to all `.reveal` children
 * inside the returned ref container. Adds `visible` class when they enter view.
 * Cleans up on unmount. Respects prefers-reduced-motion via CSS.
 */
const useReveal = () => {
  const ref = useRef(null)

  useEffect(() => {
    const container = ref.current
    if (!container) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    )

    const elements = container.querySelectorAll('.reveal')
    elements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return ref
}

export default useReveal
