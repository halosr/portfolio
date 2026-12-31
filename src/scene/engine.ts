import {
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NoToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { bus } from './bus'
import { build, GLOBE_RADIUS, POSE, type Block, type FormationName } from './formations'
import { activeCard, viewCard, writeCard } from './quotes'

const COUNT = 1200
const FOV = 28
const DISTANCE = 10
const WORLD_HEIGHT = 2 * Math.tan((FOV * Math.PI) / 360) * DISTANCE

type Stage = { el: HTMLElement; section: HTMLElement; name: FormationName }
type Fit = { w: number; h: number; cx: number; cy: number }

const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Size and centre of a formation as seen by the camera, so it can be fitted to its stage. */
function measure(name: FormationName): Fit {
  if (name === 'quotes') return { w: 1, h: 1, cx: 0, cy: 0 }
  const [pitch, yaw] = POSE[name]
  const q = new Quaternion().setFromEuler(new Euler(pitch, yaw, 0))
  const v = new Vector3()
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const { p } of build(name, { layout: 'dashboard', role: 0, skill: -1 })) {
    v.set(...p).applyQuaternion(q)
    x0 = Math.min(x0, v.x)
    x1 = Math.max(x1, v.x)
    y0 = Math.min(y0, v.y)
    y1 = Math.max(y1, v.y)
  }
  // The globe turns, so it is always centred on its own axis.
  if (name === 'globe') return { w: 31, h: 23, cx: 0, cy: 0 }
  // Deep formations grow towards the camera, so they get extra room.
  const room = name === 'steps' ? 1.2 : 1.05
  return { w: (x1 - x0 + 2) * room, h: (y1 - y0 + 2) * room, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }
}

/**
 * Draws one set of blocks that flies between formations. Each `[data-stage]`
 * element in the page names a formation and reserves the space it is drawn in.
 */
