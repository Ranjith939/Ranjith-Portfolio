// Capability checks, evaluated once.

/** `?nowebgl` forces the non-WebGL fallback for testing. */
export const hasWebGL = (() => {
  if (new URLSearchParams(location.search).has('nowebgl')) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
})()

export const isCoarse = matchMedia('(pointer: coarse)').matches
export const isSmall = () => innerWidth < 768

/** Device pixel ratio cap for canvases. */
export const dprCap: [number, number] = [1, isCoarse ? 1.25 : 1.6]

/** Window-level normalized pointer (-1..1), shared by scenes without re-renders. */
export const pointer = { x: 0, y: 0 }
if (!isCoarse) {
  addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1
      pointer.y = -(e.clientY / innerHeight) * 2 + 1
    },
    { passive: true },
  )
}
