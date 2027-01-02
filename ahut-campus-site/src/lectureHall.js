import * as T from 'three'
import { group, box, mesh, rod, batch, sign, pi } from './art.js'
import geo from './geo.json'

// The map gives the eaves, not the rooms beneath them. The six lighter
// roof strips in BV1hP411572v (00:31–00:38) guide the estimated divisions.
const p = geo.houses.find(([name]) => name === '东区阶梯教室')[2]
const rad = pi / 180,
  level = 4.65,
  roofY = 18.6
export const passages = [-94, -64, -35, -2, 25, 54]
const start = -114,
  end = 81,
  half = 3.8
export const polar = (a, r) => [485 + r * Math.cos(a * rad), 238 + r * Math.sin(a * rad)]
const angle = ([x, z]) => Math.atan2(z - 238, x - 485) / rad
const outer = [...p.slice(83, -1), ...p.slice(0, 39)]
// Intersect rays with the surveyed outline, keeping the steps in the roof edge.
function radius(a) {
  for (let i = 1; i < outer.length; i++) {
    const u = outer[i - 1],
      v = outer[i]
    if (angle(u) > a || angle(v) < a) continue
    const dx = v[0] - u[0],
      dz = v[1] - u[1]
    return ((u[0] - 485) * dz - (u[1] - 238) * dx) / (Math.cos(a * rad) * dz - Math.sin(a * rad) * dx)
  }
  return 72
}
function arc(a, b, r) {
  const count = Math.ceil((b - a) / 3)
  return Array.from({ length: count + 1 }, (_, i) => polar(a + ((b - a) * i) / count, r))
}
function sector(a, b, inner, outerR) {
  return [...arc(a, b, inner), ...arc(a, b, outerR).reverse()]
}
const rooms = [start, ...passages.map((a) => a + half)].map((a, i) => {
  const b = i < passages.length ? passages[i] - half : end
  const front = [
    polar(a, radius(a)),
    ...outer.filter((pt) => angle(pt) > a && angle(pt) < b),
    polar(b, radius(b)),
  ]
  return { a, b, front, polygon: [...front, ...arc(a, b, 44).reverse()] }
})
export const hallLights = [...rooms.map(({ a, b }) => (a + b) / 2), ...passages].flatMap((a) => {
  const [x, z] = polar(a, 41.9)
  return [
    [x, 4.04, z, 34],
    [x, level + 4.04, z, 28],
  ]
})
export const hallRoutes = [
  arc(-106, 73, 41.37),
  [polar(-94, 74), polar(-94, 31), ...arc(-92, -2, 31), polar(-2, 76)],
  [polar(-35, 75), ...arc(-35, 25, 33), polar(25, 78)],
]
export function underCanopy(x, z) {
  if (!inHallZone(x, z)) return false
  const a = angle([x, z]),
    r = Math.hypot(x - 485, z - 238)
  return a >= start && a <= end && r >= 37 && r < radius(a)
}
// Radial planters sit between, not in, the lines of travel into the court.
const beds = [-79, -49, -19, 11, 39].map((a) => ({ a, outline: sector(a - 5, a + 5, 17, 26) }))
export function courtTrees(plants) {
  for (const { a } of beds) {
    const [x, z] = polar(a, 21.5)
    if (a === -49 || a === 11 || a === 39) plants.tree(x, z, 0.79)
    for (const d of [-1.05, 1.05]) {
      plants.hedge(x - d * Math.sin(a * rad), z + d * Math.cos(a * rad), 7.72, -a * rad, 0.86)
    }
  }
}
const columns = rooms.flatMap(({ a, b }) => [a + 0.5, (a + b) / 2, b - 0.5].map((t) => polar(t, 38.7)))
const linkPoint = (u) => [p[40][0] + (p[39][0] - p[40][0]) * u, p[40][1] + (p[39][1] - p[40][1]) * u]
const linkPiers = [0.1, 0.33, 0.56, 0.79].map(linkPoint)
const tower = linkPoint(0.985)
const stairAngle = -66,
  stairRun = 10.2,
  stairBack = 62,
  steps = 30
