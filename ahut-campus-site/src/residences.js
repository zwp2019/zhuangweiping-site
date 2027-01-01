import { isK, kEntry } from './dormLinks.js'
import { outdoorSteps } from './stairs.js'
import geo from './geo.json'
import * as T from 'three'
import { group, box, mesh, paint, pi } from './art.js'

// Preserve the source designations. Never infer a missing number from adjacent blocks.
export const dorms = []
for (const [name, , p] of geo.houses) {
  if (!/学生公寓|学生宿舍/.test(name) || /废弃/.test(name)) continue
  const id = name.match(/[A-Z]\d?/)?.[0] || name.match(/\d+号/)?.[0]
  if (!id) continue
  const sense = Math.sign(p.slice(1).reduce((a, [x, z], i) => a + p[i][0] * z - p[i][1] * x, 0))
  const walls = []
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [u, v] = p[i],
      dx = u - x,
      dz = v - z
    const length = Math.hypot(dx, dz)
    if (length < 6) continue
    const yaw = -Math.atan2(dz, dx) + (sense > 0 ? pi : 0)
    walls.push({ x: (x + u) * 0.5, z: (z + v) * 0.5, length, yaw })
  }
  // The map has footprints, not door nodes. Prefer the road-facing end
  // on paired blocks. Keep the balcony/stair tower on the long elevation.
  const frontage = walls.filter((w) => Math.cos(w.yaw) > 0.85).sort((a, b) => b.length - a.length)[0]
  if (!frontage) continue
  const direction = /^(G|J|H|L|A|B|C|D)/.test(id) ? 1 : /^(M|N|K[23]|E|F)/.test(id) ? -1 : 0
  const facade =
    (direction &&
      walls
        .filter((w) => w.length > 10 && direction * Math.sin(w.yaw) > 0.9)
        .sort((a, b) => direction * (b.x - a.x))[0]) ||
    frontage
  const { x, z, yaw } = facade
  const bounds = p.map((a) => a[1])
  const center = [frontage.x, (Math.min(...bounds) + Math.max(...bounds)) * 0.5, id]
  const project = (along, out) => [
    x + along * Math.cos(yaw) + out * Math.sin(yaw),
    z - along * Math.sin(yaw) + out * Math.cos(yaw),
  ]
  const approach = isK(id) ? kEntry : [...project(-1.3, 7), yaw - 0.18, -0.12]
  const ends = [-1, 1]
    .map((d) => walls.filter((w) => d * Math.sin(w.yaw) > 0.85).sort((a, b) => d * (b.x - a.x))[0])
    .filter(Boolean)
  dorms.push({ id, name, facade, frontage, project, center, ends, approach, walls })
}
function plaque(o, id, w, h, x, y, z) {
  const map = paint(384, 256, (c, W, H) => {
    c.fillStyle = '#233e53'
    c.fillRect(0, 0, W, H)
    c.strokeStyle = '#d1cab6'
    c.lineWidth = 4
    c.strokeRect(9, 9, W - 18, H - 18)
    c.fillStyle = '#fff9e8'
    c.textAlign = 'center'
    c.font = 'bold 155px Arial,sans-serif'
    c.fillText(id, 192, 159, 350)
    c.font = 'bold 37px sans-serif'
    c.fillText('学 生 公 寓', 192, 220)
  })
  box(o, 0x494b4c, x, y, z - 0.06, w + 0.07, h + 0.07, 0.1)
  mesh(
    o,
    new T.PlaneGeometry(w, h),
    new T.MeshLambertMaterial({ map, emissiveMap: map, emissive: 0x393939 }),
    x,
    y,
    z,
  ).userData.dormPlate = true
}
export function dormDetail(o, name, height) {
  const d = dorms.find((n) => n.name === name)
  if (!d) return
  const { id, ends, frontage: f } = d
  for (const w of ends) {
    const q = group(o, w.x, 0, w.z)
    q.rotation.y = w.yaw
    box(q, 0x9e9584, 0, height / 2, 0.26, 4.45, height, 0.36)
    for (let a of [-1, 1]) box(q, 0xd1c9b8, 2.19 * a, height / 2, 0.47, 0.16, height, 0.14)
    plaque(q, id, 3.37, 2.25, 0, height * 0.69, 0.56)
  }
  const t = group(o, f.x, 0, f.z)
  t.rotation.y = f.yaw
  const trim = /^[GJ]/.test(id) ? 0x986851 : /^[HKL]/.test(id) ? 0x857e74 : 0x64666a
  // Projecting stair towers provide a break between the repeating balcony bays.
  if (f.length > 32) {
    const tower = group(t, isK(id) ? f.length * 0.23 : -f.length * 0.28, 0, 0)
    box(tower, trim, 0, height * 0.5, 0.69, 3.78, height + 0.6, 1.46)
    box(tower, 0x504e49, 0, height + 0.48, 0.74, 4.13, 0.28, 1.89)
    const n = /^[MN]/.test(id) ? 5 : 6
    for (let i = 0; i < n; i++) {
      const y = (height / n) * (i + 0.55)
      box(tower, 0x2e4046, 0, y, 1.45, 2.58, 2.09, 0.08)
      for (let k = -2; k <= 2; k++) box(tower, 0x989e9b, k * 0.628, y, 1.526, 0.052, 2.09, 0.066)
      box(tower, 0x969589, 0, y + 0.38, 1.526, 2.59, 0.057, 0.068)
      box(tower, 0xbdb7a8, 0, y - 1.15, 1.52, 2.86, 0.13, 0.35)
    }
  }
  const side = f.length * 0.5 - 2.44
  box(t, trim, -side, height * 0.5, 0.51, 3.45, height, 1.06)
  plaque(t, id, 2.7, 1.8, -side, 6.31, 1.124)
  if (isK(id)) return
  const door = group(o, d.facade.x, 0, d.facade.z)
  door.rotation.y = d.facade.yaw
  const lift = outdoorSteps(door, { width: 5.32, count: 3, front: 3.85, rails: false })
  const entry = group(door, 0, lift, 0)
  box(entry, 0x595652, 0, 1.51, 0.64, 5, 3, 1.44)
  for (let k = -2; k <= 2; k++) {
    box(entry, 0x293840, k * 0.92, 1.4, 1.38, 0.87, 2.66, 0.07)
    box(entry, 0x556363, k * 0.92, 2.34, 1.43, 0.91, 0.07, 0.05)
  }
  for (let a of [-1, 1]) {
    box(entry, 0xb3ac9e, a * 2.48, 1.59, 2.39, 0.35, 3.18, 0.38)
    box(entry, 0xd5d4c9, a * 0.13, 1.26, 1.46, 0.05, 0.64, 0.05)
  }
  box(entry, 0x797974, 0, 3.25, 1.52, 5.91, 0.25, 3.35)
  box(entry, 0x4a4844, 0, 3.41, 3.13, 5.93, 0.55, 0.24)
  plaque(entry, id, 1.21, 0.807, 0, 3.46, 3.34)
}

// Compare the player with the actual walls, especially at the far ends of long blocks.
export function residenceAt(x, z) {
  let min = 13,
    id
  for (const d of dorms) {
    if (Math.abs(d.center[1] - z) > 49) continue
    for (const w of d.walls) {
      const dx = x - w.x,
        dz = z - w.z,
        c = Math.cos(w.yaw),
        s = Math.sin(w.yaw)
      const distance = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - w.length / 2), dx * s + dz * c)
      if (distance < min) {
        min = distance
        id = d.id
      }
    }
  }
  return id
}
