import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { registerScroller } from './router'

gsap.registerPlugin(ScrollTrigger)

/** Smooth scroll tied to GSAP's ticker so ScrollTrigger and Lenis share one clock. Off for reduced motion. */
export function initScroll(reduced: boolean) {
  if (reduced) {
    registerScroller((t) => (typeof t === 'number' ? window.scrollTo(0, t) : t.scrollIntoView()))
    return () => registerScroller(null)
  }
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  registerScroller((t, immediate) => lenis.scrollTo(t, { immediate, duration: 1.4 }))
  // Pause smooth scroll while a modal dialog is open.
  const obs = new MutationObserver(() => (document.querySelector('dialog[open]') ? lenis.stop() : lenis.start()))
  obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
  return () => {
    obs.disconnect()
    gsap.ticker.remove(tick)
    lenis.destroy()
    registerScroller(null)
  }
}

export { gsap, ScrollTrigger }
