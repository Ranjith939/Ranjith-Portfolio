import { Html, useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { projectById } from '../data/projects'
import { pointer } from '../utils/env'
import { clamp01, keyframe, lerp, rng, ResponsiveFov, SceneCanvas, useDisposable } from './shared'

const p = projectById['aqua-nest']
// Documented architecture: ESP32 → AWS IoT Core → Lambda → S3 / DynamoDB → AI / ML → Django → Aqua Nest OS
const ARCH = [
  { label: 'AWS IoT Core', sub: 'Device messages', pos: [1.6, 4, 0] },
  { label: 'AWS Lambda', sub: 'Processing', pos: [-1.6, 7, 0] },
  { label: 'S3 / DynamoDB', sub: 'Storage', pos: [1.6, 10, 0] },
  { label: 'AI / ML', sub: 'Rules → anomaly → forecast → risk', pos: [-1.6, 13, 0] },
  { label: 'Django', sub: 'Application layer', pos: [1.6, 16, 0] },
] as const
const OS_POS = new THREE.Vector3(0, 19.6, 0)
const PROBES = [
  { label: 'pH', pos: [-1.6, -4.2, 0.6] },
  { label: 'Dissolved Oxygen', pos: [-0.9, -5.1, -0.8] },
  { label: 'Water Temp', pos: [0.9, -4.1, 0.9] },
  { label: 'Turbidity', pos: [1.7, -5, -0.4] },
  { label: 'TDS / EC', pos: [0.1, -3.6, -1.5] },
] as const
const BUOY = new THREE.Vector3(0, 0.15, 0)


// camera [px,py,pz, tx,ty,tz] per stage
const CAM = [
  [0, -3.2, 10, 0, -4.2, 0],
  [3, -3.9, 4.6, 0, -4.4, 0],
  [3.2, 1.8, 5, 0, 0.5, 0],
  [5.6, 5.2, 6, 1.6, 4, 0],
  [2.6, 8.2, 6.5, -1.6, 7, 0],
  [5.6, 11.2, 6.5, 1.6, 10, 0],
  [2.6, 14.2, 6.5, -1.6, 13, 0],
  [5.6, 17.2, 6.5, 1.6, 16, 0],
  [0, 19.7, 5.4, 0, 19.6, 0],
]

const WATER = new THREE.Color('#0c2a2f')
const AIR = new THREE.Color('#101211')

/** Aqua Nest: dive into the pond, follow data up from the probes and through the cloud architecture. */
export default function PondScene({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  return (
    <SceneCanvas camera={{ position: [0, -3, 10], fov: 42 }}>
      <color attach="background" args={['#101211']} />
      <fog attach="fog" args={['#0c2a2f', 4, 22]} />
      <hemisphereLight args={['#cfe9ee', '#0b1b1e', 1.1]} />
      <directionalLight position={[4, 12, 6]} intensity={1.2} />
      <ResponsiveFov base={42} />
      <Pond reduced={reduced} />
      <Architecture />
      <DataFlow reduced={reduced} />
      <Rig progress={progress} reduced={reduced} />
    </SceneCanvas>
  )
}

function Rig({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  const { camera, scene } = useThree()
  const out = useMemo(() => new Array(6).fill(0), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const sp = useRef(0)
  useFrame((_, dt) => {
    sp.current = reduced ? progress.current : lerp(sp.current, progress.current, 1 - Math.exp(-dt * 2.6))
    keyframe(CAM, sp.current * (CAM.length - 1), out)
    camera.position.set(out[0] + (reduced ? 0 : pointer.x * 0.4), out[1] + (reduced ? 0 : pointer.y * 0.25), out[2])
    look.set(out[3], out[4], out[5])
    camera.lookAt(look)
    // underwater → air
    const air = clamp01((camera.position.y + 0.4) / 1.2)
    const fog = scene.fog as THREE.Fog
    fog.color.lerpColors(WATER, AIR, air)
    fog.near = lerp(3, 14, air)
    fog.far = lerp(20, 44, air)
    ;(scene.background as THREE.Color).copy(fog.color)
  })
  return null
}

function Pond({ reduced }: { reduced: boolean }) {
  const surface = useDisposable(() => new THREE.PlaneGeometry(60, 60, 1, 1).rotateX(-Math.PI / 2))
  const surfaceMat = useDisposable(() => new THREE.MeshBasicMaterial({ color: '#4fa3b5', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }))
  const floor = useDisposable(() => new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2))
  const floorMat = useDisposable(() => new THREE.MeshStandardMaterial({ color: '#1d3533', roughness: 1 }))
  const bubbles = useRef<THREE.InstancedMesh>(null)
  const N = 40
  const seeds = useMemo(() => Array.from({ length: N * 3 }, rng(21)), [])
  const d = useMemo(() => new THREE.Object3D(), [])
  const buoy = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = reduced ? 0 : clock.elapsedTime
    if (buoy.current) buoy.current.position.y = BUOY.y + Math.sin(t * 1.2) * 0.04
    const m = bubbles.current
    if (!m) return
    for (let i = 0; i < N; i++) {
      const u = (t * 0.08 + seeds[i]) % 1
      d.position.set((seeds[i + N] - 0.5) * 12, -6 + u * 6, (seeds[i + 2 * N] - 0.5) * 8)
      d.scale.setScalar(0.6 + seeds[i] * 0.8)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <mesh geometry={surface} material={surfaceMat} />
      <mesh geometry={floor} material={floorMat} position={[0, -6, 0]} />
      <instancedMesh ref={bubbles} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[0.04, 6, 6]} />
        <meshBasicMaterial color="#9fd3dc" transparent opacity={0.5} />
      </instancedMesh>

      {/* buoy with ESP32 + air sensor */}
      <group ref={buoy} position={BUOY}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.16, 10, 36]} />
          <meshStandardMaterial color="#d9d6cc" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.7, 0.22, 0.5]} />
          <meshStandardMaterial color="#1b1d1c" />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <boxGeometry args={[0.4, 0.02, 0.26]} />
          <meshStandardMaterial color="#2f6f55" />
        </mesh>
        <mesh position={[0.45, 0.6, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.5, 8]} />
          <meshStandardMaterial color="#d9d6cc" />
        </mesh>
        <Label position={[0, 1.25, 0]} text="ESP32" sub="Edge device" />
        <Label position={[1.35, 0.8, 0]} text="Air Temp / Humidity" small />
      </group>

      {/* probes on cables */}
      {PROBES.map((pr) => (
        <group key={pr.label}>
          <Cable to={pr.pos} />
          <mesh position={pr.pos as unknown as THREE.Vector3Tuple}>
            <capsuleGeometry args={[0.09, 0.4, 4, 10]} />
            <meshStandardMaterial color="#dcd9cf" />
          </mesh>
          <Label position={[pr.pos[0], pr.pos[1] - 0.55, pr.pos[2]]} text={pr.label} small />
        </group>
      ))}
    </>
  )
}

