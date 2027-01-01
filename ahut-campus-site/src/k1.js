import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { mesh, group, box, ball, rod, cyl, batch, paint, pi, blob, rand, sign } from './art.js'
import { grove } from './landscape.js'

const steel = 0x272d31,
  chrome = 0x9c9f9c,
  white = 0xeeeae0,
  ink = 0x22272b
const bedEnds = [-1.16, 1.055]
const balconyZ = -3.08
const sides = [-1, 1]
const clothes = [0xc94136, 0xabc5df, 0xeae0c7, 0x314257, 0xf1b536, 0xa34d38, 0xced3d8]
const chairSpots = []
for (const d of sides) for (const z of bedEnds) chairSpots.push([d * 1.032, z + d * 0.11])
export function onBalcony(z) {
  return z < balconyZ
}
export function dormClear(x, z, camera = false) {
  const gap = camera ? 0.21 : 0.26
  if (Math.abs(x) > 2.14 - gap || z > 3.21 - gap || z < -4.81 + gap) return false
  if (Math.abs(z - balconyZ) < gap + 0.07 && (x < -0.12 + gap || x > 1.16 - gap)) return false
  if (z < balconyZ) return true
  if (z < -2.26 && x < -1.07) return false
  if (z > 2.23 && Math.abs(x) > 1.34) return false
  if (Math.abs(z + 0.059) < 2.18 + gap && Math.abs(x) > 1.071 - gap) return false
  // The ladder feet project into the aisle beyond the steel uprights.
  if (Math.abs(x) > 0.856 - gap && bedEnds.some((c) => Math.abs(z - c - 0.808 * Math.sign(x)) < 0.22 + gap))
    return false
  if (!camera && chairSpots.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 0.57)) return false
  return true
}

function officeChair(o, x, z, d, full) {
  const g = group(o, x, 0, z)
  g.rotation.y = d * (pi * 0.5 + (full ? 0.21 : -0.14))
  for (let i = 0; i < 5; i++) {
    const leg = group(g)
    leg.rotation.y = (i * 2 * pi) / 5
    rod(leg, chrome, [0, 0.143, 0], [0.291, 0.077, 0], 0.018)
    cyl(leg, steel, 0.29, 0.054, 0, 0.013, 0.051)
    cyl(leg, ink, 0.29, 0.036, 0, 0.036, 0.051, 0.036, 12).rotation.x = pi / 2
    for (let k of sides)
      cyl(leg, chrome, 0.29, 0.036, k * 0.026, 0.022, 0.005, 0.022, 12).rotation.x = pi / 2
  }
  cyl(g, chrome, 0, 0.26, 0, 0.032, 0.32)
  cyl(g, ink, 0, 0.176, 0, 0.048, 0.153)
  box(g, ink, 0, 0.451, 0, 0.513, 0.096, 0.49, 0.04)
  box(g, 0x353b42, 0, 0.498, 0.01, 0.49, 0.067, 0.46, 0.031)
  for (let k of sides) {
    rod(g, ink, [0.21 * k, 0.417, -0.15], [0.247 * k, 0.68, -0.19], 0.02)
    rod(g, ink, [0.22 * k, 0.438, 0.117], [0.247 * k, 0.667, 0.117], 0.019)
    box(g, ink, k * 0.247, 0.682, -0.026, 0.064, 0.046, 0.395, 0.02)
  }
  const back = group(g, 0, 0.421, -0.207)
  back.rotation.x = -0.14
  box(back, steel, 0, 0.283, 0, 0.47, 0.51, 0.065, 0.03)
  box(back, 0x282e35, 0, 0.289, 0.031, 0.418, 0.435, 0.06, 0.025)
  box(back, ink, 0, 0.244, -0.047, 0.102, 0.481, 0.046)
  if (full) {
    box(back, steel, 0, 0.577, 0, 0.092, 0.178, 0.046)
    box(back, 0x202428, 0, 0.708, 0, 0.339, 0.173, 0.102, 0.046)
  }
  blob(g, 0, 0, 0.47, 0.398)
}
function flask(o, x, z) {
  const a = group(o, x, 0, z)
  cyl(a, 0x83c4cc, 0, 0.144, 0, 0.089, 0.276, 0.093)
  cyl(a, white, 0, 0.31, 0, 0.093, 0.066, 0.059)
  cyl(a, 0x797978, 0, 0.35, 0, 0.057, 0.036)
  cyl(a, 0x4c4a4b, 0, 0.371, 0, 0.04, 0.007)
  for (const h of [0.104, 0.291]) rod(a, white, [0.07, h, 0], [0.128, h, 0], 0.012)
  cyl(a, white, 0.128, 0.195, 0, 0.013, 0.189)
}
function cable(o, points, r = 0.004) {
  const curve = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
  mesh(o, new T.TubeGeometry(curve, 16, r, 5, false), ink, 0, 0, 0)
}
function screenTexture() {
  const map = paint(512, 302, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#1c344c')
    sky.addColorStop(0.69, '#ef9972')
    sky.addColorStop(1, '#d5bf93')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffe7ac'
    c.beginPath()
    c.arc(338, 136, 29, 0, pi * 2)
    c.fill()
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ['#bd7671', '#785567', '#493d56', '#273449', '#15263a'][i]
      c.beginPath()
      c.moveTo(0, h)
      for (let x = 0; x <= w; x += 4)
        c.lineTo(x, 159 + i * 22 + 23 * Math.sin(x * 0.014 + i) + 6 * Math.sin(x * 0.046) + rand() * 7)
      c.lineTo(w, h)
      c.fill()
    }
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#d3eeed' : '#8ec8db'
      c.fillRect(11, 14 + i * 37, 16, 17)
    }
    c.fillStyle = '#101927'
    c.fillRect(0, 287, w, 15)
    for (let i = 0; i < 9; i++) {
      c.fillStyle = i % 2 ? '#daad73' : '#8bb9db'
      c.fillRect(145 + i * 23, 290, 9, 9)
    }
  })
  return new T.MeshBasicMaterial({ map })
}

