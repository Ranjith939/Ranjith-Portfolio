import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { edges, nodes } from '../data/graph'
import type { ProjectId } from '../data/projects'
import { pointer } from '../utils/env'
import { lerp, SceneCanvas, useDisposable } from './shared'

const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))

/**
 * Projects and disciplines as one 3D system. Labels are real DOM buttons (keyboard + screen reader friendly);
 * hovering one highlights its connections, activating it opens the case study.
 */
export default function ConstellationScene({
  active,
  lit,
  onHover,
  onOpen,
  reduced,
}: {
  active: string | null
  lit: Set<string>
  onHover: (id: string | null) => void
  onOpen: (id: ProjectId, el: Element) => void
  reduced: boolean
}) {
  return (
    <SceneCanvas camera={{ position: [0, 0.4, 13.5], fov: 42 }}>
      <Graph active={active} lit={lit} onHover={onHover} onOpen={onOpen} reduced={reduced} />
    </SceneCanvas>
  )
}

function Graph({ active, lit, onHover, onOpen, reduced }: Parameters<typeof ConstellationScene>[0]) {
  const group = useRef<THREE.Group>(null)
  const base = useDisposable(() => {
    const pts: number[] = []
    edges.forEach(([a, b]) => pts.push(...byId[a].pos, ...byId[b].pos))
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  })
  const baseMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#ece9e1', transparent: true, opacity: 0.12 }))
  const hot = useDisposable(() => {
    const pts: number[] = []
    if (active) edges.forEach(([a, b]) => (a === active || b === active) && pts.push(...byId[a].pos, ...byId[b].pos))
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  }, [active])
  const hotMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#79b065' }))
  const orbit = useDisposable(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 128; i++) pts.push(new THREE.Vector3(Math.cos((i / 128) * Math.PI * 2) * 6.2, 0, Math.sin((i / 128) * Math.PI * 2) * 4.6))
    return new THREE.BufferGeometry().setFromPoints(pts)
  })
  const nodeGeo = useDisposable(() => new THREE.OctahedronGeometry(0.12))
  const tagGeo = useDisposable(() => new THREE.SphereGeometry(0.045, 8, 8))
  const dim = useDisposable(() => new THREE.MeshBasicMaterial({ color: '#6c6a64' }))
  const on = useDisposable(() => new THREE.MeshBasicMaterial({ color: '#79b065' }))
  const white = useDisposable(() => new THREE.MeshBasicMaterial({ color: '#ece9e1' }))
  const spin = useRef(0)
  const tilt = useMemo(() => ({ x: 0, y: 0 }), [])

  const { camera, size } = useThree()
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    // pull back on portrait screens so the whole system fits
    camera.position.z = lerp(camera.position.z, size.width < size.height ? 30 : 13.5, 0.1)
    if (!reduced && !active) spin.current += dt * 0.05
    tilt.x = lerp(tilt.x, reduced ? 0 : -pointer.y * 0.18, 0.05)
    tilt.y = lerp(tilt.y, reduced ? 0 : pointer.x * 0.35, 0.05)
    g.rotation.set(0.18 + tilt.x, spin.current + tilt.y, 0)
  })

  return (
    <group ref={group}>
      <lineLoop geometry={orbit}>
        <lineBasicMaterial color="#ece9e1" transparent opacity={0.07} />
      </lineLoop>
      <lineSegments geometry={base} material={baseMat} />
      <lineSegments geometry={hot} material={hotMat} />
      {nodes.map((n) => {
        const isLit = lit.has(n.id)
        const project = n.kind === 'project'
        return (
          <group key={n.id} position={n.pos}>
            <mesh geometry={project ? nodeGeo : tagGeo} material={active ? (isLit ? on : dim) : project ? white : dim} scale={n.weight} />
            <Html center zIndexRange={[20, 0]} position={[0, project ? 0.42 * n.weight : 0.22, 0]}>
              {project ? (
                <button
                  type="button"
                  onMouseEnter={() => onHover(n.id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(n.id)}
                  onBlur={() => onHover(null)}
                  onClick={(e) => onOpen(n.project!, e.currentTarget)}
                  data-cursor="explore"
                  className="mono min-h-8 whitespace-nowrap px-2 transition-colors duration-300"
                  style={{
                    color: !active || isLit ? '#ece9e1' : 'rgba(236,233,225,.35)',
                    background: active === n.id ? 'rgba(121,176,101,.18)' : 'transparent',
                    fontSize: n.weight > 1.3 ? 12 : 10.5,
                  }}
                >
                  {n.label}
                </button>
              ) : (
                <span className="font-mono text-[9.5px] tracking-wide whitespace-nowrap transition-colors duration-300" style={{ color: active && isLit ? '#79b065' : 'rgba(155,152,143,.75)' }}>
                  {n.label}
                </span>
              )}
            </Html>
          </group>
        )
      })}
    </group>
  )
}
