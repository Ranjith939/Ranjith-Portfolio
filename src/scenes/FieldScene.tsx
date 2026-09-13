import { Html, useGLTF, useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { projectById } from '../data/projects'
import { isSmall, pointer } from '../utils/env'
import { clamp01, keyframe, lerp, rng, ResponsiveFov, SceneCanvas, useDisposable } from './shared'

/**
 * NEST × CropDesk: FIELD → NEST → SIGNALS → CLOUD → CROPDESK → DECISION.
 * `progress` (0..1) drives the camera along the chain; 14 pulses stand for the 14 documented parameters (unnamed, no values).
 */
export default function FieldScene({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  return (
    <SceneCanvas camera={{ position: [0, 16, 24], fov: 40 }}>
      <color attach="background" args={['#101211']} />
      <fog attach="fog" args={['#101211', 18, 60]} />
      <hemisphereLight args={['#dfe8d6', '#2a2419', 0.9]} />
      <directionalLight position={[8, 14, 6]} intensity={1.6} color="#ffe9c9" />
      <ResponsiveFov base={40} />
      <Field />
      <NestDevice />
      <CloudNode />
      <Dashboard />
      <Signals progress={progress} reduced={reduced} />
      <Rig progress={progress} reduced={reduced} />
    </SceneCanvas>
  )
}

const DEVICE_TOP = new THREE.Vector3(0, 2.45, 0)
const CLOUD = new THREE.Vector3(6, 9, -6)
const DASH = new THREE.Vector3(13, 9, -3)

// camera [px, py, pz, tx, ty, tz] per stage
const CAM = [
  [0, 15, 24, 0, 0, 0],
  [3.4, 2.7, 4.8, 0, 1.6, 0],
  [-5, 5, 10, 3, 5, -3],
  [1.5, 11, 3.5, 6, 9, -6],
  [13, 9, 3.2, 13, 9, -3],
  [10.6, 9.6, 3.4, 13.4, 8.8, -3],
]

function Rig({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  const { camera } = useThree()
  const out = useMemo(() => new Array(6).fill(0), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const sp = useRef(0)
  useFrame((_, dt) => {
    sp.current = reduced ? progress.current : lerp(sp.current, progress.current, 1 - Math.exp(-dt * 3))
    keyframe(CAM, sp.current * (CAM.length - 1), out)
    const px = reduced ? 0 : pointer.x * 0.5
    const py = reduced ? 0 : pointer.y * 0.3
    camera.position.set(out[0] + px, out[1] + py, out[2])
    look.set(out[3], out[4], out[5])
    camera.lookAt(look)
  })
  return null
}

function Field() {
  const rows = isSmall() ? 10 : 16
  const perRow = isSmall() ? 22 : 34
  const count = rows * perRow
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geo = useDisposable(() => new THREE.ConeGeometry(0.16, 0.6, 5).translate(0, 0.3, 0))
  const mat = useDisposable(() => new THREE.MeshStandardMaterial({ color: '#5f8f4e', flatShading: true }))
  const ground = useDisposable(() => new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2))
  const groundMat = useDisposable(() => new THREE.MeshStandardMaterial({ color: '#3a3026', roughness: 1 }))

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const r = rng(4)
    const d = new THREE.Object3D()
    let i = 0
    for (let row = 0; row < rows; row++)
      for (let k = 0; k < perRow; k++) {
        const x = (k - perRow / 2) * 0.7 + (r() - 0.5) * 0.15
        const z = (row - rows / 2) * 1.3 + 0.65
        if (Math.abs(x) < 1 && Math.abs(z) < 1.2) d.scale.setScalar(0.001)
        else d.scale.set(1, 0.7 + r() * 0.7, 1)
        d.position.set(x, 0, z)
        d.rotation.y = r() * 3
        d.updateMatrix()
        m.setMatrixAt(i++, d.matrix)
      }
    m.instanceMatrix.needsUpdate = true
  }, [rows, perRow])

  return (
    <>
      <mesh geometry={ground} material={groundMat} />
      <instancedMesh ref={mesh} args={[geo, mat, count]} />
    </>
  )
}

/** Device height in scene units; the model is scaled to this and stood on the ground at the origin. */
const DEVICE_HEIGHT = 2.6

function NestDevice() {
  const { scene } = useGLTF(projectById.nest.assets.models[0])
  const model = useMemo(() => {
    const m = scene.clone(true)
    const box = new THREE.Box3().setFromObject(m)
    const size = box.getSize(new THREE.Vector3())
    const k = DEVICE_HEIGHT / size.y
    const center = box.getCenter(new THREE.Vector3())
    m.scale.setScalar(k)
    m.position.set(-center.x * k, -box.min.y * k, -center.z * k)
    return m
  }, [scene])
  return (
    <group>
      <primitive object={model} />
      {/* key light so the metal and panel read against the dark field */}
      <pointLight position={[1.6, 2.8, 2.4]} intensity={6} distance={9} color="#fff1dc" />
      <Label position={[0, DEVICE_HEIGHT + 0.5, 0]} text="NEST" sub="Field device" />
    </group>
  )
}

function CloudNode() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => g.current && (g.current.rotation.y += dt * 0.25))
  return (
    <group position={CLOUD}>
      <group ref={g}>
        {[0, 0.35, 0.7].map((y) => (
          <mesh key={y} position={[0, y - 0.35, 0]}>
            <cylinderGeometry args={[0.9, 0.9, 0.18, 32]} />
            <meshStandardMaterial color="#2b2f2c" metalness={0.3} roughness={0.5} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.35, 0.012, 6, 80]} />
          <meshBasicMaterial color="#5e9ea0" />
        </mesh>
      </group>
      <Label position={[0, 1.5, 0]} text="AWS" sub="API · database · AI" />
    </group>
  )
}