// Draw wood grain and soft contact shading once per finish, shared by all four beds.
function veneer(base, recessed = false) {
  const map = paint(512, 512, (c, w, h) => {
    c.fillStyle = base
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 2200; i++) {
      const x = rand() * w,
        y = rand() * h
      c.strokeStyle = i % 2 ? '#fff5cf10' : '#43241110'
      c.lineWidth = rand() * 3
      c.beginPath()
      c.moveTo(x, y - 213)
      c.bezierCurveTo(x + 4, y - 99, x - 6, y - 7, x, y + 136)
      c.stroke()
    }
    for (const horizontal of [false, true]) {
      const shade = c.createLinearGradient(0, 0, horizontal ? w : 0, horizontal ? 0 : h)
      shade.addColorStop(0, recessed ? '#261508c0' : '#23160441')
      shade.addColorStop(recessed ? 0.25 : 0.1, '#2a1b0400')
      shade.addColorStop(0.93, '#2a1b0400')
      shade.addColorStop(1, '#2415083a')
      c.fillStyle = shade
      c.fillRect(0, 0, w, h)
    }
  })
  return new T.MeshLambertMaterial({ map })
}
function laptop(a) {
  const g = group(a, 0.758, 0.775, 0.079)
  g.rotation.y = -0.51
  box(g, steel, 0, 0.012, 0, 0.334, 0.019, 0.209, 0.006)
  box(g, 0x62656a, 0, 0.024, 0.062, 0.107, 0.003, 0.063)
  for (let i = 0; i < 5; i++) box(g, 0x545456, 0, 0.024, -0.081 + 0.021 * i, 0.301, 0.003, 0.017)
  const lid = group(g, 0, 0.018, -0.094)
  lid.rotation.x = -0.18
  box(lid, ink, 0, 0.104, 0, 0.334, 0.212, 0.013, 0.006)
  box(lid, 0x2c343e, 0, 0.107, 0.008, 0.315, 0.188, 0.004)
  cable(a, [
    [0.572, 0.786, 0.059],
    [0.482, 0.78, 0.061],
    [0.493, 0.806, -0.057],
    [0.41, 0.78, -0.184],
    [0.38, 0.79, -0.355],
  ])
}
function studyUnit(o, d, z, n, { screen, oak, panel, lining }) {
  const a = group(o, 1.62 * d, 0, z)
  a.rotation.y = (-d * pi) / 2
  const palette = [0x404c5a, 0x5c2824, 0xbdac84, 0x315359, 0xb46b31, 0xe7d7b0]
  const frame = 0x2b3034
  // The shallow shelving, drawers and two-door cabinet fit under one loft.
  box(a, 0x785432, 0, 0.911, -0.479, 2.1, 1.821, 0.038)
  for (const [lo, hi] of [
    [0.013, 0.71],
    [0.777, 1.3],
    [1.321, 1.617],
    [1.63, 1.818],
  ])
    mesh(a, new T.PlaneGeometry(1.462, hi - lo), lining, 0.27, (lo + hi) / 2, -0.458)
  for (const x of [-1.025, -0.474, 1.01]) box(a, oak, x, 0.915, -0.137, 0.04, 1.83, 0.68)
  for (const k of sides) {
    box(a, panel, -0.746 + k * 0.126, 0.915, 0.201, 0.249, 1.76, 0.032)
    rod(a, chrome, [-0.746 + k * 0.055, 0.83, 0.237], [-0.746 + k * 0.055, 0.962, 0.237], 0.009)
  }
  box(a, oak, 0.275, 0.742, -0.124, 1.485, 0.054, 0.73)
  box(a, 0xa7713b, 0.275, 0.706, 0.226, 1.46, 0.019, 0.025)
  box(a, 0x9e703e, 0.794, 0.338, -0.122, 0.409, 0.679, 0.627)
  for (let j = 0; j < 3; j++) {
    const f = j === 2 && n === 2 ? 0.286 : 0.214
    box(a, panel, 0.798, 0.12 + j * 0.224, f, 0.391, 0.208, 0.035)
    box(a, chrome, 0.799, 0.156 + j * 0.224, f + 0.025, 0.092, 0.015, 0.019)
  }
  for (let k of [1.31, 1.624]) box(a, oak, 0.267, k, -0.299, 1.45, 0.029, 0.343)
  box(a, oak, 0.682, 1.28, -0.289, 0.028, 1.012, 0.344)
  box(a, oak, 0.836, 1.04, -0.299, 0.298, 0.029, 0.343)
  for (let i = 0; i < 9; i++) {
    const h = 0.17 + rand() * 0.096
    box(a, palette[(i + n) % 6], -0.405 + i * 0.048, 1.325 + h * 0.5, -0.282, 0.042, h, 0.212)
    box(a, white, -0.405 + i * 0.048, 1.394, -0.172, 0.033, 0.014, 0.01)
  }
  for (let j = 0; j < 4; j++) {
    box(a, palette[(n + j) % 6], 0.196, 1.345 + 0.039 * j, -0.257, 0.31, 0.038, 0.17).rotation.y = 0.04 * j
    box(a, white, 0.196, 1.345 + 0.039 * j, -0.163, 0.293, 0.027, 0.015)
  }
  for (let k = 0; k < 3; k++) {
    const x = 0.427 + 0.077 * k
    cyl(a, white, x, 1.398, -0.21, 0.034, 0.145)
    cyl(a, palette[(k + n) % 6], x, 1.391, -0.21, 0.035, 0.04)
    cyl(a, white, x, 1.487, -0.21, 0.023, 0.036)
  }
  box(a, 0xb8a68e, 0.329, 1.725, -0.26, 0.508, 0.17, 0.216)
  for (let i = 0; i < 5; i++)
    box(a, palette[(i + n) % 6], 0.736 + i * 0.048, 1.186, -0.245, 0.041, 0.25, 0.194)
  if (n === 1 || n === 2) laptop(a)
  else {
    cyl(a, 0x475357, 0.768, 0.829, 0.015, 0.049, 0.12)
    for (let i = -2; i <= 2; i++)
      rod(a, i % 2 ? ink : 0xb9b9ac, [0.768, 0.837, 0.015], [0.768 + i * 0.031, 0.988, 0.03], 0.005)
  }
  for (let j = 0; j < 3; j++) {
    const pack = group(a, -0.287 + j * 0.207, 1.636, -0.286)
    pack.rotation.y = -0.2 + j * 0.18
    box(pack, palette[(n + j + 1) % 6], 0, 0.067, 0, 0.185, 0.131, 0.158)
    box(pack, 0xbdb4a6, 0, 0.067, 0.082, 0.144, 0.041, 0.006)
  }
  box(a, ink, 0.068, 0.781, -0.263, 0.211, 0.018, 0.155)
  box(a, ink, 0.068, 0.873, -0.288, 0.053, 0.17, 0.04)
  box(a, ink, 0.068, 1.052, -0.239, 0.565, 0.332, 0.036, 0.013)
  if (n === 2 || n === 1) mesh(a, new T.PlaneGeometry(0.536, 0.299), screen, 0.068, 1.052, -0.218)
  else box(a, 0x243444, 0.068, 1.052, -0.218, 0.53, 0.3, 0.003)
  box(a, 0x282c33, 0.135, 0.772, 0.065, 0.853, 0.006, 0.297)
  box(a, steel, 0.056, 0.79, 0.079, 0.408, 0.021, 0.141)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 14; j++)
      box(a, 0x525358, j * 0.027 - 0.121, 0.804, 0.03 + 0.024 * i, 0.024, 0.006, 0.02)
  ball(a, 0x51535a, 0.409, 0.794, 0.082, 0.036, 0.021, 0.058)
  cable(a, [
    [0.41, 0.795, 0.035],
    [0.42, 0.798, -0.134],
    [0.306, 0.809, -0.323],
    [0.06, 0.895, -0.281],
  ])
  cyl(a, white, 0.531, 0.785, -0.201, 0.076, 0.029)
  rod(a, white, [0.531, 0.786, -0.202], [0.544, 1.198, -0.242], 0.012)
  rod(a, white, [0.544, 1.198, -0.242], [0.446, 1.16, 0.036], 0.024)
  cyl(a, n % 2 ? 0xabc366 : 0x436082, -0.342, 0.832, 0.024, 0.043, 0.127)
  cyl(a, 0x343022, -0.342, 0.898, 0.024, 0.039, 0.004)
  // Dark steel frame, timber slats, linen and the offset climbing ladder.
  for (let i of sides) for (let k of sides) box(a, frame, 1.046 * i, 0.966, 0.477 * k, 0.039, 1.933, 0.039)
  for (let j = 0; j < 11; j++) box(a, 0xbb945e, -0.96 + 0.192 * j, 1.845, 0, 0.187, 0.057, 0.938)
  for (let k of sides) box(a, frame, 0, 1.827, k * 0.479, 2.12, 0.096, 0.05)
  box(a, 0xe0ded1, 0, 1.932, 0, 2.044, 0.12, 0.918, 0.045)
  box(a, n % 2 ? 0x678aa2 : 0x658aa3, 0.225, 2.032, 0, 1.526, 0.129, 0.913, 0.062)
  box(a, 0xede9da, -0.738, 2.05, 0, 0.42, 0.142, 0.765, 0.068)
  for (let k = 0; k < 6; k++) box(a, frame, -0.973 + k * 0.306, 2.079, 0.48, 0.022, 0.477, 0.026)
  box(a, frame, -0.203, 2.306, 0.48, 1.58, 0.028, 0.035)
  for (let k of sides) {
    const x = 0.808 + k * 0.196
    rod(a, frame, [x, 0.03, 0.744], [x, 1.716, 0.51], 0.021)
    rod(a, frame, [x, 1.716, 0.51], [x, 2.155, 0.51], 0.021)
  }
  for (let j = 1; j <= 6; j++) box(a, frame, 0.808, 0.275 * j, 0.744 - j * 0.038, 0.395, 0.031, 0.076)
  // Mesh bed curtains gathered along their tension rods.
  for (const k of sides) cyl(a, steel, k * 1.043, 2.406, 0.441, 0.011, 1.073)
  rod(a, chrome, [-1.043, 2.934, 0.441], [1.043, 2.934, 0.441], 0.01)
  const curtain = new T.PlaneGeometry(n === 3 ? 1.36 : 0.91, 0.941, 54, 8)
  const uv = curtain.attributes.position
  for (let k = 0; k < uv.count; k++) {
    const x = uv.getX(k),
      y = uv.getY(k)
    uv.setZ(k, 0.044 * Math.sin(x * 55) + 0.021 * Math.cos(x * 28 + y * 4))
    uv.setY(k, y + 0.024 * Math.cos(x * 13) * (0.47 - y))
  }
  curtain.computeVertexNormals()
  mesh(
    a,
    curtain,
    new T.MeshLambertMaterial({
      color: n === 3 ? 0x4c748d : 0x638eaf,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.76,
    }),
    n === 3 ? -0.348 : -0.561,
    2.455,
    0.434,
  )
  officeChair(o, d * 1.032, z + d * 0.11, d, n % 2 === 0)
}

