// The old aerial (BV18t411t7LV, 01:04–01:10) shows two long courts,
// nine short pads and an L-shaped basketball block. Preserve the individual
// mapped centres. The southern row of short pads is an estimated shared use.
import * as T from 'three'
import { group, mesh, paint, batch, box, cyl, rod, sign, pi } from './art.js'
import geo from './geo.json'

export const sportsStops = [
  { label: [-262, 63, '网球场'], view: [-262, 69, 0.98, 0.09] },
  { label: [-261, 107, '排球场'], view: [-268, 126, -1.01, 0.056] },
  { label: [-261, 147, '羽毛球场'], view: [-254, 151, 0.86, 0.097] },
  { label: [-255, 209, '大操场篮球场'], view: [-262, 190, -0.89, 0.115] },
]
const specs = {
  tennis: { w: 10.97, h: 23.77, span: 12.8, top: 1.07, sag: 0.156, depth: 1.03, grid: 0.044 },
  volleyball: { w: 9, h: 18, span: 10.5, top: 2.45, sag: 0.02, depth: 1, grid: 0.1 },
  badminton: { w: 6.1, h: 13.4, span: 6.14, top: 1.55, sag: 0.026, depth: 0.76, grid: 0.022 },
}
const pads = []
for (const [, type, p] of geo.areas) {
  if (type !== 'tennis' || p[0][0] > 0) continue
  const mean = (i) => p.slice(0, 4).reduce((s, v) => s + v[i] / 4, 0)
  const x = mean(0),
    z = mean(1)
  const kind = Math.abs(p[0][1] - p[1][1]) > 21 ? 'tennis' : z > 134 ? 'badminton' : 'volleyball'
  pads.push({ x, z, kind, ...specs[kind] })
}

// Use the same linework on the overview and the textured playing surfaces.
function lines(c, kind, simple) {
  const { w, h } = specs[kind]
  c.fillStyle = kind === 'tennis' ? '#af5844' : '#c76850'
  c.fillRect(-w / 2, -h / 2, w, h)
  c.strokeStyle = '#fff6dc'
  c.lineWidth = simple ? 0.62 : 0.061
  c.strokeRect(-w / 2, -h / 2, w, h)
  function line(x, z, u, v) {
    c.beginPath()
    c.moveTo(x, z)
    c.lineTo(u, v)
    c.stroke()
  }
  line(-w / 2, 0, w / 2, 0)
  for (let i = 0; i < 2; i++) {
    c.rotate(pi)
    if (kind === 'volleyball') {
      line(-4.5, 3, 4.5, 3)
      if (!simple)
        for (const d of [-1, 1])
          for (let j = 0; j < 5; j++) line(d * (4.7 + j * 0.35), 3, d * (4.85 + j * 0.35), 3)
    } else if (kind === 'tennis') {
      line(4.115, -h / 2, 4.115, h / 2)
      line(-4.115, 6.4, 4.115, 6.4)
      line(0, 0, 0, 6.4)
      line(0, h / 2, 0, h / 2 - 0.14)
    } else {
      line(2.59, -6.7, 2.59, 6.7)
      line(-3.05, 1.98, 3.05, 1.98)
      line(-3.05, 5.94, 3.05, 5.94)
      line(0, 1.98, 0, 6.7)
    }
  }
}
export function drawPads(c, simple) {
  for (const { x, z, kind } of pads) {
    c.save()
    c.translate(x, z)
    if (simple && kind === 'badminton') {
      c.fillStyle = '#b96351'
      c.fillRect(-4.5, -9, 9, 18)
      c.strokeStyle = '#f5c788'
      c.lineWidth = simple ? 0.4 : 0.06
      c.strokeRect(-4.5, -9, 9, 18)
    }
    if (simple) lines(c, kind, true)
    c.restore()
  }
}

