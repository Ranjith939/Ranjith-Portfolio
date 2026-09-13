import { Component, Suspense, type ReactNode } from 'react'
import { useInView } from '../hooks/useInView'
import { hasWebGL } from '../utils/env'

/** If a scene throws (e.g. context creation fails), show the fallback instead of breaking the page. */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Mounts a lazy WebGL scene only while its container is near the viewport, so only one or two canvases
 * exist at a time. Unmounting lets R3F dispose geometry/materials/textures and release the GL context.
 * Without WebGL, renders `fallback` (SVG/CSS) instead — never an error.
 */
export function SceneMount({
  children,
  fallback,
  className = '',
  label,
}: {
  children: ReactNode
  fallback: ReactNode
  className?: string
  label: string
}) {
  const [ref, near] = useInView<HTMLDivElement>({ rootMargin: '30% 0px' })
  if (!hasWebGL) return <div className={`overflow-hidden ${className}`}>{fallback}</div>
  return (
    <div ref={ref} className={`overflow-hidden ${className}`} role="group" aria-label={label} data-cursor="3d">
      {near && (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={<SceneLoading />}>{children}</Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}

function SceneLoading() {
  return (
    <div className="grid h-full w-full place-items-center">
      <span className="mono blink opacity-50">Loading scene</span>
    </div>
  )
}