function floralPane(o) {
  const flower = paint(384, 688, (c, w, h) => {
    c.fillStyle = '#d1edf438'
    c.fillRect(0, 0, w, h)
    for (const [x, y, r] of [
      [181, 167, 1],
      [208, 482, 0.75],
    ]) {
      c.save()
      c.translate(x, y)
      c.scale(r, r)
      c.strokeStyle = '#4cae9cc2'
      c.lineWidth = 6
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(41, 88, -19, 210)
      c.stroke()
      for (let k of sides) {
        c.fillStyle = '#57beabb9'
        c.beginPath()
        c.moveTo(12, 104)
        c.quadraticCurveTo(71 * k, 63, 109 * k, 57)
        c.quadraticCurveTo(80 * k, 112, 12, 104)
        c.fill()
      }
      const petal = c.createLinearGradient(0, 0, 0, -125)
      petal.addColorStop(0, '#8464c7d9')
      petal.addColorStop(0.66, '#ebe9f8ed')
      petal.addColorStop(1, '#fffffad9')
      c.fillStyle = petal
      for (let i = 0; i < 6; i++) {
        c.save()
        c.rotate((i * pi) / 3 + 0.22)
        c.beginPath()
        c.moveTo(0, 0)
        c.bezierCurveTo(-22, -34, -52, -97, 4, -136)
        c.bezierCurveTo(13, -93, 64, -69, 0, 0)
        c.fill()
        c.restore()
      }
      c.restore()
    }
  })
  const glass = new T.MeshBasicMaterial({
    map: flower,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  })
  mesh(o, new T.PlaneGeometry(1.009, 2.148), glass, -0.656, 1.139, balconyZ + 0.013)
}
function laundry(o) {
  const rail = group(o, 0, 2.837, -4.446)
  rod(rail, chrome, [-2.12, 0, 0], [2.12, 0, 0], 0.019)
  const items = []
  for (let i = 0; i < clothes.length; i++) {
    const hanger = group(rail, -1.746 + i * 0.575, 0, 0)
    hanger.rotation.y = i % 2 ? 0.68 : 0.29
    rod(hanger, chrome, [0, 0.014, 0], [0, -0.084, 0], 0.006)
    for (const d of sides) rod(hanger, chrome, [0, -0.084, 0], [d * 0.221, -0.173, 0], 0.006)
    rod(hanger, chrome, [-0.221, -0.173, 0], [0.221, -0.173, 0], 0.006)
    const length = i % 3 === 1 ? 0.72 : 0.602
    const fabric = new T.PlaneGeometry(0.428, length, 16, 12)
    const v = fabric.attributes.position
    for (let k = 0; k < v.count; k++) {
      const x = v.getX(k),
        y = v.getY(k)
      v.setZ(k, 0.018 * Math.sin(51 * x + y * 2) + 0.014 * Math.sin(23 * x - y))
      v.setY(k, y + 0.015 * Math.sin(21 * x))
    }
    fabric.computeVertexNormals()
    const cloth = new T.MeshLambertMaterial({ color: clothes[i], side: T.DoubleSide })
    mesh(hanger, fabric, cloth, 0, -0.142 - length / 2, 0)
    if (i % 3 !== 1) {
      for (let k of sides)
        box(hanger, cloth, k * 0.23, -0.254, 0, 0.187, 0.193, 0.044, 0.017).rotation.z = k * 0.39
      box(hanger, cloth, 0, -0.149, 0, 0.244, 0.06, 0.052, 0.023)
    }
    items.push(hanger)
  }
  return (time) =>
    items.forEach(
      (h, i) => (h.rotation.x = 0.067 * Math.sin(time * 1.42 + i * 0.8) + 0.038 * Math.sin(time * 2.4 + i)),
    )
}