// Leave openings onto the track path, and between neighbouring enclosures.
const fences = [
  [-285, 43, -238, 43],
  [-285, 43, -285, 68],
  [-285, 72, -285, 102],
  [-285, 106, -285, 148],
  [-285, 152, -285, 158],
  [-238, 43, -238, 68],
  [-238, 72, -238, 102],
  [-238, 106, -238, 148],
  [-238, 152, -238, 158],
  [-285, 83, -264, 83],
  [-260, 83, -238, 83],
  [-285, 158, -264, 158],
  [-260, 158, -238, 158],
  [-285, 166, -264, 166],
  [-260, 166, -225, 166],
  [-225, 166, -225, 198],
  [-225, 202, -225, 240],
  [-225, 240, -239, 240],
  [-239, 240, -239, 263],
  [-285, 263, -239, 263],
  [-285, 166, -285, 198],
  [-285, 202, -285, 229],
  [-285, 233, -285, 263],
]
const benches = [
  [-283.8, 55],
  [-283.8, 115],
  [-283.8, 177],
  [-283.8, 215],
  [-226.2, 184],
  [-226.2, 219],
]
export const masts = [
  [-287, 46],
  [-236, 46],
  [-287, 87],
  [-236, 87],
  [-287, 140],
  [-236, 140],
  [-287, 169],
  [-223, 169],
  [-287, 216],
  [-223, 216],
  [-287, 257],
  [-237, 257],
]

export function sportsObstacles(block, courts) {
  for (const [x, z, u, v] of fences) block(x, z, 0, [[-0.55, -0.55, u - x + 1.1, v - z + 1.1]])
  for (const { x, z, span } of pads) block(x, z, 0, [[-span / 2 - 0.22, -0.61, span + 0.44, 1.22]])
  for (const [x, z] of benches) block(x, z, 0, [[-0.6, -2.65, 1.2, 5.3]])
  for (const [x, z] of masts) block(x, z, 0, [[-0.55, -0.55, 1.1, 1.1]])
  for (const [x, z] of courts) {
    const end = z > 0 ? 13.65 : 14.65
    for (const d of [-1, 1]) block(x, z + d * end, 0, [[-0.57, -0.62, 1.14, 1.24]])
  }
}