export const stairPoint = (r) => polar(stairAngle, r)
export const hallStops = [
  { label: [492, 221, '阶教内廊'], view: [...polar(-2, 30.5), -pi / 2 + 2 * rad, -0.13] },
  { label: [512, 167, '阶教北梯'], view: [...stairPoint(78), pi / 2 - stairAngle * rad, -0.12] },
]
export function inHallZone(x, z) {
  return x > 431 && x < 563 && z > 158 && z < 316 && Math.hypot(x - 485, z - 238) < 80
}
// Level selection depends on the previous foot height: the arcade remains
// open below the upper deck and stepping off the balustrade is impossible.
export function lectureSurface(x, z, previous = 0) {
  if (!inHallZone(x, z)) return null
  const a = angle([x, z]),
    r = Math.hypot(x - 485, z - 238)
  const u = r * Math.sin((a - stairAngle) * rad),
    v = r * Math.cos((a - stairAngle) * rad)
  if (v >= stairBack && v < stairBack + stairRun && Math.abs(u) < 1.52) {
    const n = Math.min(steps, Math.floor((stairBack + stairRun - v) / (stairRun / steps)) + 1)
    return { height: (n * level) / steps, blocked: Math.abs(u) > 1.17 }
  }
  if (previous > level - 0.2) {
    const deck = r > 38.45 && r < 43.62 && a > start + 0.65 && a < end - 0.65
    const landing =
      a > -67.25 && a < -60.95 && r >= 43 && v <= stairBack + 0.12 && (v < 61.5 || Math.abs(u) < 1.19)
    if (deck || landing) return { height: level, blocked: false }
  }
  return null
}
export function hallMap(c, draw, mode) {
  const ground = mode === 'ground',
    map = mode === 'map',
    shade = mode === 'shade'
  if (!ground && !shade)
    for (const bed of beds) draw(c, bed.outline, map ? '#75a758' : mode === 'camera' ? 'white' : 'black')
  if (ground || map) {
    draw(c, sector(start, end, 35.8, 45), '#e1d8c9')
    for (const a of passages) draw(c, sector(a - half, a + half, 36, radius(a) + 4), '#e9e1d4')
    draw(c, sector(18.9, 54, 73.5, 81), '#e9e1d4')
    for (const a of [-35, -2, 25, 54]) draw(c, [polar(a, 62), polar(a, 86)], '#e9e1d4', 5.4)
    draw(c, sector(-68, -60, 59, 80), '#dbd3c1')
    if (ground) {
      for (const r of [12.7, 13.4, 30.8, 36.4, 42.6]) draw(c, arc(start, end, r), '#969490', 0.45)
      for (const a of passages) draw(c, [polar(a, 13.2), polar(a, 36.4)], '#bbaea0', 0.43)
    }
    draw(c, [polar(-94, 56), [480, 153]], '#e9e1d4', 5.6)
    if (ground) return
  }
  if (shade) {
    draw(c, sector(start, end, 37.6, 44.5), '#b4b4b4')
    for (const { polygon } of rooms) draw(c, polygon, '#888888', 2.1)
    return
  }
  const fill = map ? '#c57356' : mode === 'camera' ? 'white' : 'black'
  for (const { polygon } of rooms) draw(c, polygon, fill)
  for (const [x, z] of [...columns, ...linkPiers, tower]) {
    const w = x === tower[0] ? 6.6 : 1.45
    c.fillStyle = fill
    c.fillRect(x - w / 2, z - w / 2, w, w)
  }
  if (map) draw(c, [stairPoint(62), stairPoint(72)], '#9a9181', 3.4)
}
const soffit = 0xeee8d9,
  trim = 0xc7bca9,
  steel = 0x505b60