function balcony(o, s) {
  for (const k of sides) {
    box(o, 0xdcd7ca, k * 1.69, 1.67, balconyZ, 1.018, 3.34, 0.159)
    box(o, white, k * 1.17, 1.381, balconyZ, 0.081, 2.763, 0.124)
    box(o, 0xccc1ac, k * 2.17, 1.73, -4.016, 0.107, 3.46, 1.929)
  }
  box(o, 0xd8d3ca, 0, 3.084, balconyZ, 2.4, 0.606, 0.152)
  for (let y of [0.031, 2.24, 2.762]) box(o, white, 0, y, balconyZ, 2.32, 0.071, 0.118)
  box(o, white, -0.124, 1.143, balconyZ, 0.066, 2.211, 0.091)
  box(o, white, -0.658, 0.866, balconyZ, 1.059, 0.073, 0.095)
  box(o, white, 0, 2.5, balconyZ, 0.038, 0.522, 0.082)
  box(o, chrome, -0.169, 1.148, balconyZ + 0.087, 0.027, 0.212, 0.043)
  floralPane(o)
  box(o, 0xefede4, 0, 3.074, balconyZ + 0.213, 1.339, 0.313, 0.263, 0.04)
  box(o, 0x423f38, 0, 2.983, balconyZ + 0.348, 1.229, 0.066, 0.019)
  box(o, 0xd9d6ce, 0, 2.967, balconyZ + 0.378, 1.233, 0.017, 0.079).rotation.x = 0.18
  rod(o, 0xd8d1bc, [0.63, 3.062, -2.905], [1.49, 2.915, -2.986], 0.034)
  box(o, 0xded3c1, 0, -0.09, -4.003, 4.39, 0.171, 1.908)
  box(o, 0xe3d8bc, 0, 0.407, -4.874, 4.371, 0.819, 0.15)
  box(o, 0xb8b6a7, 0, 0.845, -4.838, 4.346, 0.077, 0.219)
  for (let i = -11; i <= 11; i++) box(o, 0xa4aaac, i * 0.19, 2.096, -4.887, 0.021, 2.546, 0.022)
  for (let h of [1.214, 2.267, 3.235]) box(o, chrome, 0, h, -4.88, 4.342, 0.029, 0.034)
  const outside = group(s)
  // The courtyard is one storey below the balcony.
  const trees = grove(group(s, 0, -4.15, 0))
  for (let i = -3; i <= 3; i++)
    trees.tree(i * 5.46 - 1.4, -12.95 + Math.cos(i * 2) * 0.731, 0.77 + rand() * 0.226)
  trees.finish()
  box(outside, 0x697445, 0, -4.246, -15.65, 107, 0.19, 42)
  box(outside, 0x887d69, 0, -4.139, -13.19, 98, 0.04, 4.2)
  box(outside, 0xcfc6b3, 0, 3.33, -23, 49, 15, 5)
  const windows = new T.MeshBasicMaterial({ color: 0x506772 })
  for (let k = -8; k <= 8; k++)
    for (let j = 0; j < 5; j++) {
      box(
        outside,
        (k * 3 + j * 7) % 5 === 0 ? windows : 0x455661,
        k * 2.79,
        -2.432 + j * 2.97,
        -20.36,
        1.878,
        1.833,
        0.12,
      )
      box(outside, 0x9e9c91, k * 2.79, -2.432 + j * 2.97, -20.27, 0.059, 1.831, 0.038)
      const x = k * 2.79,
        y = -3.553 + j * 2.97
      box(outside, 0xbeb8a8, x, y, -19.99, 2.79, 0.166, 1.27)
      box(outside, 0xb8aa98, x + 1.366, y + 1.47, -19.89, 0.134, 2.97, 1.13)
      box(outside, 0x988876, x, y + 0.39, -19.4, 2.79, 0.71, 0.097)
      box(outside, 0xddd7cb, x, y + 0.762, -19.4, 2.79, 0.063, 0.158)
      for (const side of sides) box(outside, chrome, x + side * 0.53, y + 1.573, -19.4, 0.039, 1.65, 0.039)
      if ((k + j) % 3 === 0)
        box(outside, clothes[(k + 8 + j) % 7], x - 0.19, y + 1.963, -19.67, 0.68, 0.83, 0.11)
    }
  batch(outside)
  const sway = laundry(s)
  const unlit = new T.Color(0x526874)
  return (time, day) => {
    windows.color.set(0xffce86).lerp(unlit, day)
    sway(time)
  }
}

