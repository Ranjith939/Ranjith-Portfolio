import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { isSmall } from '../utils/env'
import { CHECKPOINT_X, type RoverSim } from './roverConfig'
import { lerp, rng, SceneCanvas, useDisposable } from './shared'

const TARGET = new THREE.Vector3(CHECKPOINT_X[4], 0, -0.95)
const AMBER = '#c98b2b'

/** SEED: a rover drives a crop lane, stops at checkpoints, inspects, sprays. The camera rides behind it. */
export default function RoverScene({ sim, reduced }: { sim: MutableRefObject<RoverSim>; reduced: boolean }) {
  return (
    <SceneCanvas camera={{ position: [-8, 2.6, 4.6], fov: 42 }}>
      <fog attach="fog" args={['#e8e4d9', 8, 22]} />
      <hemisphereLight args={['#fffaf0', '#6b5a42', 1.3]} />
      <directionalLight position={[-5, 9, 6]} intensity={1.5} color="#fff3dc" />
      <Crops />
      <Checkpoints />
      <Rover sim={sim} reduced={reduced} />
    </SceneCanvas>
  )
}

function Crops() {
  const rowsZ = [-3.5, -2.2, -0.95, 0.95, 2.2, 3.5]
  const step = isSmall() ? 0.8 : 0.55
  const xs = useMemo(() => Array.from({ length: Math.floor(32 / step) }, (_, i) => -15 + i * step), [step])
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geo = useDisposable(() => new THREE.IcosahedronGeometry(0.2, 0).scale(1, 1.4, 1).translate(0, 0.26, 0))
  const mat = useDisposable(() => new THREE.MeshStandardMaterial({ color: '#5d8c48', flatShading: true }))
  const ground = useDisposable(() => new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2))
  const groundMat = useDisposable(() => new THREE.MeshStandardMaterial({ color: '#a38b6a', roughness: 1 }))
  const count = rowsZ.length * xs.length

  useLayoutEffect(() => {
    const m = mesh.current!
    const r = rng(9)
    const d = new THREE.Object3D()
    let i = 0
    for (const z of rowsZ)
      for (const x of xs) {
        const skip = Math.abs(x - TARGET.x) < step / 2 && z === TARGET.z
        d.position.set(x + (r() - 0.5) * 0.1, 0, z + (r() - 0.5) * 0.1)
        d.rotation.y = r() * 6
        d.scale.setScalar(skip ? 0.0001 : 0.75 + r() * 0.5)
        d.updateMatrix()
        m.setMatrixAt(i++, d.matrix)
      }
    m.instanceMatrix.needsUpdate = true
  }, [xs, step])

  return (
    <>
      <mesh geometry={ground} material={groundMat} />
      <instancedMesh ref={mesh} args={[geo, mat, count]} />
    </>
  )
}

