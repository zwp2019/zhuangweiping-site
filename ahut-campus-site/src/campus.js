import { nearGate } from './gate.js'
import * as T from 'three'
import { group, mesh, box, rod, paint, blob, rand, batch, pi } from './art.js'
const white = 0xfff5db,
  green = 0xc8ccc2,
  metal = 0x314e57,
  blue = 0x51a2bd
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
  sun.shadow.mapSize.set(2048, 2048)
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
export function hoop(o, z, dir) {
  const p = group(o, 0, 0, z)
  p.rotation.y = dir
  box(p, green, 0, 1.68, 0, 0.21, 3.4, 0.21)
  rod(p, green, [0, 2.35, 0], [0, 3.18, 1], 0.126)
  box(p, white, 0, 3.37, 1, 2.41, 1.48, 0.13)
  box(p, blue, 0, 3.37, 1.08, 2.15, 1.25, 0.04)
  box(p, white, 0, 3.27, 1.12, 0.96, 0.68, 0.04)
  box(p, blue, 0, 3.27, 1.15, 0.8, 0.53, 0.05)
  mesh(p, new T.TorusGeometry(0.39, 0.045, 6, 32), 0xe44524, 0, 2.98, 1.56).rotation.x = pi / 2
  for (let i = 0; i < 10; i++) {
    let a = i * pi * 0.2
    rod(
      p,
      white,
      [0.38 * Math.sin(a), 2.98, 1.56 + 0.38 * Math.cos(a)],
      [0.26 * Math.sin(a + 0.5), 2.52, 1.56 + 0.26 * Math.cos(a + 0.5)],
      0.013,
    )
  }
  return p
}

export function streetDetails(scene, roads) {
  const stripes = group(scene)
  for (const [name, type, p, area] of roads) {
    if (!name || area || type !== 'residential') continue
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        dx = p[i][0] - x,
        dz = p[i][1] - z,
        l = Math.hypot(dx, dz)
      if (l < 8 || nearGate(x, z)) continue
      const o = group(stripes, x, 0, z)
      o.rotation.y = -Math.atan2(dz, dx)
      for (let a = 4; a < l - 3; a += 6) box(o, 0xe8cc85, a, 0.013, 0, 2.9, 0.007, 0.12)
      if (l > 18)
        for (let d of [-1, 1]) {
          box(o, 0xd5d4cc, l / 2, 0.012, d * 4.05, l - 10, 0.006, 0.1)
          box(o, 0x908d80, l / 2, 0.041, d * 4.48, l - 10, 0.083, 0.17)
        }
      if (l > 74) for (let k = -5; k <= 5; k++) box(o, 0xd5d5ca, 8, 0.018, k * 0.72, 2.6, 0.009, 0.39)
    }
  }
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
  for (const start of [249, 269, 282]) {
    for (let i = 0; i < 8; i++) {
      const o = group(bikes, start + i * 0.79, 0, -289.88 + rand() * 0.13)
      o.rotation.y = 0.23 + rand() * 0.34
      const color = [0x487e93, 0xb7b1a7, 0x3f4549, 0xb68136, 0xbe4d36][i % 5]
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
  for (let x of [249, 282]) {
    for (let k = 0; k <= 3; k++)
      box(bikes, 0x656869, x - 0.54 + 2.28 * k, 1.19, -288.87, 0.068, 2.38, 0.096)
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
    for (let j = 0; j < 150000; j++) {
      c.fillStyle = j % 2 ? '#1614131f' : '#ecebdd1a'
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
