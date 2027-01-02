import { group, box, batch, sign, pi } from './art.js'

// North is -Z. Endpoints are registered to the actual walls in geo.json.
// The master plan establishes connectivity, not floor counts or door states.
const links = [
  [155, -390.5, -368],
  // H1–H3 join at their east ends. Keep the west shop fronts clear.
  [202, -310.5, -287],
  [202, -270.5, -246],
  [138, -74, -49],
  [214, -82, -57],
  [138, -164, -137],
  [214, -172, -146],
  [314, -186, -157],
  [80, -268, -248],
  [87, -307, -288],
  [94, -345, -327],
  [-111, -308, -280],
  [-111, -352, -322],
]
export const kEntry = [227, -371.2, -pi / 2, 0.054]
export const isK = (id) => /^K[123]$/.test(id)
export const inGallery = (x, z) => x > 244 && x < 250 && z > -383 && z < -311.5
const throat = (x, z) => x >= 241 && x < 247 && Math.abs(z - kEntry[1]) < 2.58
export function galleryPass(x, z) {
  if (throat(x, z)) return true
  if (inGallery(x, z)) return x > 244.7 && x < 249.3 && z > -381.3 && z < -313
  if (x > 240.5 && x <= 244 && Math.abs(Math.abs(z - kEntry[1]) - 2.91) < 0.39) return false
  for (const [a, b, c] of links) {
    if (z < b || z > c || Math.abs(Math.abs(x - a) - 1.65) > 0.33) continue
    const n = Math.ceil((c - b) / 4.8),
      step = (c - b) / n
    if (Math.abs(((z - b) % step) - step / 2) < 0.33) return false
  }
}
export const linkClearance = (x, z) =>
  (x > 223 && x < 253 && z > -384 && z < -311) ||
  links.some(([a, b, c]) => Math.abs(x - a) < 3.7 && z > b - 1 && z < c + 1)
export function linkPaving(c, map) {
  c.fillStyle = map ? '#b56148' : '#ded9c7'
  for (const [x, z, end] of links) c.fillRect(x - 1.9, z, 3.8, end - z)
  c.fillRect(244, -383, 6, 72)
  c.fillStyle = '#f7ead2'
  c.fillRect(226, kEntry[1] - 3, 21, 6)
  if (map) c.fillRect(245.5, -381, 3, 68)
}
// Split both long faces of K2 at the passage jambs. The upper floors stay continuous.
export function splitK2(p) {
  return p.flatMap(([x, z], i) => {
    const next = p[i + 1]
    if (!next || Math.min(x, next[0]) >= 244 || Math.max(x, next[0]) <= 250) return [[x, z]]
    const cuts = x < next[0] ? [244, 250] : [250, 244]
    return [[x, z], ...cuts.map((u) => [u, z + ((u - x) * (next[1] - z)) / (next[0] - x)])]
  })
}
export const overPassage = (a, b) => Math.min(a, b) === 244 && Math.max(a, b) === 250
const plaster = 0xe1daca,
  sill = 0x999589,
  dark = 0x3d4949