function Checkpoints() {
  return (
    <>
      {CHECKPOINT_X.map((x, i) => (
        <group key={i} position={[x, 0.01, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.06, 1.5]} />
            <meshBasicMaterial color="#141412" transparent opacity={0.55} />
          </mesh>
          <Html position={[0, 0.02, 1.15]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
            <span className="mono whitespace-nowrap bg-paper/85 px-1.5 py-0.5 text-[10px] text-ink">CP {String(i + 1).padStart(2, '0')}</span>
          </Html>
        </group>
      ))}
    </>
  )
}

function Rover({ sim, reduced }: { sim: MutableRefObject<RoverSim>; reduced: boolean }) {
  const rover = useRef<THREE.Group>(null)
  const wheels = useRef<THREE.Group>(null)
  const beam = useRef<THREE.MeshBasicMaterial>(null)
  const ring = useRef<THREE.Mesh>(null)
  const plantMat = useRef<THREE.MeshStandardMaterial>(null)
  const light = useRef<THREE.MeshBasicMaterial>(null)
  const spray = useRef<THREE.InstancedMesh>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const SPRAY_N = 60
  const seeds = useMemo(() => Array.from({ length: SPRAY_N }, rng(3)), [])
  const green = useMemo(() => new THREE.Color('#5d8c48'), [])
  const amber = useMemo(() => new THREE.Color(AMBER), [])

  useFrame(({ camera, clock }, dt) => {
    const g = rover.current
    if (!g) return
    const s = sim.current
    const dx = s.x - g.position.x
    if (s.snap || reduced) {
      g.position.x = s.x
      s.snap = false
    } else {
      const move = Math.sign(dx) * Math.min(Math.abs(dx), 3 * dt)
      g.position.x += move
      wheels.current?.children.forEach((w) => (w.rotation.y -= move / 0.22))
    }
    const x = g.position.x
    camera.position.set(lerp(camera.position.x, x - 4.4, reduced ? 1 : 0.08), 2.7, 4.8)
    look.set(camera.position.x + 5.2, 0.35, -0.4)
    camera.lookAt(look)

    const t = clock.elapsedTime
    if (beam.current) beam.current.opacity = lerp(beam.current.opacity, s.inspect ? 0.22 : 0, 0.15)
    if (ring.current) {
      ring.current.visible = s.detect
      ring.current.scale.setScalar(1 + (reduced ? 0 : Math.sin(t * 5) * 0.08))
    }
    plantMat.current?.color.lerpColors(green, amber, s.detect ? 0.55 : 0)
    light.current?.color.set(s.detect || s.spray ? AMBER : '#79b065')

    const sp = spray.current
    if (sp) {
      sp.visible = s.spray
      if (s.spray) {
        for (let i = 0; i < SPRAY_N; i++) {
          const u = (t * 1.6 + seeds[i]) % 1
          d.position.set(x + 0.62 + (seeds[i] - 0.5) * 0.25 * u, 0.62 - u * 0.4, -0.45 - u * 0.5 + (seeds[(i + 7) % SPRAY_N] - 0.5) * 0.3 * u)
          d.scale.setScalar(0.5 + u)
          d.updateMatrix()
          sp.setMatrixAt(i, d.matrix)
        }
        sp.instanceMatrix.needsUpdate = true
      }
    }
  })

  return (
    <>
      <group ref={rover} position={[sim.current.x, 0, 0]}>
        {/* body */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.3, 0.42, 0.8]} />
          <meshStandardMaterial color="#efede6" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1.36, 0.1, 0.84]} />
          <meshStandardMaterial color="#1b1c1b" />
        </mesh>
        <mesh position={[0.1, 0.72, 0]}>
          <boxGeometry args={[0.5, 0.03, 0.4]} />
          <meshStandardMaterial color="#2b3440" metalness={0.4} />
        </mesh>
        {/* camera mast */}
        <mesh position={[0.45, 1.05, -0.2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.7, 8]} />
          <meshStandardMaterial color="#1b1c1b" />
        </mesh>
        <mesh position={[0.5, 1.42, -0.2]}>
          <boxGeometry args={[0.16, 0.1, 0.12]} />
          <meshStandardMaterial color="#1b1c1b" />
        </mesh>
        <mesh position={[0.3, 0.74, 0.3]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial ref={light} color="#79b065" />
        </mesh>
        {/* spray boom */}
        <mesh position={[0.62, 0.62, -0.42]}>
          <boxGeometry args={[0.06, 0.06, 0.12]} />
          <meshStandardMaterial color="#c98b2b" />
        </mesh>
        {/* wheels */}
        <group ref={wheels}>
          {[[-0.45, 0.46], [0.45, 0.46], [-0.45, -0.46], [0.45, -0.46]].map(([wx, wz]) => (
            <mesh key={`${wx}${wz}`} position={[wx, 0.22, wz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.22, 0.22, 0.14, 14]} />
              <meshStandardMaterial color="#222322" flatShading />
            </mesh>
          ))}
        </group>
        {/* inspection beam from camera to the plant row */}
        <mesh position={[0.72, 0.85, -0.62]} rotation={[0.85, 0, 0]}>
          <coneGeometry args={[0.45, 1.3, 16, 1, true]} />
          <meshBasicMaterial ref={beam} color="#79b065" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* the plant at checkpoint 05 */}
      <mesh position={TARGET}>
        <icosahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial ref={plantMat} color="#5d8c48" flatShading />
      </mesh>
      <mesh ref={ring} position={[TARGET.x, 0.02, TARGET.z]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.5, 0.55, 40]} />
        <meshBasicMaterial color={AMBER} />
      </mesh>
      <instancedMesh ref={spray} args={[undefined, undefined, SPRAY_N]} visible={false} frustumCulled={false}>
        <sphereGeometry args={[0.018, 5, 5]} />
        <meshBasicMaterial color="#8fb7c9" transparent opacity={0.8} />
      </instancedMesh>
    </>
  )
}