export function start(canvas: HTMLCanvasElement): () => void {
  const small = window.matchMedia('(max-width: 860px)')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.toneMapping = NoToneMapping
  renderer.shadowMap.enabled = true

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.04)
  room.dispose()
  pmrem.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.5

  const camera = new PerspectiveCamera(FOV, 1, 1, 30)
  camera.position.z = DISTANCE

  const sun = new DirectionalLight('#ffffff', 2.3)
  sun.position.set(-3, 5, 6)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small.matches ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 0.5, far: 18 })
  sun.shadow.normalBias = 0.015
  scene.add(sun, new HemisphereLight('#ffffff', '#c9b8d8', 0.9))

  const group = new Group()
  scene.add(group)

  const geometry = new RoundedBoxGeometry(1, 1, 1, small.matches ? 1 : 2, 0.1)
  const material = new MeshStandardMaterial({ roughness: 0.38 })
  const mesh = new InstancedMesh(geometry, material, COUNT)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  group.add(mesh)

  const ocean = new Mesh(
    new SphereGeometry(GLOBE_RADIUS, 64, 48),
    new MeshStandardMaterial({ color: '#1220a8', roughness: 0.5 }),
  )
  ocean.receiveShadow = true
  ocean.scale.setScalar(0.001)
  group.add(ocean)

  const stages: Stage[] = [...document.querySelectorAll<HTMLElement>('[data-stage]')].map((el) => ({
    el,
    section: el.closest('section')!,
    name: el.dataset.stage as FormationName,
  }))
  const fits = new Map(stages.map(({ name }) => [name, measure(name)]))

  // Per block state: position (3), scale (3), rotation (4), colour (3).
  const STRIDE = 13
  const now = new Float32Array(COUNT * STRIDE)
  const goal = new Float32Array(COUNT * STRIDE)
  const speed = new Float32Array(COUNT * 3)
  const pace = Float32Array.from({ length: COUNT }, () => 0.6 + Math.random() * 0.9)
  const color = new Color()

  function retarget(name: FormationName) {
    const blocks: Block[] = build(name, bus)
    for (let i = 0; i < COUNT; i++) {
      const spare = i >= blocks.length
      const b = blocks[spare ? (i * 7) % blocks.length : i]
      const q = b.q
      color.set(b.c)
      goal.set(
        [
          ...b.p,
          ...(spare ? [0, 0, 0] : b.s),
          q?.x ?? 0, q?.y ?? 0, q?.z ?? 0, q?.w ?? 1,
          color.r, color.g, color.b,
        ],
        i * STRIDE,
      )
    }
  }

  let current: FormationName = stages[0].name
  let version = bus.version
  retarget(current)
  // Open with the blocks scattered so the wall assembles on load.
  now.set(goal)
  if (!still.matches)
    for (let i = 0; i < COUNT; i++) {
      now[i * STRIDE] += (Math.random() - 0.5) * 70
      now[i * STRIDE + 1] += (Math.random() - 0.5) * 50
      now[i * STRIDE + 2] += Math.random() * 40
    }

  const pointer = { x: 0, y: 0, active: false }
  const onPointer = (e: PointerEvent) => {
    pointer.active = e.pointerType === 'mouse'
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = 1 - (e.clientY / window.innerHeight) * 2
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  let width = 0
  let height = 0
  const resize = () => {
    // The canvas is sized in CSS; on phones this avoids jumps as the toolbar hides.
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small.matches ? 1.75 : 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  /** Where a stage sits in world units and how large its formation should be. */
  function place({ el, name, section }: Stage) {
    const unit = WORLD_HEIGHT / height
    if (name === 'quotes') {
      // The blocks line up exactly with the card they are about to become.
      const card = viewCard(el, activeCard(el), COUNT)
      return {
        x: (card.left + card.width / 2 - width / 2) * unit,
        y: (height / 2 - card.top - card.height / 2) * unit,
        scale: card.cell * unit,
        visible: section.classList.contains('pinned') && card.progress < 1,
      }
    }
    const r = el.getBoundingClientRect()
    const fit = fits.get(name)!
    const scale = Math.min((r.width * unit) / fit.w, (r.height * unit) / fit.h) * 0.94
    return {
      x: (r.left + r.width / 2 - width / 2) * unit - fit.cx * scale,
      y: (height / 2 - r.top - r.height / 2) * unit - fit.cy * scale,
      scale,
      visible: r.bottom > -80 && r.top < height + 80,
    }
  }

  const matrix = new Matrix4()
  const position = new Vector3()
  const scaling = new Vector3()
  const rotation = new Quaternion()
  const local = new Vector3()
  const inverse = new Matrix4()
  const pose = { pitch: POSE[current][0], yaw: POSE[current][1], tiltX: 0, tiltY: 0, spin: 0 }
  let card = -1
  let last = performance.now()
  let clock = 0

  function frame(time: number) {
    const dt = Math.min((time - last) / 1000, 1 / 30)
    last = time
    clock += dt
    const calm = still.matches

    // Find the section boundary being crossed: t is 0 in section `index`, 1 in the next.
    let index = 0
    let t = 0
    for (let i = 1; i < stages.length; i++) {
      const progress = clamp(1 - stages[i].section.getBoundingClientRect().top / height, 0, 1)
      if (progress > 0) {
        index = i - 1
        t = progress
      }
    }
    const next = Math.min(index + 1, stages.length - 1)
    const active = t > 0.5 ? next : index
    const a = place(stages[index])
    const b = place(stages[next])
    // Phones keep each formation on its own stage; wide screens let it travel between them.
    // Blocks stay behind the last testimonial until they are due to leave it.
    const leaving = stages[index].name === 'quotes' ? clamp(t * 2 - 1, 0, 1) : t
    const mix = small.matches || calm ? (t > 0.5 ? 1 : 0) : ease(leaving)
    // Move sideways late, so blocks stay clear of the text being scrolled away.
    const side = small.matches || calm ? mix : ease(clamp(t * 2 - 1, 0, 1))
    group.position.set(a.x + (b.x - a.x) * side, a.y + (b.y - a.y) * mix, 0)
    group.scale.setScalar(a.scale + (b.scale - a.scale) * mix)

    const { name } = stages[active]
    if (name !== current || version !== bus.version) {
      current = name
      version = bus.version
      if (current !== 'quotes') retarget(current)
      card = -1
    }

    let loosened = 0
    if (current === 'quotes') {
      const track = stages[active].el
      const nextCard = activeCard(track)
      const { progress } = viewCard(track, nextCard, COUNT)
      writeCard(track, nextCard, progress, goal, COUNT, STRIDE)
      // The last card now stands on its own, so its blocks start over on the next one.
      if (card >= 0 && card !== nextCard) now.set(goal)
      card = nextCard
      speed.fill(0)
      loosened = 1 - clamp(progress / 0.8, 0, 1)
    }

    const visible = (mix < 1 && a.visible) || (mix > 0 && b.visible)
    const follow = calm ? 1 : 1 - Math.exp(-dt * 4)
    const pitch = POSE[current][0] + loosened * 0.25
    const yaw = POSE[current][1] - loosened * 0.7
    pose.pitch += (pitch - pose.pitch) * follow
    pose.yaw += (yaw - pose.yaw) * follow
    pose.tiltX += ((calm ? 0 : -pointer.y * 0.09) - pose.tiltX) * follow
    pose.tiltY += ((calm ? 0 : pointer.x * 0.14) - pose.tiltY) * follow
    if (current === 'globe') pose.spin = calm ? -1.3 : pose.spin + dt * 0.22
    else pose.spin += (Math.round(pose.spin / (Math.PI * 2)) * Math.PI * 2 - pose.spin) * follow
    if (current === 'quotes' && mix === 1) group.rotation.set(pitch, yaw + pose.spin, 0)
    else group.rotation.set(pose.pitch + pose.tiltX, pose.yaw + pose.tiltY + pose.spin, 0)
    group.updateMatrixWorld()

    const size = ocean.scale.x + ((current === 'globe' ? 1 : 0.001) - ocean.scale.x) * follow
    ocean.scale.setScalar(size)
    ocean.visible = size > 0.02

    const flat = current !== 'globe' && current !== 'steps' && current !== 'towers' && current !== 'quotes'
    const hover = flat && pointer.active && !calm
    if (hover) {
      // Pointer ray against the formation's front plane, in block units.
      inverse.copy(group.matrixWorld).invert()
      const eye = position.copy(camera.position).applyMatrix4(inverse)
      local.set(pointer.x, pointer.y, 0.5).unproject(camera).applyMatrix4(inverse).sub(eye)
      const k = (1 - eye.z) / local.z
      local.multiplyScalar(k).add(eye)
    }

    if (visible) {
      const quotes = current === 'quotes'
      const fade = calm ? 1 : 1 - Math.exp(-dt * (quotes ? 16 : 7))
      for (let i = 0; i < COUNT; i++) {
        const o = i * STRIDE
        let lift = 0
        if (flat && !calm) {
          lift = Math.sin(goal[o] * 0.22 + goal[o + 1] * 0.16 + clock * 1.3) * 0.22
          if (hover) {
            const d = (goal[o] - local.x) ** 2 + (goal[o + 1] - local.y) ** 2
            lift += 2.6 * Math.exp(-d / 9)
          }
        }
        for (let k = 0; k < 3; k++) {
          const target = goal[o + k] + (k === 2 ? lift : 0)
          if (calm) {
            now[o + k] = target
            continue
          }
          // A damped spring per axis; a different pace per block makes the swarm.
          // Cards are driven by the scroll position, so they follow it closely instead.
          if (quotes) {
            now[o + k] += (target - now[o + k]) * fade
            continue
          }
          const p = pace[i]
          const s = i * 3 + k
          speed[s] += ((target - now[o + k]) * 62 * p - speed[s] * 12.5 * p) * dt
          now[o + k] += speed[s] * dt
        }
        for (let k = 3; k < STRIDE; k++) now[o + k] += (goal[o + k] - now[o + k]) * fade
        position.fromArray(now, o)
        scaling.set(
          Math.max(now[o + 3], 1e-4),
          Math.max(now[o + 4], 1e-4),
          Math.max(now[o + 5], 1e-4),
        )
        rotation.fromArray(now, o + 6).normalize()
        mesh.setMatrixAt(i, matrix.compose(position, rotation, scaling))
        mesh.setColorAt(i, color.fromArray(now, o + 10))
      }
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
    // An empty frame still has to be drawn once to clear the last one.
    group.visible = visible
    renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(frame)

  return () => {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    window.removeEventListener('pointermove', onPointer)
    geometry.dispose()
    material.dispose()
    ocean.geometry.dispose()
    ocean.material.dispose()
    environment.dispose()
    mesh.dispose()
    renderer.dispose()
  }
}
