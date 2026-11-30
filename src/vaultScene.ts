import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function mountVaultScene(
  container: HTMLDivElement,
  read: () => { open: boolean; progress: number },
  onReady: (ready: boolean) => void,
) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const compact = container.clientWidth <= 500
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.25 : 1.6))
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  container.appendChild(renderer.domElement)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 80)
  const generator = new T.PMREMGenerator(renderer)
  const studio = new RoomEnvironment()
  const env = generator.fromScene(studio, 0.05)
  scene.environment = env.texture
  scene.environmentIntensity = 0.72
  studio.dispose()
  generator.dispose()
  const material = (color: number, metalness = 0, roughness = 0.55) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  const spruce = material(0x183832, 0.72, 0.3),
    enamel = material(0x8c2031, 0.62, 0.28),
    inlay = material(0x365c50, 0.7, 0.29)
  const brass = material(0xcc984e, 0.9, 0.22),
    steel = material(0x273331, 0.7, 0.37),
    edge = material(0xe9c378, 0.88, 0.25)
  const snow = material(0xcadbdc, 0.04, 0.88),
    wine = material(0xad3444, 0.28, 0.38),
    sprucePaper = material(0x317363, 0.16, 0.43)
  const leaf = material(0x20443c, 0, 0.9),
    ribbon = material(0xf6c778, 0.64, 0.32)
  const lit = new T.MeshStandardMaterial({
    color: 0xffcf8c,
    emissive: 0xff9933,
    emissiveIntensity: 2.8,
  })
  const ice = material(0x496779, 0.43, 0.45)
  const fixed = new T.Group()
  scene.add(fixed)
  function mesh(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geometry, mat)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  function box(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    r = 0.025,
  ) {
    return mesh(
      parent,
      new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)),
      mat,
      x,
      y,
      z,
    )
  }
  function cyl(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    mat: T.Material,
    sides = 40,
  ) {
    return mesh(
      parent,
      new T.CylinderGeometry(top, bottom, h, sides),
      mat,
      x,
      y,
      z,
    )
  }
  function ring(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    tube: number,
    mat: T.Material,
  ) {
    return mesh(parent, new T.TorusGeometry(r, tube, 10, 64), mat, x, y, z)
  }
  function ball(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    mat: T.Material,
  ) {
    return mesh(parent, new T.SphereGeometry(r, 12, 8), mat, x, y, z)
  }
  function frontDisk(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
    mat: T.Material,
  ) {
    const o = cyl(parent, x, y, z, r, r, d, mat)
    o.rotation.x = Math.PI / 2
    return o
  }
  let seed = 31
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  // The open-sided housing lets the lit interior appear behind the swinging door.
  cyl(fixed, 0, -0.19, 0, 3.05, 2.82, 0.35, ice, 80)
  cyl(fixed, 0, 0.006, 0, 3.06, 3.04, 0.1, snow, 80)
  box(fixed, 0, 0.25, 0, 2.72, 0.35, 1.82, spruce, 0.1)
  box(fixed, 0, 1.46, -0.76, 2.58, 2.51, 0.18, spruce, 0.09)
  for (const x of [-1.2, 1.2])
    box(fixed, x, 1.47, 0, 0.2, 2.56, 1.67, spruce, 0.07)
  for (const [y, h] of [
    [0.42, 0.16],
    [2.62, 0.2],
  ])
    box(fixed, 0, y, 0, 2.66, h, 1.79, brass, 0.065)
  box(fixed, 0, 2.77, 0, 2.79, 0.21, 1.92, spruce, 0.09)
  box(fixed, 0, 2.9, -0.02, 2.74, 0.09, 1.9, snow, 0.044)
  box(fixed, 1.31, 1.53, 0, 0.055, 1.85, 1.3, inlay)
  for (let i = 0; i < 9; i++)
    box(fixed, 1.35, 1.12 + i * 0.09, 0.03, 0.045, 0.034, 0.79, brass, 0.01)
  // A warm velvet-lined compartment holds a single wax-sealed envelope.
  box(fixed, 0, 1.48, -0.6, 2.18, 2.03, 0.18, enamel, 0.07)
  for (let i = 0; i < 7; i++)
    box(fixed, -0.93 + i * 0.31, 1.52, -0.472, 0.026, 1.75, 0.04, brass, 0.01)
  const letter = new T.Group()
  scene.add(letter)
  letter.position.set(0, 1.44, 0.22)
  letter.rotation.z = -0.1
  box(letter, 0, 0, 0, 1.42, 0.91, 0.12, material(0xefdbac, 0.08, 0.64), 0.035)
  const seam = material(0xb78751, 0.3, 0.5)
  for (const dir of [-1, 1]) {
    const fold = box(
      letter,
      dir * 0.32,
      0.18,
      0.069,
      0.78,
      0.022,
      0.012,
      seam,
      0.005,
    )
    fold.rotation.z = dir * 0.57
  }
  frontDisk(letter, 0, -0.035, 0.087, 0.15, 0.045, enamel)
  frontDisk(letter, 0, -0.035, 0.12, 0.072, 0.015, brass)
  const door = new T.Group()
  door.position.set(-1.19, 1.51, 0.91)
  scene.add(door)
  const dx = 1.18
  box(door, dx, 0, 0, 2.34, 2.12, 0.24, steel, 0.095)
  box(door, dx, 0, 0.11, 2.22, 2.02, 0.11, brass, 0.075)
  box(door, dx, 0, 0.18, 2.13, 1.94, 0.14, enamel, 0.09)
  box(door, dx, 0, 0.256, 1.88, 1.69, 0.036, steel, 0.065)
  box(door, dx, 0, 0.281, 1.84, 1.65, 0.041, enamel, 0.06)
  for (const x of [0.21, 2.16])
    for (const y of [-0.87, 0.87])
      frontDisk(door, x, y, 0.26, 0.052, 0.055, edge)
  for (const y of [-0.65, 0.63])
    cyl(door, 0.03, y, 0.17, 0.095, 0.095, 0.37, brass)
  const wheel = new T.Group()
  door.add(wheel)
  wheel.position.set(1.14, -0.025, 0.36)
  frontDisk(wheel, 0, 0, 0, 0.525, 0.23, steel)
  frontDisk(wheel, 0, 0, 0.125, 0.475, 0.05, brass)
  frontDisk(wheel, 0, 0, 0.16, 0.405, 0.06, inlay)
  ring(wheel, 0, 0, 0.26, 0.495, 0.06, edge)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const spoke = box(
      wheel,
      Math.sin(a) * 0.242,
      Math.cos(a) * 0.242,
      0.252,
      0.07,
      0.48,
      0.12,
      brass,
    )
    spoke.rotation.z = -a
    ball(wheel, Math.sin(a) * 0.49, Math.cos(a) * 0.49, 0.26, 0.091, brass)
  }
  frontDisk(wheel, 0, 0, 0.305, 0.166, 0.12, brass)
  frontDisk(wheel, 0, 0, 0.382, 0.091, 0.055, enamel)
  const dial = frontDisk(door, 1.96, -0.63, 0.33, 0.12, 0.08, edge)
  dial.rotation.z = 0.1
  for (let i = 0; i < 3; i++)
    frontDisk(door, 0.96 + i * 0.21, 0.67, 0.325, 0.037, 0.012, lit)
  // A wired garland is draped across the top rail, with cranberries and a ribbon bow.
  const berries = material(0x942135, 0.22, 0.36)
  for (let i = 0; i < 35; i++) {
    const u = i / 34,
      x = (u - 0.5) * 2.61,
      y = 2.79 - 0.16 * Math.sin(u * Math.PI)
    const sprig = mesh(
      fixed,
      new T.IcosahedronGeometry(0.093, 0),
      leaf,
      x,
      y,
      0.941,
    )
    sprig.scale.set(1.4, 0.72, 0.85)
    sprig.rotation.z = Math.sin(i) * 0.5
    if (i % 5 === 2) {
      ball(fixed, x, y - 0.05, 1.0, 0.039, berries)
      ball(fixed, x + 0.042, y - 0.025, 1.009, 0.029, berries)
    }
  }
  for (const dir of [-1, 1]) {
    const bow = ring(fixed, dir * 0.12, 2.65, 1.02, 0.14, 0.047, wine)
    bow.scale.y = 0.54
    bow.rotation.z = dir * 0.35
    const tail = box(fixed, dir * 0.079, 2.48, 1.025, 0.1, 0.29, 0.027, wine)
    tail.rotation.z = dir * 0.28
  }
  ball(fixed, 0, 2.65, 1.06, 0.069, wine)
  // Snow-laden evergreens, parcels, and a string of lights give the vault a scale.
  const tree = (x: number, z: number, h: number) => {
    cyl(fixed, x, h * 0.16, z, h * 0.044, h * 0.065, h * 0.32, steel, 9)
    for (let n = 0; n < 4; n++) {
      const y = h * (0.33 + n * 0.165),
        r = h * (0.265 - n * 0.046)
      const a = cyl(fixed, x, y, z, 0, r, h * 0.46, leaf, 8)
      a.rotation.y = n * 0.34
      const b = cyl(fixed, x, y + h * 0.047, z, 0, r * 0.87, h * 0.39, snow, 8)
      b.rotation.y = a.rotation.y
    }
    for (let i = 0; i < 12; i++) {
      const ht = 0.27 + i * 0.047,
        a = i * 2.2,
        r = h * (1 - ht) * 0.31
      ball(
        fixed,
        x + Math.cos(a) * r,
        h * ht,
        z + Math.sin(a) * r,
        h * 0.014,
        lit,
      )
    }
  }
  tree(-2.14, -0.5, 3.04)
  tree(1.68, -1.2, 2.53)
  tree(-2.37, 0.25, 1.06)
  function parcel(
    x: number,
    z: number,
    w: number,
    h: number,
    rot: number,
    mat: T.Material,
  ) {
    const g = new T.Group()
    g.position.set(x, 0.06, z)
    g.rotation.y = rot
    fixed.add(g)
    box(g, 0, h / 2, 0, w, h, w * 0.81, mat, 0.04)
    box(g, 0, h / 2, 0, w * 0.15, h + 0.018, w * 0.83, ribbon, 0.01)
    box(g, 0, h / 2, 0, w * 1.01, h + 0.024, w * 0.11, ribbon, 0.01)
    for (const a of [-1, 1]) {
      const loop = ring(g, a * 0.1 * w, h + 0.065, 0, w * 0.125, 0.024, ribbon)
      loop.scale.y = 0.57
      loop.rotation.z = a * 0.48
    }
  }
  parcel(-1.62, 0.95, 0.69, 0.52, 0.15, wine)
  parcel(-1.28, 1.38, 0.44, 0.37, -0.2, sprucePaper)
  parcel(1.58, 0.96, 0.6, 0.44, -0.26, wine)
  parcel(1.99, 0.66, 0.38, 0.3, 0.37, sprucePaper)
  // Batch immobile geometry by material so the scene stays light on phones.
  function batch(group: T.Group, skip?: T.Group) {
    group.updateMatrixWorld(true)
    const sets = new Map<T.Material, T.BufferGeometry[]>(),
      sources: T.Mesh[] = []
    group.traverse((obj) => {
      if (!(obj instanceof T.Mesh) || (skip && obj.parent === skip)) return
      const geo = obj.geometry.index
        ? obj.geometry.toNonIndexed()
        : obj.geometry.clone()
      geo.applyMatrix4(
        new T.Matrix4()
          .copy(group.matrixWorld)
          .invert()
          .multiply(obj.matrixWorld),
      )
      const list = sets.get(obj.material) ?? []
      list.push(geo)
      sets.set(obj.material, list)
      sources.push(obj)
    })
    sources.forEach((s) => {
      s.removeFromParent()
      s.geometry.dispose()
    })
    sets.forEach((arr, mat) => {
      const geo = mergeGeometries(arr)
      if (geo) group.add(new T.Mesh(geo, mat))
      arr.forEach((g) => g.dispose())
    })
  }
  batch(letter)
  batch(fixed)
  batch(door, wheel)
  batch(wheel)
  scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  scene.add(new T.HemisphereLight(0xbeddf1, 0x413320, 1.2))
  const key = new T.DirectionalLight(0xffe3b0, 3.1)
  key.position.set(-3, 6, 5)
  key.castShadow = true
  const shadowSize = compact ? 512 : 1024
  key.shadow.mapSize.set(shadowSize, shadowSize)
  Object.assign(key.shadow.camera, {
    left: -3.9,
    right: 3.9,
    top: 3.9,
    bottom: -3.9,
    near: 0.4,
    far: 18,
  })
  key.shadow.normalBias = 0.023
  key.shadow.bias = -0.0003
  scene.add(key)
  const rim = new T.DirectionalLight(0x8ee8dc, 3.8)
  rim.position.set(2, 3, -3)
  scene.add(rim)
  const flash = new T.PointLight(0xffad5f, 0, 7)
  flash.position.set(0, 1.6, 1.21)
  scene.add(flash)
  const points = new Float32Array(165 * 3)
  for (let i = 0; i < points.length; i += 3) {
    points[i] = (rand() - 0.5) * 10
    points[i + 1] = rand() * 7 - 0.5
    points[i + 2] = (rand() - 0.5) * 7
  }
  const flakes = new T.BufferGeometry()
  flakes.setAttribute('position', new T.BufferAttribute(points, 3))
  const dust = new T.Points(
    flakes,
    new T.PointsMaterial({
      color: 0xe2f8ff,
      size: 0.023,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    }),
  )
  scene.add(dust)
  let firstFrame = true
  let lost = false
  let px = 0,
    py = 0,
    last = 0,
    t = 0,
    angle = 0,
    angleWheel = 0,
    freeze = false,
    id = 0
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  function draw(now: number) {
    id = requestAnimationFrame(draw)
    if (now - last < 32) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt
    const target = read(),
      s = media.matches ? 1 : 1 - Math.exp(-dt * 4)
    const goal = target.open ? -1.77 : 0
    angle += (goal - angle) * s
    angleWheel +=
      ((target.open ? 3.7 : target.progress * 0.74) - angleWheel) * s
    door.rotation.y = angle
    wheel.rotation.z = angleWheel
    const lift = Math.max(0, Math.min(1, (Math.abs(angle) - 0.65) / 1.1))
    letter.position.set(
      0.08 * lift,
      1.44 + lift * (0.2 + 0.035 * Math.sin(t * 2.7)),
      0.22 + 1.18 * lift,
    )
    letter.rotation.z = -0.1 + lift * 0.15
    letter.rotation.y = lift * 0.31
    flash.intensity = Math.abs(angle) * 3.1 + Math.sin(lift * Math.PI) * 2.2
    const orbit = media.matches ? 0 : Math.sin(t * 0.22) * 0.08 + px * 0.12
    camera.position.set(
      4.0 + orbit * 2.8,
      3.65 + (media.matches ? 0 : py * 0.15),
      6.9 - orbit,
    )
    camera.lookAt(0, 1.3, 0)
    if (!media.matches) {
      for (let i = 1; i < points.length; i += 3) {
        points[i] -= dt * 0.42
        if (points[i] < -0.45) points[i] = 6.5
      }
      flakes.attributes.position.needsUpdate = true
    }
    renderer.render(scene, camera)
    if (firstFrame) {
      firstFrame = false
      onReady(true)
    }
  }
  function resize() {
    const { width, height } = container.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = Math.max(34, 43 / camera.aspect)
    camera.updateProjectionMatrix()
  }
  function move(e: PointerEvent) {
    const b = container.getBoundingClientRect()
    px = (e.clientX - b.left) / b.width - 0.5
    py = (e.clientY - b.top) / b.height - 0.5
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  resize()
  function syncFrames() {
    cancelAnimationFrame(id)
    if (!freeze && !document.hidden && !lost) {
      last = 0
      id = requestAnimationFrame(draw)
    }
  }
  function contextLost() {
    lost = true
    onReady(false)
    syncFrames()
  }
  function contextRestored() {
    lost = false
    firstFrame = true
    syncFrames()
  }
  const observer = new IntersectionObserver(([entry]) => {
    freeze = !entry.isIntersecting
    syncFrames()
  })
  observer.observe(container)
  document.addEventListener('visibilitychange', syncFrames)
  renderer.domElement.addEventListener('webglcontextlost', contextLost)
  renderer.domElement.addEventListener('webglcontextrestored', contextRestored)
  container.addEventListener('pointermove', move)
  syncFrames()
  return () => {
    cancelAnimationFrame(id)
    observer.disconnect()
    resizeObserver.disconnect()
    container.removeEventListener('pointermove', move)
    document.removeEventListener('visibilitychange', syncFrames)
    renderer.domElement.removeEventListener('webglcontextlost', contextLost)
    renderer.domElement.removeEventListener(
      'webglcontextrestored',
      contextRestored,
    )
    const materials = new Set<T.Material>()
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points) {
        o.geometry.dispose()
        materials.add(o.material)
      }
    })
    materials.forEach((m) => m.dispose())
    env.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
