import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, type ReactNode } from 'react'
import { dprCap } from '../utils/env'

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (t: number) => {
  t = clamp01(t)
  return t * t * (3 - 2 * t)
}

/** Deterministic PRNG so layouts are stable between renders. */
export function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** useMemo for GPU resources, disposed on unmount. */
export function useDisposable<T extends { dispose: () => void }>(factory: () => T, deps: unknown[] = []): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps)
  useEffect(() => () => value.dispose(), [value])
  return value
}

/** Interpolate keyframes [{...numbers}] at continuous index `p` with smoothstep easing between frames. */
export function keyframe(frames: number[][], p: number, out: number[]) {
  const k = Math.min(frames.length - 2, Math.max(0, Math.floor(p)))
  const f = smooth(p - k)
  const a = frames[k]
  const b = frames[k + 1]
  for (let i = 0; i < a.length; i++) out[i] = lerp(a[i], b[i], f)
  return out
}

/**
 * Keep roughly the landscape framing on portrait screens: widen vertical FOV so the horizontal FOV
 * matches a 16:10 view, capped to avoid fisheye distortion.
 */
export function ResponsiveFov({ base }: { base: number }) {
  const { camera, size } = useThree()
  useEffect(() => {
    const cam = camera as import('three').PerspectiveCamera
    const aspect = size.width / size.height
    const rad = Math.PI / 180
    const hfov = 2 * Math.atan(Math.tan((base * rad) / 2) * 1.6)
    const needed = (2 * Math.atan(Math.tan(hfov / 2) / aspect)) / rad
    cam.fov = aspect >= 1.6 ? base : Math.min(72, Math.max(base, needed))
    cam.updateProjectionMatrix()
  }, [camera, size.width, size.height, base])
  return null
}

/** Canvas with capped DPR and transparent background; each scene file brings its own. */
export function SceneCanvas({
  children,
  camera = { position: [0, 0, 9] as [number, number, number], fov: 35 },
  className = 'h-full w-full',
}: {
  children: ReactNode
  camera?: { position: [number, number, number]; fov: number }
  className?: string
}) {
  return (
    <Canvas
      className={className}
      dpr={dprCap}
      camera={camera}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      {/* textures suspend inside the R3F tree, which needs its own boundary */}
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  )
}
