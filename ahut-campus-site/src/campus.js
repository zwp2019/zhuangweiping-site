import { racks } from './street.js'
import { roadPaint } from './roadPaint.js'
import * as T from 'three'
import { group, mesh, cyl, box, rod, paint, blob, rand, batch, pi } from './art.js'
import { isMobile } from './device.js'
const white = 0xfff5db,
  green = 0xc8ccc2,
  metal = 0x314e57
export function lighting(s, out = true) {
  const ambient = new T.HemisphereLight(0xe4efff, 0xd4c0ae, out ? 1.72 : 1.49)
  const sun = new T.DirectionalLight(0xffefce, out ? 2.16 : 1.28)
  sun.castShadow = true
  let c = sun.shadow.camera,
    d = out ? 48 : 11
  c.left = c.top = d
  c.right = c.bottom = -d
  c.far = 270
  c.near = 1
  c.updateProjectionMatrix()
  sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048)
  sun.shadow.normalBias = 0.022
  sun.shadow.bias = -0.00028
  sun.shadow.radius = 2
  s.add(ambient, sun, sun.target)
  function follow(x = 0, z = 0) {
    sun.position.set(x - (out ? 70 : 9), out ? 64 : 72, z + (out ? 46 : 23))
    sun.target.position.set(x, 0, z)
  }
  follow()
  return { sun, ambient, follow }
}
const hoopRim = new T.TorusGeometry(0.232, 0.014, 6, 32)
export function hoop(o, z, dir) {
  const p = group(o, 0, 0, z)
  p.rotation.y = dir
  // Rear support stands outside the baseline. The rim projects 1.57 m into play.
  box(p, green, 0, 0.164, 0, 0.93, 0.31, 1.01)
  box(p, green, 0, 1.29, 0, 0.18, 2.54, 0.19)
  box(p, 0x276365, 0, 1, 0.11, 0.32, 1.43, 0.24)
  for (const d of [-1, 1]) {
    rod(p, green, [0, 2.35, 0], [d * 0.58, 3.23, 1.78], 0.058)
    rod(p, green, [0, 2.35, 0], [d * 0.58, 3.79, 1.78], 0.042)
  }
  box(p, white, 0, 3.475, 1.8, 1.8, 1.05, 0.073)
  box(p, 0x567881, 0, 3.475, 1.84, 1.71, 0.96, 0.016)
  box(p, white, 0, 3.266, 1.852, 0.59, 0.45, 0.012)
  box(p, 0x567881, 0, 3.266, 1.862, 0.51, 0.37, 0.012)
  box(p, 0xc84520, 0, 3.024, 1.93, 0.15, 0.07, 0.17)
  mesh(p, hoopRim, 0xe44524, 0, 3.05, 2.22).rotation.x = pi / 2
  for (let i = 0; i < 10; i++) {
    const a = i * pi * 0.2
    for (const d of [-1, 1])
      rod(
        p,
        white,
        [0.23 * Math.sin(a), 3.05, 2.22 + 0.23 * Math.cos(a)],
        [0.14 * Math.sin(a + d * 0.63), 2.65, 2.22 + 0.14 * Math.cos(a + d * 0.63)],
        0.007,
        4,
      )
  }
  return p
}