// One mesh per net family. World-space UVs keep the mesh size independent
// of the span. Fade fine threads naturally through mipmaps at a distance.
function weave(o, panels, diamond) {
  const map = paint(64, 64, (c) => {
    c.strokeStyle = '#fff'
    c.lineWidth = diamond ? 3.4 : 4.5
    c.beginPath()
    if (diamond) {
      c.moveTo(32, 0)
      c.lineTo(64, 32)
      c.lineTo(32, 64)
      c.lineTo(0, 32)
      c.closePath()
    } else {
      c.moveTo(0, 32)
      c.lineTo(64, 32)
      c.moveTo(32, 0)
      c.lineTo(32, 64)
    }
    c.stroke()
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const pos = [],
    uv = [],
    indices = []
  for (const [x, z, u, v, top, height, sag, grid] of panels) {
    const n = sag ? 12 : 1,
      length = Math.hypot(u - x, v - z)
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        y = top - 4 * sag * t * (1 - t),
        a = x + (u - x) * t,
        b = z + (v - z) * t
      const k = pos.length / 3
      pos.push(a, Math.max(0.04, y - height), b, a, y, b)
      uv.push((t * length) / grid, 0, (t * length) / grid, height / grid)
      if (i) indices.push(k - 2, k, k - 1, k - 1, k, k + 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const mat = new T.MeshBasicMaterial({
    map,
    color: diamond ? 0x174436 : 0x18232b,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  mat.forceSinglePass = true
  mesh(o, geo, mat, 0, 0, 0)
}

export function sportsPark(scene, plants) {
  const fixtures = group(scene),
    close = group(scene),
    panels = []
  close.userData.streetDetail = true
  const metal = 0x265846
  for (const [kind, { w, h }] of Object.entries(specs)) {
    const padW = kind === 'badminton' ? 9 : w
    const padH = kind === 'badminton' ? 18 : h
    const map = paint(512, 1024, (c) => {
      c.translate(256, 512)
      c.scale(510 / padW, 1022 / padH)
      if (kind === 'badminton') {
        c.fillStyle = '#ac5442'
        c.fillRect(-4.6, -9.1, 9.2, 18.2)
        c.strokeStyle = '#f5c788'
        c.lineWidth = 0.058
        c.strokeRect(-4.5, -9, 9, 18)
      }
      lines(c, kind, false)
      // Grain in the acrylic surface. Independent of campus vegetation seed.
      let seed = 33
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      c.resetTransform()
      for (let i = 0; i < 48000; i++) {
        c.fillStyle = i % 2 ? '#491e181b' : '#ffeece20'
        c.fillRect(rnd() * 512, rnd() * 1024, 1.4, 1.4)
      }
    })
    const mat = new T.MeshLambertMaterial({ map })
    const surface = new T.PlaneGeometry((padW * 512) / 510, (padH * 1024) / 1022)
    for (const pad of pads.filter((p) => p.kind === kind)) {
      const { x, z, span, top, sag, depth, grid } = pad
      mesh(fixtures, surface, mat, x, 0.025, z).rotation.x = -pi / 2
      const o = group(fixtures, x, 0, z)
      panels.push([x - span / 2, z, x + span / 2, z, top, depth, sag, grid])
      for (const d of [-1, 1]) {
        const a = (d * span) / 2
        cyl(o, metal, a, top / 2, 0, 0.052, top + 0.06, 0.052, 10)
        cyl(o, 0x343e41, a, 0.086, 0, 0.145, 0.17)
        if (kind === 'volleyball') {
          cyl(o, 0x216496, a, 0.77, 0, 0.126, 1.5)
          for (let j = 0; j < 11; j++)
            cyl(o, j % 2 ? 0xfaf0dd : 0xc04033, 4.5 * d, top - 0.26 + j * 0.1, 0, 0.015, 0.1)
        }
        if (kind === 'badminton') box(o, 0x346393, a + d * 0.17, 0.1, 0, 0.4, 0.16, 0.37)
      }
      const edge = (t) => [span * (t - 0.5), top - 4 * sag * t * (1 - t), 0]
      for (let j = 0; j < 12; j++) rod(o, 0xfff6df, edge(j / 12), edge((j + 1) / 12), 0.029)
      if (kind === 'tennis') box(o, 0xf4efdf, 0, 0.47, 0, 0.055, 0.92, 0.037)
      if (kind === 'volleyball') box(o, 0xe9e7dc, 0, top - depth, 0, span, 0.035, 0.025)
    }
  }
  weave(close, panels, false)
  weave(
    close,
    fences.map((f) => [...f, 3.55, 3.42, 0, 0.142]),
    true,
  )
  for (const [x, z, u, v] of fences) {
    const n = Math.ceil(Math.hypot(u - x, v - z) / 3.6)
    for (let i = 0; i <= n; i++)
      cyl(fixtures, metal, x + ((u - x) * i) / n, 1.81, z + ((v - z) * i) / n, 0.055, 3.62, 0.055, 8)
    for (const y of [0.13, 3.55]) rod(fixtures, metal, [x, y, z], [u, y, v], 0.046)
  }
  for (const [x, z] of benches) {
    const o = group(fixtures, x, 0, z)
    o.rotation.y = x < -260 ? pi / 2 : -pi / 2
    for (const a of [-2, 0, 2]) {
      box(o, metal, a, 0.24, 0, 0.08, 0.48, 0.5)
      box(o, metal, a, 1.16, -0.29, 0.06, 2.32, 0.06)
    }
    for (let j = 0; j < 4; j++) box(o, 0x38789d, 0, 0.49, j * 0.12 - 0.18, 5, 0.06, 0.108)
    box(o, 0x377797, 0, 0.76, -0.25, 5, 0.3, 0.062)
    box(o, 0x357bbc, 0, 2.32, 0.08, 5.2, 0.062, 1.22).rotation.x = 0.11
  }
  for (const [x, z] of masts) {
    const d = x < -260 ? 1 : -1
    cyl(fixtures, 0x9aa4a4, x, 5, z, 0.14, 10, 0.074, 10)
    box(fixtures, 0x46585b, x, 9.96, z, 0.14, 0.1, 2.4)
    for (const b of [-0.78, 0, 0.78]) {
      box(fixtures, 0x354246, x, 10.16, z + b, 0.18, 0.53, 0.63).rotation.z = -d * 0.49
      box(fixtures, 0xd5dece, x + d * 0.1, 10.106, z + b, 0.023, 0.46, 0.56).rotation.z = -d * 0.49
    }
  }
  for (const [z, text] of [
    [65, '网球场'],
    [99, '排球场'],
    [145, '羽毛球场'],
    [195, '篮球场'],
  ])
    sign(close, text, -285.1, 2.04, z, 2.98, 0.74, '#205e54', '#fffbe6').rotation.y = -pi / 2
  // Keep the track-side footpath shaded, with breaks opposite the gates.
  for (let z = 43; z < 242; z += 8) {
    if ([70, 104, 150, 162, 200, 231].every((gate) => Math.abs(z - gate) > 4))
      plants.tree(-295.6, z, 0.83)
  }
  for (const x of [-281, -274, -267, -255, -248, -241]) plants.tree(x, 160, 1.04)
  for (let z = 48; z < 255; z += 8) plants.tree(z < 160 ? -228 : -215, z, 1.24)
  batch(fixtures)
}