function Cable({ to }: { to: readonly number[] }) {
  const geo = useDisposable(
    () => new THREE.BufferGeometry().setFromPoints([BUOY.clone().add(new THREE.Vector3(0, -0.1, 0)), new THREE.Vector3(to[0], to[1] + 0.25, to[2])]),
    [to],
  )
  const mat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#8fb3b6', transparent: true, opacity: 0.6 }))
  return <lineSegments geometry={geo} material={mat} />
}

function Architecture() {
  const shot = p.assets.screenshots[0]
  const tex = useTexture(shot.src)
  tex.colorSpace = THREE.SRGBColorSpace
  const slab = useDisposable(() => new THREE.BoxGeometry(2.4, 0.14, 1.5))
  const edges = useDisposable(() => new THREE.EdgesGeometry(slab), [slab])
  const slabMat = useDisposable(() => new THREE.MeshStandardMaterial({ color: '#1a2322', metalness: 0.2, roughness: 0.6 }))
  const edgeMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#4fa3b5' }))
  const w = 4.4
  return (
    <>
      {ARCH.map((a) => (
        <group key={a.label} position={a.pos as unknown as THREE.Vector3Tuple}>
          <mesh geometry={slab} material={slabMat} />
          <lineSegments geometry={edges} material={edgeMat} />
          <Label position={[0, 0.55, 0]} text={a.label} sub={a.sub} />
        </group>
      ))}
      <group position={OS_POS}>
        <mesh position={[0, 0, -0.03]}>
          <planeGeometry args={[w + 0.1, w / 2.2 + 0.1]} />
          <meshBasicMaterial color="#4fa3b5" transparent opacity={0.35} />
        </mesh>
        <mesh>
          <planeGeometry args={[w, w / 2.2]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
        <Label position={[0, w / 4.4 + 0.4, 0]} text="Aqua Nest OS" sub="Interface" />
      </group>
    </>
  )
}

/** Data pulses: probes → ESP32 → each architecture layer → OS. */
function DataFlow({ reduced }: { reduced: boolean }) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -4.4, 0),
        BUOY.clone(),
        ...ARCH.map((a) => new THREE.Vector3(a.pos[0], a.pos[1], a.pos[2])),
        OS_POS.clone().add(new THREE.Vector3(0, -1.2, 0.3)),
      ]),
    [],
  )
  const lineGeo = useDisposable(() => new THREE.BufferGeometry().setFromPoints(curve.getPoints(200)), [curve])
  const lineMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#4fa3b5', transparent: true, opacity: 0.35 }))
  const mesh = useRef<THREE.InstancedMesh>(null)
  const N = 36
  const d = useMemo(() => new THREE.Object3D(), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const t = reduced ? 0 : clock.elapsedTime * 0.04
    for (let i = 0; i < N; i++) {
      curve.getPointAt((t + i / N) % 1, v)
      d.position.copy(v)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}>
        <octahedronGeometry args={[0.07]} />
        <meshBasicMaterial color="#9fe3ee" />
      </instancedMesh>
    </>
  )
}

function Label({ position, text, sub, small }: { position: THREE.Vector3Tuple; text: string; sub?: string; small?: boolean }) {
  return (
    <Html position={position} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <div className={`whitespace-nowrap text-center text-on-dark ${small ? '' : 'border border-white/20 bg-[#0e1a1b]/80 px-2 py-1 backdrop-blur-sm'}`}>
        <p className={`mono ${small ? 'text-[9px] text-[#9fd3dc]' : 'text-[10px]'}`}>{text}</p>
        {sub && <p className="font-mono text-[9px] text-on-dark-muted">{sub}</p>}
      </div>
    </Html>
  )
}