export function streetDetails(scene, roads, width) {
  const stripes = group(scene)
  roadPaint(scene, roads, width, stripes)
  for (const x of [226, 267, 310]) {
    for (let i = 0; i < 4; i++)
      box(stripes, 0x666962, x + i * 0.18, 0.022, -291.04 - (x - 226) * 0.011, 0.14, 0.028, 0.32)
  }
  for (let i = 0; i < 110; i++) {
    const x = 226 + i
    box(stripes, i % 2 ? 0x9e9b91 : 0x969587, x, 0.05, -289.74 - (x - 226) * 0.012, 0.984, 0.099, 0.16)
  }
  batch(stripes)
  const bikes = group(scene)
  const rim = new T.TorusGeometry(0.299, 0.023, 6, 30)
  const tire = new T.TorusGeometry(0.184, 0.05, 6, 20)
  function parkedScooter(o, color) {
    const dark = 0x28292e
    for (const d of [-1, 1]) {
      mesh(o, tire, dark, 0, 0.234, d * 0.54).rotation.y = pi / 2
      cyl(o, 0x85898b, 0, 0.234, d * 0.54, 0.14, 0.089, 0.14, 14).rotation.z = pi / 2
      rod(o, dark, [0, 0.234, d * 0.54], [0, 0.54, d * 0.41], 0.06)
    }
    box(o, dark, 0, 0.21, 0, 0.39, 0.13, 0.83)
    box(o, color, 0, 0.47, -0.35, 0.4, 0.43, 0.65, 0.11)
    box(o, dark, 0, 0.74, -0.35, 0.39, 0.13, 0.71, 0.06)
    box(o, 0xb93022, 0, 0.6, -0.68, 0.26, 0.07, 0.02)
    box(o, color, 0, 0.56, 0.39, 0.4, 0.68, 0.14, 0.06).rotation.x = 0.1
    rod(o, dark, [0, 0.85, 0.41], [0, 1.08, 0.33], 0.041)
    rod(o, dark, [-0.32, 1.08, 0.33], [0.32, 1.08, 0.33], 0.025)
    box(o, color, 0, 1.08, 0.36, 0.39, 0.17, 0.19, 0.06)
    box(o, white, 0, 1.08, 0.45, 0.23, 0.1, 0.03, 0.014)
    blob(o, 0, 0, 0.39, 1.01)
  }
  function parkedRow(parent, start, z, count, variation) {
    for (let i = 0; i < count; i++) {
      const o = group(parent, start + i * 0.79, 0, z + variation() * 0.13)
      o.rotation.y = 0.23 + variation() * 0.34
      const color = [0x487e93, 0xb7b1a7, 0x3f4549, 0xb68136, 0xbe4d36][i % 5]
      if (i % 3 === 1) {
        parkedScooter(o, color)
        continue
      }
      for (let d of [-1, 1]) {
        mesh(o, rim, 0x242424, 0, 0.316, d * 0.55).rotation.y = pi / 2
        for (let j = 0; j < 6; j++) {
          const a = (j * pi) / 6
          rod(
            o,
            0x8b8c86,
            [0, 0.316 + 0.281 * Math.sin(a), d * 0.55 + 0.281 * Math.cos(a)],
            [0, 0.316 - 0.281 * Math.sin(a), d * 0.55 - 0.281 * Math.cos(a)],
            0.005,
            4,
          )
        }
        rod(o, color, [0, 0.316, d * 0.55], [0, 0.29, -0.05], 0.019)
        rod(o, color, [0, 0.316, d * 0.55], [0, 0.91, d * 0.37], 0.022)
      }
      rod(o, color, [0, 0.29, -0.05], [0, 0.75, 0.41], 0.034)
      rod(o, color, [0, 0.29, -0.05], [0, 0.91, -0.37], 0.024)
      rod(o, metal, [0, 0.91, 0.37], [0, 1.07, 0.38], 0.018)
      rod(o, metal, [-0.28, 1.07, 0.38], [0.28, 1.07, 0.38], 0.022)
      box(o, 0x292725, 0, 0.93, -0.37, 0.195, 0.062, 0.28, 0.027)
      box(o, 0x494947, 0, 0.81, 0.62, 0.34, 0.2, 0.29)
      blob(o, 0, 0, 0.31, 0.95)
    }
  }
  for (const x of [249, 269, 282]) parkedRow(bikes, x, -289.88, 8, rand)
  for (const [x, z] of racks) {
    const row = group(scene, x, 0, z)
    row.userData.streetDetail = true
    let k = 0
    parkedRow(row, -1.58, 0, 5, () => 0.5 + 0.5 * Math.cos(++k * x))
    batch(row)
  }
  for (let x of [249, 282]) {
    for (let k = 0; k <= 3; k++) box(bikes, 0x656869, x - 0.54 + 2.28 * k, 1.19, -288.87, 0.068, 2.38, 0.096)
    box(bikes, 0x6f7779, x + 2.91, 2.46, -289.86, 7.39, 0.096, 2.72).rotation.x = -0.11
    for (let k = 0; k <= 28; k++)
      box(bikes, 0xa1a5a3, x - 0.67 + 0.25 * k, 2.52, -289.86, 0.034, 0.031, 2.74).rotation.x = -0.11
  }
  batch(bikes)
}

