import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { isSmall, pointer } from '../utils/env'
import { clamp01, keyframe, lerp, rng, SceneCanvas, smooth, useDisposable } from './shared'

/**
 * The hero object: one set of elements that is, in turn,
 * DATA (a sensor array) → SIGNAL (waveforms) → MODEL (network layers) → INTERFACE (UI modules) → ACTION (an actuator).
 * Same material, different organisation — the portfolio thesis in one object.
 */
export default function HeroSystem({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  return (
    <SceneCanvas camera={{ position: [0, 0, 10], fov: 34 }}>
      <System progress={progress} reduced={reduced} />
    </SceneCanvas>
  )
}

const STAGES = 5
const INK = new THREE.Color('#1b1b18')
const GREEN = new THREE.Color('#3f7a36')
const AMBER = new THREE.Color('#c98b2b')

function buildTargets(cols: number) {
  const n = cols * cols
  const T = Array.from({ length: STAGES }, () => new Float32Array(n * 3))
  const r = rng(11)
  const seeds = Float32Array.from({ length: n }, () => r())
  const set = (a: Float32Array, i: number, x: number, y: number, z: number) => {
    a[i * 3] = x
    a[i * 3 + 1] = y
    a[i * 3 + 2] = z
  }
  const S = 3.8
  const perLayer = Math.ceil(n / 4)
  const layerX = [-1.95, -0.65, 0.65, 1.95]
  const layerR = [1.45, 1.15, 0.85, 0.5]
  const sideCols = Math.round(cols * 0.22)
  const rowSplit = Math.round(cols * 0.6)
  const cSplit1 = Math.round(cols * 0.55)
  const cSplit2 = Math.round(cols * 0.78)
  const cell = S / cols

  for (let i = 0; i < n; i++) {
    const u = i % cols
    const v = Math.floor(i / cols)
    const x = (u / (cols - 1) - 0.5) * S
    const z = (v / (cols - 1) - 0.5) * S

    // 0 DATA — a flat sensor array
    set(T[0], i, x, (seeds[i] - 0.5) * 0.1, z)

    // 1 SIGNAL — every row becomes a trace
    const amp = 0.22 + 0.2 * Math.sin(v * 0.7 + 1)
    set(T[1], i, x, Math.sin(x * 2.3 + v * 0.62) * amp + Math.sin(x * 7 + v) * 0.04, z * 0.9)

    // 2 MODEL — four layers narrowing towards an output
    const layer = i % 4
    const k = Math.floor(i / 4)
    const rr = layerR[layer] * Math.sqrt((k + 0.5) / perLayer)
    const th = k * 2.39996
    set(T[2], i, layerX[layer], rr * Math.cos(th), rr * Math.sin(th))

    // 3 INTERFACE — modular panels: sidebar, main view, three cards
    let gx = u * cell + (u >= sideCols ? cell * 1.4 : 0)
    let gy = v * cell
    if (u >= sideCols && v >= rowSplit) gy += cell * 1.4
    if (u >= sideCols && v >= rowSplit) gx += (u >= cSplit1 ? cell : 0) + (u >= cSplit2 ? cell : 0)
    set(T[3], i, gx - S * 0.62, -(gy - S * 0.58), (seeds[i] - 0.5) * 0.04)

    // 4 ACTION — geared ring, inner ring, hub and an arm reaching outward
    const t = i / n
    if (t < 0.55) {
      const a = (t / 0.55) * Math.PI * 2
      const tooth = Math.floor((a / (Math.PI * 2)) * 32) % 2 ? 0.16 : 0
      set(T[4], i, (1.5 + tooth) * Math.cos(a), (1.5 + tooth) * Math.sin(a), 0)
    } else if (t < 0.76) {
      const a = ((t - 0.55) / 0.21) * Math.PI * 2
      set(T[4], i, 0.95 * Math.cos(a), 0.95 * Math.sin(a), 0.15)
    } else if (t < 0.86) {
      const a = ((t - 0.76) / 0.1) * Math.PI * 2
      set(T[4], i, 0.34 * Math.cos(a), 0.34 * Math.sin(a), 0.3)
    } else {
      const d = 0.4 + ((t - 0.86) / 0.14) * 2.5
      const off = i % 2 ? 0.07 : -0.07
      const ang = 0.62
      set(T[4], i, d * Math.cos(ang) - off * Math.sin(ang), d * Math.sin(ang) + off * Math.cos(ang), 0.3)
    }
  }

  // Model links: random pairs between adjacent layers.
  const links: [number, number][] = []
  for (let l = 0; l < 3; l++) {
    for (let j = 0; j < 42; j++) {
      const a = Math.floor(r() * perLayer) * 4 + l
      const b = Math.floor(r() * perLayer) * 4 + l + 1
      if (a < n && b < n) links.push([a, b])
    }
  }
  return { n, T, seeds, links }
}

// Group pose per stage: rotX, rotY, scale
const POSE = [
  [-1.02, 0.42, 1],
  [-0.32, -0.55, 1],
  [-0.12, -0.75, 1],
  [0, -0.28, 1],
  [0.1, 0.2, 1.05],
]

function System({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  const cols = isSmall() ? 13 : 18
  const { n, T, seeds, links } = useMemo(() => buildTargets(cols), [cols])
  const mesh = useRef<THREE.InstancedMesh>(null)
  const group = useRef<THREE.Group>(null)
  const cur = useMemo(() => new Float32Array(n * 3), [n])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const smoothP = useRef(0)
  const pose = useMemo(() => [0, 0, 1], [])
  const { size } = useThree()

  const boxGeo = useDisposable(() => new THREE.BoxGeometry(0.052, 0.052, 0.052))
  const boxMat = useDisposable(() => new THREE.MeshBasicMaterial({ color: '#ffffff' }))

  const rowSegs = (cols - 1) * cols
  const rowGeo = useDisposable(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rowSegs * 6), 3))
    return g
  }, [rowSegs])
  const rowMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#1b1b18', transparent: true, opacity: 0 }))
  const linkGeo = useDisposable(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(links.length * 6), 3))
    return g
  }, [links])
  const linkMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#4d8f92', transparent: true, opacity: 0 }))

  const chassis = useDisposable(() => {
    const pts: number[] = []
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 2
      const b = ((i + 1) / 160) * Math.PI * 2
      pts.push(Math.cos(a) * 3.05, Math.sin(a) * 3.05, 0, Math.cos(b) * 3.05, Math.sin(b) * 3.05, 0)
      if (i % 4 === 0) {
        const len = i % 20 === 0 ? 0.22 : 0.09
        pts.push(Math.cos(a) * 3.05, Math.sin(a) * 3.05, 0, Math.cos(a) * (3.05 + len), Math.sin(a) * (3.05 + len), 0)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  })
  const chassisMat = useDisposable(() => new THREE.LineBasicMaterial({ color: '#1b1b18', transparent: true, opacity: 0.22 }))
  const chassisRef = useRef<THREE.LineSegments>(null)

  // colors, once
  const colored = useRef(false)

  useFrame((state, dt) => {
    const m = mesh.current
    const g = group.current
    if (!m || !g) return
    if (!colored.current) {
      for (let i = 0; i < n; i++) m.setColorAt(i, seeds[i] > 0.93 ? GREEN : seeds[i] > 0.9 ? AMBER : INK)
      m.instanceColor!.needsUpdate = true
      colored.current = true
    }

    smoothP.current = reduced ? progress.current : lerp(smoothP.current, progress.current, 1 - Math.exp(-dt * 6))
    const p = smoothP.current * (STAGES - 1)
    const k = Math.min(STAGES - 2, Math.floor(p))
    const f = p - k
    const time = state.clock.elapsedTime
    const A = T[k]
    const B = T[k + 1]

    for (let i = 0; i < n; i++) {
      // staggered per-element morph; stages hold briefly at each integer
      const local = smooth(clamp01((f - 0.15 - seeds[i] * 0.22) / 0.48))
      const i3 = i * 3
      const bob = reduced ? 0 : Math.sin(time * 0.9 + seeds[i] * 40) * 0.018
      cur[i3] = lerp(A[i3], B[i3], local)
      cur[i3 + 1] = lerp(A[i3 + 1], B[i3 + 1], local) + bob
      cur[i3 + 2] = lerp(A[i3 + 2], B[i3 + 2], local)
      dummy.position.set(cur[i3], cur[i3 + 1], cur[i3 + 2])
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true

    // stage weights for lines
    const w = (s: number) => clamp01(1 - Math.abs(p - s) * 1.6)
    rowMat.opacity = Math.max(w(1) * 0.55, w(0) * 0.12, w(4) * 0.35, w(3) * 0.12)
    linkMat.opacity = w(2) * 0.5
    if (rowMat.opacity > 0.01) {
      const arr = rowGeo.attributes.position.array as Float32Array
      let o = 0
      for (let v = 0; v < cols; v++)
        for (let u = 0; u < cols - 1; u++) {
          const a = (v * cols + u) * 3
          const b = a + 3
          arr[o++] = cur[a]; arr[o++] = cur[a + 1]; arr[o++] = cur[a + 2]
          arr[o++] = cur[b]; arr[o++] = cur[b + 1]; arr[o++] = cur[b + 2]
        }
      rowGeo.attributes.position.needsUpdate = true
    }
    if (linkMat.opacity > 0.01) {
      const arr = linkGeo.attributes.position.array as Float32Array
      links.forEach(([a, b], j) => {
        for (let c = 0; c < 3; c++) {
          arr[j * 6 + c] = cur[a * 3 + c]
          arr[j * 6 + 3 + c] = cur[b * 3 + c]
        }
      })
      linkGeo.attributes.position.needsUpdate = true
    }

    // pose + pointer response
    keyframe(POSE, p, pose)
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 3)
    g.rotation.x = lerp(g.rotation.x, pose[0] - pointer.y * 0.12, ease)
    g.rotation.y = lerp(g.rotation.y, pose[1] + pointer.x * 0.28, ease)
    g.rotation.z = reduced ? 0 : Math.sin(time * 0.35) * 0.05 * w(4)
    // side-by-side whenever the screen is landscape enough (desktop and phones turned sideways)
    const wide = size.width > 900 || size.width > size.height * 1.3
    g.scale.setScalar(pose[2] * (wide ? 0.74 : Math.min(0.6, (size.width / size.height) * 1.2, size.height / 1400)))

    g.position.x = lerp(g.position.x, wide ? 2.2 : 0, 0.1)
    g.position.y = wide ? 0.35 : size.height < 700 ? 1.45 : 1.15
    const c = chassisRef.current
    if (c) {
      c.rotation.z = reduced ? 0 : time * 0.03
      c.position.copy(g.position)
      c.scale.copy(g.scale)
    }
  })

  return (
    <>
      <lineSegments ref={chassisRef} geometry={chassis} material={chassisMat} />
      <group ref={group}>
        <instancedMesh ref={mesh} args={[boxGeo, boxMat, n]} frustumCulled={false} />
        <lineSegments geometry={rowGeo} material={rowMat} frustumCulled={false} />
        <lineSegments geometry={linkGeo} material={linkMat} frustumCulled={false} />
      </group>
    </>
  )
}