function Dashboard() {
  const shot = projectById.nest.assets.screenshots[0]
  const tex = useTexture(shot.src)
  tex.colorSpace = THREE.SRGBColorSpace
  const w = 4.4
  const h = w / 2.2
  return (
    <group position={DASH}>
      <mesh position={[0, 0, -0.03]}>
        <planeGeometry args={[w + 0.12, h + 0.12]} />
        <meshBasicMaterial color="#79b065" transparent opacity={0.25} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <Label position={[0, h / 2 + 0.45, 0]} text="CROPDESK" sub="Monitoring · analytics · alerts" />
    </group>
  )
}

function Signals({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  const PARAMS = 14 // documented: 14 parameters
  const PER = 3
  const n = PARAMS * PER
  const mesh = useRef<THREE.InstancedMesh>(null)
  const geo = useDisposable(() => new THREE.OctahedronGeometry(0.07))
  const mat = useDisposable(() => new THREE.MeshBasicMaterial({ color: '#9ad68a', transparent: true }))
  const lineMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#79b065', transparent: true, opacity: 0.18 }))

  const curves = useMemo(
    () =>
      Array.from({ length: PARAMS }, (_, i) => {
        const a = (i / PARAMS) * Math.PI * 2
        const spread = new THREE.Vector3(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4)
        return new THREE.CatmullRomCurve3([
          DEVICE_TOP.clone(),
          DEVICE_TOP.clone().add(new THREE.Vector3(0.5, 2.2, -0.6)).add(spread),
          CLOUD.clone().add(new THREE.Vector3(-1.5, -0.6, 1.2)).add(spread.clone().multiplyScalar(0.4)),
          CLOUD.clone(),
          CLOUD.clone().add(new THREE.Vector3(3.2, 0.9, 1.6)).add(spread.clone().multiplyScalar(0.3)),
          DASH.clone().add(new THREE.Vector3(-2.3, 0, 0)),
        ])
      }),
    [],
  )
  const lineGeo = useDisposable(() => {
    const pts: number[] = []
    curves.forEach((c) => {
      const s = c.getPoints(60)
      for (let i = 0; i < s.length - 1; i++) pts.push(s[i].x, s[i].y, s[i].z, s[i + 1].x, s[i + 1].y, s[i + 1].z)
    })
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  }, [curves])
  const d = useMemo(() => new THREE.Object3D(), [])
  const v = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const stageP = progress.current * 5
    const vis = clamp01(stageP - 1.4) // appears as SIGNALS begins
    mat.opacity = vis
    lineMat.opacity = vis * 0.18
    const t = reduced ? 0.5 : clock.elapsedTime * 0.12
    for (let i = 0; i < n; i++) {
      const param = Math.floor(i / PER)
      const u = (t + i / PER / PARAMS + (i % PER) / PER) % 1
      curves[param].getPointAt(u, v)
      d.position.copy(v)
      d.scale.setScalar(vis)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <instancedMesh ref={mesh} args={[geo, mat, n]} frustumCulled={false} />
      <Label position={[-1.6, 5.4, -1.2]} text="14 PARAMETERS" sub="4 physical domains" />
    </>
  )
}

function Label({ position, text, sub }: { position: [number, number, number] | THREE.Vector3; text: string; sub?: string }) {
  return (
    <Html position={position} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <div className="whitespace-nowrap border border-white/20 bg-[#111211]/80 px-2 py-1 text-center text-on-dark backdrop-blur-sm">
        <p className="mono text-[10px]">{text}</p>
        {sub && <p className="font-mono text-[9px] text-on-dark-muted">{sub}</p>}
      </div>
    </Html>
  )
}