// Separate high resolution markings keep thin court lines visible at player height.
export function sportsSurface(scene, courts) {
  const decal = (texture, w, h, x, z, angle) => {
    const m = mesh(
      scene,
      new T.PlaneGeometry(w, h),
      new T.MeshLambertMaterial({ map: texture, transparent: true, depthWrite: false }),
      x,
      0.029,
      z,
    )
    m.rotation.order = 'YXZ'
    m.rotation.set(-pi / 2, angle, 0)
    m.receiveShadow = true
  }
  const court = paint(1024, 2048, (c, w, h) => {
    c.translate(w / 2, h / 2)
    c.scale(60, 60)
    c.fillStyle = '#417960'
    c.fillRect(-7.5, -14, 15, 28)
    c.strokeStyle = '#e3e1cd'
    c.lineWidth = 0.085
    c.strokeRect(-7.5, -14, 15, 28)
    c.beginPath()
    c.moveTo(-7.5, 0)
    c.lineTo(7.5, 0)
    c.stroke()
    c.beginPath()
    c.arc(0, 0, 1.8, 0, 2 * pi)
    c.fillStyle = '#ab4943'
    c.fill()
    c.stroke()
    c.beginPath()
    c.moveTo(-1.8, 0)
    c.lineTo(1.8, 0)
    c.stroke()
    for (let i = 0; i < 2; i++) {
      c.rotate(pi)
      c.fillStyle = '#9e4640'
      c.fillRect(-2.45, 8.2, 4.9, 5.8)
      c.strokeRect(-2.45, 8.2, 4.9, 5.8)
      c.beginPath()
      c.arc(0, 8.2, 1.8, 0, 2 * pi)
      c.stroke()
      c.beginPath()
      c.moveTo(-6.6, 14)
      c.lineTo(-6.6, 11.5)
      c.arc(0, 12.42, 6.66, pi + 0.134, 2 * pi - 0.134)
      c.lineTo(6.6, 14)
      c.stroke()
      c.beginPath()
      c.arc(0, 12.42, 1.25, pi, 2 * pi)
      c.stroke()
    }
    c.globalCompositeOperation = 'source-atop'
    const grains = isMobile ? 32000 : 150000
    for (let j = 0; j < grains; j++) {
      c.fillStyle = j % 2 ? '#16141311' : '#ecebdd0c'
      c.fillRect(rand() * 15 - 7.5, rand() * 28 - 14, 0.047, 0.047)
    }
  })
  const mat = new T.MeshLambertMaterial({ map: court, alphaTest: 0.35 })
  const surface = new T.InstancedMesh(new T.PlaneGeometry(1024 / 60, 2048 / 60), mat, courts.length)
  const t = new T.Object3D()
  courts.forEach(([x, z], i) => {
    t.position.set(x, 0.024, z)
    t.rotation.set(-pi / 2, 0, 0)
    t.scale.set(z > 0 ? 14 / 15 : 1, z > 0 ? 26 / 28 : 1, 1)
    t.updateMatrix()
    surface.setMatrixAt(i, t.matrix)
  })
  surface.receiveShadow = true
  scene.add(surface)
  const field = paint(2048, 4096, (c, w, h) => {
    c.translate(w / 2, h / 2)
    c.scale(21, 21)
    c.lineWidth = 0.155
    c.strokeStyle = '#e6e6d8'
    for (let i = 0; i < 9; i++) {
      const r = 45 - i * 1.21
      c.beginPath()
      c.roundRect(-r, -40 - r, 2 * r, 80 + 2 * r, r)
      if (i === 0) {
        c.fillStyle = '#a14b3e'
        c.fill()
      }
      if (i === 8) {
        c.globalCompositeOperation = 'destination-out'
        c.fill()
        c.globalCompositeOperation = 'source-over'
      }
      c.stroke()
    }
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 2 ? '#65983a55' : '#7499572e'
      c.fillRect(-32, -51 + i * 8.5, 64, 8.5)
    }
    c.strokeRect(-32, -51, 64, 102)
    c.strokeRect(-32, 0, 64, 51)
    c.beginPath()
    c.arc(0, 0, 9.15, 0, 2 * pi)
    c.stroke()
    for (const d of [-1, 1]) {
      c.strokeRect(-20, 51 * d, 40, -16.5 * d)
      c.strokeRect(-9.16, 51 * d, 18.32, -5.5 * d)
      c.beginPath()
      c.arc(0, d * 40, 0.2, 0, 2 * pi)
      c.stroke()
    }
  })
  decal(field, 2048 / 21, 4096 / 21, -363.92, 124.57, -0.36)
  const nets = group(scene, -363.92, 0, 124.57)
  nets.rotation.y = -0.36
  for (const d of [-1, 1]) {
    const goal = group(nets, 0, 0, d * 51)
    goal.rotation.y = d > 0 ? 0 : pi
    for (const side of [-1, 1]) {
      box(goal, white, side * 3.66, 1.22, 0, 0.106, 2.44, 0.106)
      rod(goal, white, [side * 3.66, 2.44, 0], [side * 3.66, 0.02, 1.3], 0.043)
    }
    box(goal, white, 0, 2.44, 0, 7.4, 0.12, 0.12)
    for (let i = -23; i <= 23; i++) rod(goal, white, [i * 0.157, 2.44, 0], [i * 0.157, 0.02, 1.3], 0.008, 4)
    for (let i = 1; i <= 14; i++) box(goal, white, 0, 2.44 - i * 0.16, i * 0.086, 7.3, 0.014, 0.014)
  }
  batch(nets)
}