function tiles(s, o) {
  const floor = paint(768, 768, (c, w, h) => {
    c.fillStyle = '#ccc7b9'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#807970'
    for (let i = 0; i < 8; i++) {
      c.fillRect(i * 96, 0, 0.87, h)
      c.fillRect(0, i * 96, w, 0.87)
    }
    const grad = c.createLinearGradient(0, 0, 0, 768)
    grad.addColorStop(0, '#161618bf')
    grad.addColorStop(0.28, '#1212182d')
    grad.addColorStop(0.5, '#19161700')
    grad.addColorStop(0.72, '#1212182d')
    grad.addColorStop(1, '#161618bf')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
  })
  const tile = mesh(
    o,
    new T.PlaneGeometry(6.4, 4.355),
    new T.MeshLambertMaterial({ map: floor }),
    0,
    0,
    0.085,
  )
  tile.rotation.order = 'YXZ'
  tile.rotation.set(-pi / 2, pi / 2, 0)
  tile.castShadow = false
  const mirror = new Reflector(new T.PlaneGeometry(4.344, 6.4), {
    textureWidth: 448,
    textureHeight: 256,
    multisample: 0,
    clipBias: 0.001,
  })
  mirror.rotation.x = -pi / 2
  mirror.position.set(0, 0.002, 0.085)
  mirror.material.transparent = true
  mirror.material.depthWrite = false
  mirror.renderOrder = -1
  mirror.material.fragmentShader = `uniform sampler2D tDiffuse;
 varying vec4 vUv;
 void main(){
    vec2 p=vUv.xy/vUv.w;
    vec3 color=.36*texture2D(tDiffuse,p).rgb;
    for(int i=-1;i<=1;i+=2){
      color+=.16*texture2D(tDiffuse,p+vec2(.002*float(i),0.)).rgb;
      color+=.16*texture2D(tDiffuse,p+vec2(0.,.006*float(i))).rgb;
    }
    gl_FragColor=vec4(color,.194);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`
  s.add(mirror)
}
export function dorm() {
  const s = new T.Scene(),
    o = group(s)
  s.background = new T.Color()
  const hemi = new T.HemisphereLight(0xfff6ed, 0xd4bea8, 1.35)
  const sun = new T.DirectionalLight(0xffe7be, 2.28)
  sun.position.set(1, 4.1, -11)
  sun.target.position.set(0, 0.658, 0)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 35, near: 0.15 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0001
  sun.shadow.normalBias = 0.009
  const bounce = new T.PointLight(0xdcecff, 3.1, 7)
  bounce.position.set(0.18, 2.071, -2.676)
  const lamp = new T.PointLight(0xffdda7, 2.61, 6)
  lamp.position.set(0, 2.988, 0.741)
  const skylight = new T.PointLight(0xfff4d6, 6, 5.6)
  skylight.position.set(0.2, 1.97, -4.99)
  s.add(sun, sun.target, hemi, bounce, lamp, skylight)
  tiles(s, o)
  for (let k of sides) {
    box(o, 0xe7e2d7, 2.226 * k, 1.688, 0.09, 0.121, 3.376, 6.421)
    box(o, 0x776b5d, k * 2.136, 0.066, 0.09, 0.056, 0.132, 6.39)
    box(o, 0xe5e3da, k * 1.401, 1.69, 3.291, 1.694, 3.38, 0.116)
    box(o, 0x514d41, k * 0.567, 1.16, 3.191, 0.067, 2.32, 0.153)
  }
  box(o, 0xd7d4c6, 0, 2.83, 3.286, 1.22, 1.13, 0.128)
  const door = group(o, 0, 0, 3.213)
  door.rotation.y = pi
  box(door, 0x233638, 0, 1.139, 0, 1.113, 2.278, 0.078)
  for (let i of sides)
    for (let y of [0.62, 1.694]) box(door, 0x2e4242, i * 0.233, y, 0.071, 0.386, 0.884, 0.052)
  box(door, chrome, 0.405, 1, 0.121, 0.15, 0.031, 0.045)
  sign(door, 'K1', 0, 1.67, 0.11, 0.254, 0.116, '#2b4247', '#e4dccd')
  box(o, 0xe1ddd4, 0, 3.43, -0.81, 4.489, 0.101, 8.27)
  box(o, 0x9c9789, 0, 3.34, 0.24, 0.241, 0.083, 1.395)
  box(o, new T.MeshBasicMaterial({ color: 0xfff6dd }), 0, 3.284, 0.24, 0.205, 0.041, 1.363)
  const updateBalcony = balcony(o, s)
  const finishes = {
    screen: screenTexture(),
    oak: veneer('#c59156'),
    panel: veneer('#d7a66b'),
    lining: veneer('#986d43', true),
  }
  for (let k = 0; k < 4; k++) studyUnit(o, k < 2 ? -1 : 1, bedEnds[k % 2], k, finishes)
  for (let i = 0; i < 3; i++) {
    box(o, 0xb68b5d, 1.821, 0.168 + i * 0.315, 2.706, 0.482, 0.305, 0.456)
    box(o, 0xd3b888, 1.821, 0.169 + i * 0.315, 2.476, 0.069, 0.309, 0.009)
  }
  // A low stool and thermos by the entry leave the central route open.
  const stool = group(o, -1.675, 0, 2.606)
  box(stool, 0xc79a69, 0, 0.428, 0, 0.375, 0.042, 0.33, 0.012)
  for (const k of sides) {
    for (const j of sides) box(stool, 0xad7d4e, k * 0.149, 0.205, j * 0.124, 0.036, 0.41, 0.036)
    box(stool, 0xa3784e, 0, 0.148, k * 0.125, 0.297, 0.027, 0.032)
  }
  cyl(stool, 0x2f3857, 0, 0.57, 0, 0.046, 0.239)
  cyl(stool, chrome, 0, 0.696, 0, 0.046, 0.017)
  flask(o, -1.315, 2.409)
  cyl(o, 0xaf4359, -1.489, 0.155, -2.586, 0.133, 0.298, 0.186)
  cyl(o, 0x562635, -1.489, 0.305, -2.586, 0.17, 0.011)
  for (const d of sides) {
    box(o, 0x426177, -0.736 + d * 0.073, 0.022, -3.694, 0.13, 0.041, 0.293, 0.019)
    box(o, 0x6885aa, -0.736 + d * 0.073, 0.072, -3.732, 0.131, 0.079, 0.088, 0.03)
  }
  batch(o)
  const clear = new T.Color(0xbde0fa),
    gray = new T.Color(0xb0baba),
    gold = new T.Color(0xffca8a)
  s.userData.updateDorm = (time, { day, dusk, rain }) => {
    s.background
      .set(0x1a294e)
      .lerp(clear, day)
      .lerp(gray, rain * day)
      .lerp(gold, dusk * 0.72)
    hemi.intensity = 0.59 + 0.46 * day
    sun.intensity = 0.11 + day * (4.86 - rain * 3.67)
    bounce.intensity = 0.4 + day * (5.42 - rain * 1.69)
    lamp.intensity = 2.9 + (1 - day) * 4.8
    skylight.intensity = 0.19 + day * (6.8 - rain * 3.67)
    updateBalcony(time, day)
  }
  return s
}
