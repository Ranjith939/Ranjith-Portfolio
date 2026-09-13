import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { pointer } from '../utils/env'
import { clamp01, lerp, rng, ResponsiveFov, SceneCanvas, smooth, useDisposable } from './shared'

/**
 * Housemax concept: EMPTY ROOM → PREFERENCE → INTERPRETING → AI → FINAL DESIGN.
 * Furniture appears as outlines in cluttered positions, then resolves into a calm layout.
 * An illustration of AI-assisted spatial design — not Housemax output.
 */
export default function RoomScene({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  return (
    <SceneCanvas camera={{ position: [7, 5.6, 8], fov: 38 }}>
      <ResponsiveFov base={38} />
      <Room progress={progress} reduced={reduced} />
    </SceneCanvas>
  )
}

type Part = { size: [number, number, number]; at: [number, number, number]; color: string; shape?: 'box' | 'cyl' | 'cone' }
interface Piece {
  parts: Part[]
  final: [number, number, number, number] // x, z, rotY, (unused)
}

const OAK = '#b8946a'
const SOFA = '#c9c1b2'
const SAGE = '#8f9e82'
const INK = '#2b2b27'

const PIECES: Piece[] = [
  { final: [0.2, 0.6, 0, 0], parts: [{ size: [3.2, 0.02, 2.2], at: [0, 0.01, 0], color: SAGE }] }, // rug
  {
    final: [0.2, -1.7, 0, 0],
    parts: [
      { size: [2.6, 0.42, 0.95], at: [0, 0.21, 0], color: SOFA },
      { size: [2.6, 0.55, 0.22], at: [0, 0.6, -0.37], color: SOFA },
      { size: [0.2, 0.3, 0.95], at: [-1.3, 0.55, 0], color: SOFA },
      { size: [0.2, 0.3, 0.95], at: [1.3, 0.55, 0], color: SOFA },
    ],
  }, // sofa
  { final: [0.2, 0.55, 0, 0], parts: [{ size: [0.55, 0.36, 0.55], at: [0, 0.18, 0], color: OAK, shape: 'cyl' }] }, // coffee table
  {
    final: [2.4, 0.4, -1.2, 0],
    parts: [
      { size: [0.85, 0.38, 0.85], at: [0, 0.19, 0], color: '#a9b2a2' },
      { size: [0.85, 0.5, 0.16], at: [0, 0.6, -0.35], color: '#a9b2a2' },
    ],
  }, // armchair
  {
    final: [-2.9, -2.9, 0, 0],
    parts: [
      { size: [0.34, 0.4, 0.34], at: [0, 0.2, 0], color: '#d8d2c4', shape: 'cyl' },
      { size: [0.4, 1.1, 0.4], at: [0, 0.95, 0], color: '#5d7d4e', shape: 'cone' },
    ],
  }, // plant
  {
    final: [2.6, -2.8, 0, 0],
    parts: [
      { size: [0.03, 1.7, 0.03], at: [0, 0.85, 0], color: INK, shape: 'cyl' },
      { size: [0.34, 0.3, 0.34], at: [0, 1.7, 0], color: '#efe6d2', shape: 'cone' },
    ],
  }, // floor lamp
  {
    final: [-3.72, 0.2, Math.PI / 2, 0],
    parts: [
      { size: [1.8, 1.6, 0.4], at: [0, 0.8, 0], color: OAK },
      { size: [1.7, 0.03, 0.36], at: [0, 1.05, 0.02], color: '#8d6f4f' },
    ],
  }, // shelf
  { final: [-1.9, -1.8, 0, 0], parts: [{ size: [0.45, 0.5, 0.45], at: [0, 0.25, 0], color: OAK }] }, // side table
]

function Room({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  const { camera } = useThree()
  const sp = useRef(0)
  const groups = useRef<(THREE.Group | null)[]>([])
  const ambient = useRef<THREE.HemisphereLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const grid = useRef<THREE.GridHelper>(null)
  const cool = useMemo(() => new THREE.Color('#dfe6ee'), [])
  const warm = useMemo(() => new THREE.Color('#ffe2bd'), [])
  const look = useMemo(() => new THREE.Vector3(0, 0.7, -0.6), [])

  // cluttered "interpreting" positions
  const ghost = useMemo(() => {
    const r = rng(5)
    return PIECES.map(() => [(r() - 0.5) * 6, (r() - 0.5) * 5, (r() - 0.5) * 3, 0.4 + r() * 0.9])
  }, [])

  const geos = useDisposable(() => {
    const box = new THREE.BoxGeometry(1, 1, 1)
    const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 24)
    const cone = new THREE.ConeGeometry(0.5, 1, 16)
    const edges = { box: new THREE.EdgesGeometry(box), cyl: new THREE.EdgesGeometry(cyl, 30), cone: new THREE.EdgesGeometry(cone, 30) }
    return { box, cyl, cone, edges, dispose: () => [box, cyl, cone, edges.box, edges.cyl, edges.cone].forEach((g) => g.dispose()) }
  })
  const mats = useDisposable(() => {
    const solid = PIECES.flatMap((p) => p.parts.map((part) => new THREE.MeshStandardMaterial({ color: part.color, transparent: true, opacity: 0, roughness: 0.8 })))
    const line = new THREE.LineBasicMaterial({ color: '#3f7a36', transparent: true, opacity: 0 })
    return { solid, line, dispose: () => [...solid, line].forEach((m) => m.dispose()) }
  })

  const walls = useDisposable(() => {
    const floor = new THREE.BoxGeometry(8, 0.1, 8)
    const back = new THREE.BoxGeometry(8, 3.4, 0.12)
    const side = new THREE.BoxGeometry(0.12, 3.4, 8)
    return { floor, back, side, dispose: () => [floor, back, side].forEach((g) => g.dispose()) }
  })

  useFrame((state, dt) => {
    sp.current = reduced ? progress.current : lerp(sp.current, progress.current, 1 - Math.exp(-dt * 3.5))
    const p = sp.current * 4 // 0..4
    const t = state.clock.elapsedTime

    const appear = smooth((p - 1.5) * 1.6)
    const resolve = smooth(p - 2.3)
    const solid = smooth((p - 3.1) * 1.4)
    const outline = appear * (1 - solid * 0.9)
    mats.line.opacity = outline * 0.9

    let m = 0
    PIECES.forEach((piece, i) => {
      const g = groups.current[i]
      const stagger = i * 0.06
      const res = smooth(clamp01((resolve - stagger) / (1 - 0.5)))
      const [gx, gz, grot, gy] = ghost[i]
      const [fx, fz, frot] = piece.final
      const float = reduced ? 0 : Math.sin(t * 1.3 + i) * 0.06 * (1 - res)
      if (g) {
        g.position.set(lerp(gx, fx, res), lerp(gy, 0, res) * appear + float, lerp(gz, fz, res))
        g.rotation.y = lerp(grot, frot, res)
        g.scale.setScalar(Math.max(0.001, smooth(clamp01((appear - stagger) * 1.3))))
      }
      piece.parts.forEach(() => {
        mats.solid[m++].opacity = solid
      })
    })

    if (grid.current) {
      const o = smooth((p - 2.4) * 2) * (1 - solid) * 0.5
      ;(grid.current.material as THREE.Material).opacity = o
      grid.current.visible = o > 0.01 // an invisible grid would still write depth over the rug
    }
    ambient.current?.color.lerpColors(cool, warm, solid)
    if (sun.current) sun.current.intensity = lerp(0.8, 1.8, solid)

    const dist = lerp(1.12, 1, smooth(p / 2))
    camera.position.set(7 * dist + (reduced ? 0 : pointer.x * 0.35), 5.6 * dist + (reduced ? 0 : pointer.y * 0.2), 8 * dist)
    camera.lookAt(look)
  })

  let m = 0
  return (
    <>
      <hemisphereLight ref={ambient} args={['#dfe6ee', '#b5a58e', 2.2]} />
      <ambientLight intensity={0.5} />
      <directionalLight ref={sun} position={[-3, 6, 5]} intensity={0.8} color="#fff0dc" />
      {/* shell */}
      <mesh geometry={walls.floor} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#d9c7ab" roughness={0.9} />
      </mesh>
      <mesh geometry={walls.back} position={[0, 1.7, -4]}>
        <meshStandardMaterial color="#ebe6dc" />
      </mesh>
      <mesh geometry={walls.side} position={[-4, 1.7, 0]}>
        <meshStandardMaterial color="#e4ded2" />
      </mesh>
      {/* window */}
      <mesh position={[1.2, 1.9, -3.93]}>
        <planeGeometry args={[2.2, 1.6]} />
        <meshBasicMaterial color="#f7f4ea" />
      </mesh>
      <gridHelper ref={grid} args={[8, 16, '#3f7a36', '#3f7a36']} position={[0, 0.04, 0]} material-transparent material-opacity={0} material-depthWrite={false} />

      {PIECES.map((piece, i) => (
        <group key={i} ref={(el) => void (groups.current[i] = el)}>
          {piece.parts.map((part, j) => {
            const shape = part.shape ?? 'box'
            const mat = mats.solid[m++]
            return (
              <group key={j} position={part.at} scale={part.size}>
                <mesh geometry={geos[shape]} material={mat} />
                <lineSegments geometry={geos.edges[shape]} material={mats.line} />
              </group>
            )
          })}
        </group>
      ))}
    </>
  )
}
