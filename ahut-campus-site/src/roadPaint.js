import * as T from 'three'
import { box } from './art.js'
import { nearGate } from './gate.js'

// Build a single paint layer in metres. Clip all stripes at junctions rather
// than restarting the dash pattern every time a road curves.
export function roadPaint(scene, roads, width, curbs) {
  const links = [],
    nodes = new Map()
  const node = ([x, z]) => {
    const key = x + ',' + z
    if (!nodes.has(key)) nodes.set(key, { x, z, links: [] })
    return nodes.get(key)
  }
  for (const [name, type, path, area] of roads) {
    if (area || name === '湖桥' || !['primary', 'residential', 'living_street'].includes(type)) continue
    let distance = 0
    for (let i = 1; i < path.length; i++) {
      const a = node(path[i - 1]),
        b = node(path[i])
      const length = Math.hypot(b.x - a.x, b.z - a.z)
      if (length < 0.05) continue
      const u = (b.x - a.x) / length,
        v = (b.z - a.z) / length
      const e = { a, b, u, v, length, distance, type, name, half: width(type) / 2, cuts: [] }
      a.links.push(e)
      b.links.push(e)
      links.push(e)
      distance += length
    }
  }
  // A few crossing roads in the map do not share a vertex.
  for (const e of links) {
    for (const f of links) {
      if (e === f) continue
      const cross = e.u * f.v - e.v * f.u
      if (Math.abs(cross) < 0.38) continue
      const dx = f.a.x - e.a.x,
        dz = f.a.z - e.a.z
      const t = (dx * f.v - dz * f.u) / cross,
        s = (dx * e.v - dz * e.u) / cross
      if (t < -0.1 || t > e.length + 0.1 || s < -0.1 || s > f.length + 0.1) continue
      const endpoint = t < 0.1 ? e.a : t > e.length - 0.1 ? e.b : null
      if (endpoint && endpoint.links.length === 2 && endpoint.links.includes(f)) continue
      e.cuts.push([t, (f.half + 0.5) / Math.abs(cross)])
    }
  }
  const positions = [],
    colors = []
  const white = new T.Color(0xe7e5d9),
    yellow = new T.Color(0xf4be48)
  function tri(a, b, c, color) {
    for (const [x, z] of [a, b, c]) {
      positions.push(x, 0.019, z)
      colors.push(color.r, color.g, color.b)
    }
  }
  for (const e of links) {
    const { a, b, u, v, half, length, distance, type, name } = e
    const edge = half - 0.45
    const narrow = type === 'living_street'
    const major = !!name || type === 'primary'
    const intervals = []
    for (const [mid, r] of e.cuts.sort((a, b) => a[0] - b[0])) {
      const prev = intervals.at(-1)
      if (prev && prev[1] >= mid - r) prev[1] = Math.max(prev[1], mid + r)
      else intervals.push([mid - r, mid + r])
    }
    // Join the offset edges at the angle bisector of bends.
    function join(n, dir) {
      if (n.links.length !== 2) return 0
      const f = n.links.find((f) => f !== e)
      if (!f) return 0
      const sign = (n === f.a ? 1 : -1) * dir
      const dot = (u * f.u + v * f.v) * sign
      return dot > 0.3 ? ((v * f.u - u * f.v) * sign) / (1 + dot) : 0
    }
    const start = join(a, -1),
      end = join(b, 1)
    function point(t, w) {
      const shift = t === 0 ? start * w : t === length ? end * w : 0
      return [a.x + u * (t + shift) - v * w, a.z + v * (t + shift) + u * w]
    }
    function rect(x, y, w1, w2, color = white) {
      if (y - x < 0.025) return
      const p = point(x, w1),
        q = point(x, w2),
        r = point(y, w2),
        s = point(y, w1)
      tri(p, q, r, color)
      tri(p, r, s, color)
    }
    function approach(t, dir, arrow) {
      // dir points from the intersection into the road.
      for (let k = -5; k <= 5; k++) {
        const offset = (k * edge) / 5.5
        rect(Math.min(t, t + dir * 2.9), Math.max(t, t + dir * 2.9), offset - 0.2, offset + 0.2)
      }
      const stripe = t + dir * 3.95
      rect(stripe - 0.17, stripe + 0.17, -dir > 0 ? 0.18 : -edge, -dir > 0 ? edge : -0.18)
      if (!arrow) return
      const x = t + dir * 8,
        w = -dir * half * 0.5
      rect(x - 1.35, x + 1.35, w - 0.105, w + 0.105)
      tri(point(x - dir * 2.45, w), point(x - dir * 0.87, w - 0.57), point(x - dir * 0.87, w + 0.57), white)
    }
    function section(lo, hi, left, right) {
      if (hi - lo < 0.35) return
      const l = hi - lo
      const atStart = major && left && l > (right ? 15 : 8)
      const atEnd = major && right && l > (left ? 15 : 8)
      const x = lo + (atStart ? 5 : 0),
        y = hi - (atEnd ? 5 : 0)
      if (atStart) approach(lo + 0.6, 1, l > (atEnd ? 25 : 13))
      if (atEnd) approach(hi - 0.6, -1, l > (atStart ? 25 : 13))
      for (const d of [-1, 1]) {
        rect(lo, hi, d * edge - 0.075, d * edge + 0.075)
        if (name && type === 'residential' && l > 18) {
          const [x, z] = point((lo + hi) / 2, d * (half - 0.02))
          box(curbs, 0x908d80, x, 0.041, z, l - 1, 0.083, 0.17).rotation.y = -Math.atan2(v, u)
        }
      }
      if (narrow) return
      const color = type === 'primary' ? white : yellow
      const before = atStart ? Math.min(7, (y - x) * 0.4) : 0,
        after = atEnd ? Math.min(7, (y - x) * 0.4) : 0
      rect(x, x + before, -0.085, 0.085, color)
      rect(y - after, y, -0.085, 0.085, color)
      for (let t = Math.floor((distance + x + before) / 6) * 6 - distance; t < y - after; t += 6)
        rect(Math.max(t, x + before), Math.min(t + 3, y - after), -0.085, 0.085, color)
    }
    if (nearGate(a.x, a.z) || nearGate(b.x, b.z)) continue
    let cursor = 0
    for (const [lo, hi] of intervals) {
      section(cursor, lo, cursor > 0, true)
      cursor = Math.max(cursor, hi)
    }
    section(cursor, length, cursor > 0, false)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const layer = new T.Mesh(geometry, material)
  layer.receiveShadow = true
  scene.add(layer)
}