const windows = new T.MeshStandardMaterial({
  color: 0x688899,
  roughness: 0.23,
  metalness: 0.52,
  emissive: 0xffd899,
})
const skylight = new T.MeshStandardMaterial({
  color: 0xbdd9e6,
  transparent: true,
  opacity: 0.63,
  depthWrite: false,
  roughness: 0.32,
})
const lights = new T.MeshStandardMaterial({ color: 0xd6dfdc, emissive: 0xffdf9d, emissiveIntensity: 0 })
export function lectureLights(on) {
  lights.emissiveIntensity = on * 1.8
  windows.emissiveIntensity = on * 0.58
}
function slab(o, polygon, y, height, mat, holes = []) {
  const shape = new T.Shape(polygon.map(([x, z]) => new T.Vector2(x, -z)))
  shape.holes = holes.map((h) => new T.Path(h.map(([x, z]) => new T.Vector2(x, -z))))
  const m = mesh(o, new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }), mat, 0, y, 0)
  m.rotation.x = -pi / 2
  return m
}
function radial(o, a, r) {
  const [x, z] = polar(a, r)
  const f = group(o, x, 0, z)
  f.rotation.y = pi / 2 - a * rad
  return f
}
function span(o, a, b, y, h, d, mat) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const m = box(o, mat, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.hypot(dx, dz) + 0.035, h, d)
  m.rotation.y = -Math.atan2(dz, dx)
}
function railing(o, a, b, y) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1])
  span(o, a, b, y + 0.26, 0.52, 0.16, soffit)
  for (const h of [0.67, 0.86, 1.08]) span(o, a, b, y + h, 0.055, 0.065, steel)
  const n = Math.ceil(length / 1.28)
  for (let i = 0; i < n; i++)
    box(o, steel, a[0] + ((b[0] - a[0]) * i) / n, y + 0.77, a[1] + ((b[1] - a[1]) * i) / n, 0.06, 0.62, 0.06)
}
function balcony(o, y) {
  slab(o, sector(start, end, 37.7, 44.35), y - 0.37, 0.37, trim)
  const edge = arc(start, end, 37.86)
  for (let i = 1; i < edge.length; i++) railing(o, edge[i - 1], edge[i], y)
  for (const a of [start, end]) railing(o, polar(a, 37.9), polar(a, 44), y)
  for (const a of passages) {
    if (a === -64 && y === level) continue
    railing(o, polar(a - half, 44), polar(a + half, 44), y)
  }
}
function stair(o) {
  const f = radial(o, stairAngle, stairBack)
  const tread = stairRun / steps,
    rise = level / steps
  for (let i = 0; i < steps; i++) {
    const y = level - i * rise,
      z = (i + 0.5) * tread
    box(f, trim, 0, y / 2, z, 3, y, tread)
    box(f, soffit, 0, y - 0.025, z, 3.05, 0.05, tread + 0.008)
    box(f, steel, 0, y + 0.003, z + 0.13, 2.8, 0.008, 0.028)
  }
  for (const d of [-1, 1]) {
    const x = 1.43 * d
    for (let i = 0; i < steps; i += 3)
      box(f, steel, x, level - i * rise + 0.45, i * tread, 0.065, 1.07, 0.065)
    for (const h of [0.49, 1.03]) rod(f, steel, [x, level + h, 0], [x, rise + h, stairRun - tread], 0.046)
  }
  slab(o, sector(-67.8, -60.2, 43.3, 62.12), level - 0.38, 0.38, trim)
  railing(o, polar(-64.7, 62), polar(-60.2, 62), level)
  box(f, steel, 2.91, 1.21, stairRun - 0.05, 0.085, 2.42, 0.085)
  sign(f, '阶教二楼  ↖', 2.91, 2.16, stairRun, 1.94, 0.51, '#275766')
}
function classroom(o, a, b, glass) {
  const mid = (a + b) * 0.5
  for (const y of [0, level, level * 2]) {
    const door = radial(o, mid, 43.83)
    door.rotation.y += pi
    box(door, steel, 0, y + 1.47, 0, 3.36, 2.94, 0.21)
    for (const d of [-1, 1]) {
      box(door, 0x584239, d * 0.78, y + 1.29, 0.12, 1.52, 2.52, 0.065)
      box(door, glass, d * 0.78, y + 1.78, 0.16, 1.21, 1.08, 0.04)
      box(door, 0xc9c6b8, d * 0.16, y + 1.09, 0.205, 0.045, 0.47, 0.05)
    }
    box(door, glass, 0, y + 2.73, 0.12, 3.04, 0.3, 0.035)
    box(door, steel, 0, y + 4.18, 1.93, 1.66, 0.09, 0.39)
    box(door, lights, 0, y + 4.11, 1.93, 1.54, 0.09, 0.3)
    if (y === 0) sign(door, '阶梯教室', 2.16, 1.7, 0.208, 0.81, 0.33, '#26525e')
    for (const d of [-1, 1]) {
      box(door, 0xbdb9aa, d * 0.48, y + 1.75, 0.198, 0.035, 1.08, 0.04)
      box(door, 0x8f8374, d * 1.64, y + 1.45, 0.123, 0.065, 2.88, 0.05)
    }
    box(door, 0x295362, 2.16, y + 1.7, 0.16, 0.72, 0.39, 0.08)
    for (const d of [-1, 1]) {
      const bay = radial(o, mid + d * (b - a) * 0.282, 43.84)
      const w = (b - a) * rad * 44 * 0.29
      box(bay, 0x595c59, 0, y + 1.96, 0, w, 2.01, 0.18)
      for (let k = -1; k <= 1; k++)
        box(
          bay,
          d > 0 || y === level ? windows : glass,
          (k * w) / 3,
          y + 1.96,
          -0.105,
          w / 3 - 0.065,
          1.86,
          0.04,
        )
      box(bay, 0x878f8b, 0, y + 2.5, -0.154, w, 0.07, 0.045)
      for (const m of [-1, 1]) box(bay, 0x878f8b, (m * w) / 6, y + 1.96, -0.15, 0.07, 1.98, 0.04)
      box(bay, trim, 0, y + 0.91, -0.15, w + 0.26, 0.1, 0.4)
    }
  }
}
export function lectureHall(scene, glass) {
  const o = group(scene)
  for (const { a, outline } of beds) {
    slab(o, outline, 0, 0.36, 0xaba496)
    slab(o, sector(a - 4.35, a + 4.35, 17.24, 25.76), 0.36, 0.07, 0x537037)
  }
  for (const { a, b, polygon, front } of rooms) {
    // Individual wings leave the radial passages clear right up to the canopy.
    slab(o, polygon, 0, 14.2, 0xe1d5bf)
    for (let i = 1; i < front.length; i++) {
      const u = front[i - 1],
        v = front[i]
      for (const y of [level, 2 * level]) {
        span(o, u, v, y + 2.23, 2.24, 0.18, steel)
        span(o, u, v, y + 2.23, 1.96, 0.22, i % 3 === 0 ? windows : glass)
        span(o, u, v, y + 0.06, 0.34, 0.52, soffit)
      }
      box(o, trim, u[0], 9.38, u[1], 0.28, 9.4, 0.28)
    }
    for (const angle of [a, b]) {
      const last = radius(angle)
      for (const y of [level, level * 2, 14.1])
        span(o, polar(angle, 44), polar(angle, last), y, 0.25, 0.39, trim)
      span(o, polar(angle, 44), polar(angle, last), 0.29, 0.58, 0.27, 0x91877a)
      for (let r = 46; r < last - 1.3; r += 4.2) {
        const g = radial(o, angle, r)
        for (const y of [0, level, level * 2]) {
          box(g, steel, 0, y + 2.28, 0, 0.16, 1.73, 2.84)
          box(g, Math.round(r + y) % 3 === 1 ? windows : glass, 0, y + 2.28, 0, 0.19, 1.58, 2.7)
          box(g, 0x787a74, 0, y + 2.57, 0, 0.23, 0.045, 2.71)
          box(g, trim, 0, y + 1.39, 0, 0.41, 0.095, 3)
          box(g, steel, 0, y + 2.28, 0, 0.22, 1.58, 0.055)
        }
      }
    }
    classroom(o, a, b, glass)
  }
  for (const a of passages) {
    const overhead = radial(o, a, 41.9)
    for (const y of [0, level]) {
      box(overhead, steel, 0, y + 4.18, 0, 1.66, 0.09, 0.39)
      box(overhead, lights, 0, y + 4.11, 0, 1.54, 0.09, 0.3)
    }
    if (a === -2 || a === -64) {
      box(overhead, steel, 0, 3.67, -3.96, 3.95, 0.72, 0.16)
      sign(
        overhead,
        a === -2 ? '↑  阶教商铺' : '↑  北侧外梯',
        0,
        3.67,
        -4.05,
        3.89,
        0.65,
        '#275766',
      ).rotation.y = pi
      sign(overhead, '↑  环形广场', 0, 3.67, -3.87, 3.89, 0.65, '#275766')
    }
    const r = radius(a)
    for (const d of [-1, 1]) {
      const vec = a + d * (half + 0.35)
      span(o, polar(vec, 38), polar(vec, radius(vec)), roofY - 0.47, 0.88, 0.44, soffit)
      for (const b of [46, radius(vec) - 1]) {
        const [x, z] = polar(vec, b)
        box(o, soffit, x, 16.28, z, 0.54, 4.68, 0.54)
      }
    }
    const f = radial(o, a, 0)
    for (const d of [-1, 1]) box(f, 0x9b948a, d * 1.67, 0.02, (r + 38) / 2, 0.15, 0.026, r - 38)
  }
  for (const [x, z] of columns) {
    box(o, soffit, x, roofY / 2, z, 0.61, roofY, 0.61)
    box(o, trim, x, 0.33, z, 0.82, 0.66, 0.82)
  }
  for (const y of [level, level * 2]) balcony(o, y)
  stair(o)
  // The blue curved roof is continuous above the open classroom blocks.
  const strips = passages.map((a) =>
    sector(a - 2.85, a + 2.85, 39, Math.min(radius(a - half), radius(a + half)) - 2),
  )
  slab(o, [...outer, ...arc(start, end, 36.86).reverse()], roofY - 0.33, 0.33, soffit, strips)
  slab(o, [...outer, ...arc(start, end, 36.86).reverse()], roofY, 0.22, 0x3a9bd3, strips)
  for (const a of passages) {
    const r = Math.min(radius(a - half), radius(a + half)) - 2
    for (const d of [-1, 1])
      span(o, polar(a + d * 2.85, 39), polar(a + d * 2.85, r), roofY - 0.04, 0.62, 0.14, 0x94b2c2)
    slab(o, sector(a - 2.85, a + 2.85, 39, r), roofY + 0.18, 0.075, skylight)
    for (let t = 40; t < r; t += 2.2)
      span(o, polar(a - 2.83, t), polar(a + 2.83, t), roofY - 0.04, 0.64, 0.09, 0x929eac)
  }
  const fascia = arc(start, end, 36.9)
  for (const segments of [outer, fascia])
    for (let i = 1; i < segments.length; i++)
      span(o, segments[i - 1], segments[i], roofY, 0.67, 0.24, 0x4185ac)
  for (const [x, z] of linkPiers) box(o, soffit, x, 4.2, z, 0.84, 8.4, 0.84)
  batch(o)
}