function plate(o, text, x, y, z, w, h) {
  return sign(o, text, x, y, z, w, h, '#204456', '#fdf6dd')
}
function lobby(vestibule, o, id, x, z, yaw) {
  const facade = group(o, x, 0, z)
  facade.rotation.y = yaw
  box(facade, plaster, 0, 1.65, -0.12, 5.46, 3.3, 0.23)
  const entry = group(facade, 0, 0, -0.84)
  entry.scale.y = 0.833
  vestibule(entry, 3.74, false, true)
  plate(facade, id + '  学生公寓', 0, 2.91, 0.11, 2.75, 0.48)
}
export function dormLinks(s, vestibule) {
  const o = group(s)
  for (const [x, z, end] of links) {
    const depth = end - z,
      n = Math.ceil(depth / 4.8)
    box(o, plaster, x, 3.54, (end + z) / 2, 4.52, 0.32, depth)
    box(o, sill, x, 3.74, (end + z) / 2, 4.62, 0.1, depth)
    for (const d of [-1, 1]) {
      box(o, plaster, x + 1.65 * d, 3.27, (end + z) / 2, 0.36, 0.29, depth)
      for (let j = 0; j < n; j++) {
        const v = z + (depth * (j + 0.5)) / n
        box(o, plaster, x + 1.65 * d, 1.61, v, 0.32, 3.22, 0.32)
        box(o, sill, x + 1.65 * d, 0.37, v, 0.37, 0.74, 0.37)
      }
    }
  }
  const k = group(o, 247, 0, -347)
  box(k, plaster, 0, 3.41, 0, 6.37, 0.3, 72)
  box(k, 0x726f64, 0, 3.58, 0, 6.5, 0.1, 72)
  for (let x = -2; x <= 2; x++) box(k, sill, x, 0.029, 0, 0.013, 0.006, 69)
  for (let z = -33; z <= 33; z += 6) {
    for (let d of [-1, 1]) box(k, 0xada898, d * 2.25, 3.18, z, 0.064, 0.082, 6)
    box(k, plaster, 0, 3.13, z + 3, 5.6, 0.26, 0.17)
  }
  box(k, 0xb7b2a5, 0, 0.01, 0, 5.66, 0.035, 69)
  for (let i = -34; i <= 34; i++) box(k, sill, 0, 0.029, i, 5.6, 0.006, 0.015)
  // Both sides have window bays. Omit exactly one full bay on the west.
  const doorZ = kEntry[1] + 347
  const jambs = [
    -36,
    -31.6,
    doorZ - 3,
    doorZ + 3,
    -16.85,
    -12.5,
    -6.5,
    -0.5,
    5.5,
    11.5,
    17.5,
    23.5,
    29.5,
    35.5,
  ]
  for (let j = 0; j < jambs.length - 1; j++) {
    const start = jambs[j],
      width = jambs[j + 1] - start,
      z = start + width / 2
    box(k, 0xfff3cd, 0, 3.19, z, 0.35, 0.085, 1.42)
    for (const d of [-1, 1]) {
      const x = d * 2.77
      box(k, plaster, x, 1.65, start, 0.44, 3.3, 0.41)
      if (d < 0 && start === doorZ - 3) continue
      if (z >= -12.5 && z <= 5.5) {
        box(k, plaster, x, 1.64, z, 0.36, 3.28, width)
        box(k, 0x798f87, x, 0.54, z, 0.4, 1.08, width)
      } else {
        box(k, plaster, x, 0.49, z, 0.32, 0.98, width)
        box(k, sill, x, 1, z, 0.49, 0.11, width)
        box(k, plaster, x, 3.04, z, 0.31, 0.48, width)
        const n = Math.ceil(width / 0.48)
        for (let r = 1; r < n; r++) box(k, dark, x, 1.92, start + (r * width) / n, 0.056, 1.82, 0.035)
        box(k, dark, x, 2.42, z, 0.06, 0.055, width)
      }
      box(k, sill, x, 0.105, z, 0.43, 0.21, width)
    }
  }
  lobby(vestibule, k, 'K3', 0, -34.75, 0)
  lobby(vestibule, k, 'K1', 0, 34.52, pi)
  lobby(vestibule, k, 'K2', 2.51, -4, -pi / 2)
  const gate = group(k, -2.75, 0, doorZ)
  gate.rotation.y = -pi / 2
  box(gate, plaster, 0, 3.46, 1.68, 7.43, 0.42, 4.09)
  box(gate, 0x625949, 0, 3.7, 1.7, 7.54, 0.11, 4.14)
  for (let d of [-1, 1]) {
    box(gate, sill, d * 2.91, 1.65, 3.14, 0.48, 3.3, 0.48)
    box(gate, plaster, d * 2.91, 1.93, 3.14, 0.5, 2.48, 0.5)
    box(gate, dark, d * 2.91, 0.24, 3.14, 0.62, 0.48, 0.62)
  }
  // Canopy soffit, jamb cladding and the bulletin board face the approach road.
  for (let i = -10; i <= 10; i++) box(gate, 0x857767, i * 0.33, 3.216, 1.52, 0.098, 0.095, 3.66)
  for (const d of [-1, 1]) {
    for (let j = 1; j < 9; j++) box(gate, 0xb6ac99, d * 2.91, 0.49 + j * 0.292, 3.14, 0.514, 0.022, 0.514)
    box(gate, 0xfdebce, d * 1.58, 3.14, 2.22, 0.44, 0.066, 0.53)
  }
  const board = group(gate, 4.45, 0, 0.49)
  box(board, dark, 0, 1.53, 0, 2.52, 1.31, 0.13)
  box(board, 0xa6b2a5, 0, 1.52, 0.07, 2.41, 1.16, 0.04)
  plate(board, '公 寓 公 告 栏', 0, 1.98, 0.105, 2.39, 0.26)
  for (let i = -2; i <= 2; i++) {
    box(board, i % 2 ? 0xf3ede2 : 0xe6d5a5, i * 0.456, 1.42, 0.108, 0.39, 0.62, 0.012)
    for (let j = 0; j < 8; j++)
      box(board, 0x7d817e, i * 0.456, 1.65 - j * 0.06, 0.117, j % 3 ? 0.29 : 0.21, 0.012, 0.003)
  }
  plate(gate, 'K 区  ·  学生公寓', 0, 3.36, 3.84, 5.67, 0.79)
  plate(gate, '← K3      K2 · K1 →', 0, 2.8, -4.98, 3.89, 0.56)
  plate(gate, '西 出 口', 0, 2.92, 0.12, 2, 0.48).rotation.y = pi
  batch(o)
}
