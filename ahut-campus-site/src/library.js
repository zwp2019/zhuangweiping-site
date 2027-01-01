import * as T from 'three'
import { box, group, sign, rod, pi, batch, blob, paint } from './art.js'

// Coordinates are shared with the campus. Keep the two surveyed facades at
// their own angles and interpolate the difference in landing heights indoors.
const upper = 4.76,
  south = 3.696,
  lower = 0.28
const fixtures = []
const front = (x, z) => (z - 136.02) * 0.95354 - (x - 104.51) * 0.3013
export function librarySurface(x, z) {
  if (x < 78 || x > 144 || z < 58 || z > 141) return null
  let height = upper,
    label = '振华图书馆 · 二楼',
    blocked = false
  const v = front(x, z)
  if (z < 64.4) {
    if (z < 58.45 || Math.abs(x - 103.32) > 2.26) return null
    blocked = Math.abs(x - 103.32) > 1.94
    label = '图书馆北门'
  } else if (z < 88.65) {
    if (x < 79 || x > 143) return null
    if (x >= 110.7 && x <= 120.3) {
      blocked = z < 76.35 || z > 79.65
      height = upper - 0.16 * Math.min(28, Math.max(0, Math.floor((x - 111) / 0.32) + 1))
      label = '自修室楼梯'
    } else if (x > 120.3) {
      height = lower
      label = '一楼 · 自修室'
    } else if (x < 96) label = '二楼 · 社科借阅区'
  } else if (z < 132) {
    if (x < 98.45 || x > 109.55) return null
    height = upper - (upper - south) * Math.min(1, Math.max(0, (z - 112) / 16))
  } else {
    if (v > 3.13 || x < 98.45 || x > 109.55) return null
    const u = (x - 104.51) * 0.95354 + (z - 136.02) * 0.3013
    if (v > 0 && Math.abs(u) > 2.23) return null
    blocked = v > -0.65 && v < 2.98 && Math.abs(u) > 1.92
    height = south
    label = '图书馆南门'
  }
  return {
    height,
    label,
    blocked: blocked || fixtures.some(([a, b, c, d]) => x > a && x < b && z > c && z < d),
  }
}
export function buildLibrary(scene) {
  const root = group(scene),
    lobby = group(root, 0, upper),
    study = group(root, 0, lower),
    southHall = group(root, 0, south)
  const plaster = 0xe7e2d5,
    oak = 0xb88557,
    steel = 0x454c50,
    trim = 0x754432
  const lit = new T.MeshBasicMaterial({ color: 0xfffae6 }),
    glass = new T.MeshBasicMaterial({ color: 0xc1d9e1 })
  const seats = [],
    readers = []
  fixtures.length = 0
  function solid(x, z, w, d) {
    fixtures.push([x - w / 2 - 0.28, x + w / 2 + 0.28, z - d / 2 - 0.28, z + d / 2 + 0.28])
  }
  function slab(p, x, z, w, d) {
    const tile = paint(256, 256, (c) => {
      c.fillStyle = '#b7aea0'
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          c.fillStyle = ['#e9dfcd', '#e6dcca', '#e4dbc9'][(i * 3 + j * 5 + i * j) % 3]
          c.fillRect(i * 64, j * 64, 63.3, 63.3)
        }
    })
    tile.wrapS = tile.wrapT = T.RepeatWrapping
    tile.repeat.set(w / 3.2, d / 3.2)
    box(p, new T.MeshLambertMaterial({ map: tile }), x, -0.112, z, w, 0.224, d)
    box(p, plaster, x, 4.42, z, w, 0.28, d)
    for (let i = x - w / 2 + 2; i < x + w / 2; i += 4) {
      box(p, 0xd1cabb, i, 4.17, z, 0.32, 0.26, d)
      for (let j = z - d / 2 + 2; j < z + d / 2; j += 4) {
        box(p, steel, i, 4, j, 1.92, 0.09, 0.44)
        box(p, lit, i, 3.94, j, 1.84, 0.046, 0.39)
      }
    }
  }
  function wall(p, x, z, w, d) {
    box(p, plaster, x, 2.16, z, w, 4.32, d)
    box(p, 0x918475, x, 0.12, z, w + 0.032, 0.24, d + 0.032)
  }
  function guide(p, x, z, message, angle = 0, w = 4.3) {
    const o = group(p, x, 3.09, z)
    o.rotation.y = angle
    box(o, 0x383832, 0, 0, 0, w + 0.08, 0.63, 0.105)
    for (const d of [-1, 1]) box(o, steel, d * w * 0.38, 0.71, 0, 0.02, 0.84, 0.02)
    sign(o, message, 0, 0, 0.06, w, 0.55, '#28534e', '#fff5dc')
  }
  slab(lobby, 95, 76.5, 32, 25)
  slab(study, 131.75, 76.5, 23.5, 25)
  slab(lobby, 104, 100.5, 12, 23)
  slab(southHall, 104, 131.4, 12, 6.8)
  box(root, 0xd5cbb8, 104, (upper + south) / 2 - 0.1, 120, 12, 0.2, 16.05).rotation.x = Math.atan(
    (upper - south) / 16,
  )
  box(root, plaster, 104, 8.8, 120, 12, 0.25, 16.1)
  box(lobby, 0xd7cfc1, 103.32, -0.12, 62.6, 5, 0.24, 3)
  box(lobby, plaster, 103.32, 3.62, 62.6, 5, 0.3, 3)
  const end = group(southHall, 104.51, 0, 136.02)
  end.rotation.y = -Math.atan2(40.09, 126.88)
  box(end, 0xd7cfc1, 0, -0.121, -1.65, 11.8, 0.24, 3.6)
  box(end, plaster, 0, 3.8, -1, 12, 0.3, 5.4)
  for (const side of [-1, 1]) {
    wall(end, side * 4.13, 0, 3.72, 0.28)
    box(root, plaster, 104 + side * 5.96, 6.4, 113, 0.25, 5.8, 48.5)
    for (let j = 91; j < 134; j += 4) {
      const x = 104 + side * 5.74
      box(root, 0xb7a78f, x, 6.37, j, 0.31, 5.6, 0.47)
      box(root, steel, x, 6.65, j + 1.92, 0.18, 2.68, 3.27)
      box(root, 0x87a6ae, x - side * 0.1, 6.65, j + 1.92, 0.08, 2.48, 3.1)
      for (const t of [-0.54, 0.54])
        box(root, plaster, x - side * 0.18, 6.65, j + 1.92 + t, 0.08, 2.58, 0.054)
    }
    for (const z of [110, 114, 118, 122, 126]) box(root, lit, 104 + side * 2, 8.59, z, 2, 0.08, 0.41)
  }
  for (const p of [study, lobby]) {
    const isStudy = p === study,
      x = isStudy ? 120 : 111
    for (const [z, d] of [
      [70, 12],
      [84.5, 9],
    ])
      wall(p, x, z, 0.25, d)
    wall(p, isStudy ? 143.3 : 78.75, 76.5, 0.35, 25)
    if (isStudy) {
      for (const z of [64, 89]) wall(p, 131.7, z, 23.5, 0.26)
    } else {
      wall(p, 90, 64, 22.5, 0.26)
      wall(p, 108.25, 64, 5.5, 0.26)
      wall(p, 88.5, 89, 19.5, 0.26)
      wall(p, 110.5, 89, 1, 0.26)
    }
    for (let x = isStudy ? 122 : 81; x < (isStudy ? 143 : 99); x += 3.4) {
      box(p, steel, x, 2, 64.18, 3.25, 2.68, 0.12)
      box(p, glass, x, 2, 64.26, 3.08, 2.52, 0.08)
      box(p, plaster, x, 2, 64.34, 0.07, 2.6, 0.07)
      box(p, plaster, x, 2.71, 64.34, 3.2, 0.07, 0.07)
      box(p, 0xa59a87, x, 0.69, 64.32, 3.3, 0.09, 0.4)
    }
  }
  // East stair, 28 risers with a continuous soffit and twin handrails.
  for (let i = 0; i < 28; i++) {
    const x = 111 + 0.32 * i + 0.16,
      y = upper - 0.16 * (i + 1)
    box(root, 0xb6afa5, x, y - 0.13, 78, 0.32, 0.26, 4.1)
    box(root, 0x675d53, x + 0.13, y + 0.003, 78, 0.05, 0.008, 4)
  }
  box(root, plaster, 115.5, 6.6, 78, 10.2, 0.24, 4.2).rotation.z = -Math.atan(0.5)
  for (const z of [76, 80]) {
    box(root, plaster, 115.5, 4.65, z, 9.15, 9.3, 0.22)
    rod(
      root,
      trim,
      [111, upper + 0.98, z === 76 ? 76.21 : 79.79],
      [120, lower + 0.98, z === 76 ? 76.21 : 79.79],
      0.05,
    )
  }
  guide(lobby, 110.81, 78, '↓  1F    自 修 室', -pi / 2, 3.5)
  guide(study, 120.23, 78, '↑  2F    门 厅', pi / 2, 3.5)
  guide(lobby, 103.6, 70, '南门 ↑     自修室 ←     检索区 →', pi, 6)
  guide(lobby, 103.6, 85, '← 检索区     北门 ↑     自修室 →', 0, 6)
  guide(lobby, 104, 96, '南 门   ↑', pi, 3)
  guide(southHall, 104, 130, '北 门   ↑     自修室 ↗', 0)
  guide(lobby, 94, 78, '社科图书借阅区', pi / 2)
  for (const x of [97, 108])
    for (const z of [71, 85]) {
      solid(x, z, 0.82, 0.82)
      box(lobby, plaster, x, 2.16, z, 0.8, 4.32, 0.8)
      box(lobby, trim, x, 0.53, z, 0.86, 1.06, 0.86)
      box(lobby, oak, x, 1.09, z, 0.89, 0.07, 0.89)
    }
  // Open steel stacks with end panels, shelf labels and uneven book spines.
  const colors = [0x995047, 0x486169, 0xc5ad83, 0xddd3bc, 0x5f7976, 0x40526c, 0xd6c9b6, 0x866359]
  for (const x of [81, 84, 87, 90])
    for (const z of [72, 83]) {
      solid(x, z, 0.69, 6)
      box(lobby, steel, x, 0.11, z, 0.69, 0.21, 6)
      for (let j = -3; j <= 3; j++) box(lobby, 0xc0c4bd, x, 1.18, z + j, 0.67, 2.36, 0.045)
      for (let i = 0; i < 6; i++) {
        box(lobby, 0x979f9e, x, 0.21 + i * 0.35, z, 0.69, 0.037, 6)
        for (let k = 0; k < 72; k++) {
          const h = 0.21 + ((i * 83 + k * 33 + x * z) % 11) * 0.01
          box(
            lobby,
            colors[(i * 5 + k * k + z * x + Math.floor(k / 5)) % 8],
            x,
            0.23 + i * 0.35 + h / 2,
            z - 2.95 + k * 0.082,
            0.57,
            h,
            0.079,
          )
        }
      }
      box(lobby, 0xb1b7b4, x, 2.34, z, 0.74, 0.07, 6.1)
      const dir = z === 72 ? 1 : -1
      sign(
        lobby,
        'ABCDE'[Math.floor((x - 81) / 3)] + (dir > 0 ? ' 01' : ' 02'),
        x,
        1.74,
        z + dir * 3.04,
        0.57,
        0.26,
      ).rotation.y = dir > 0 ? 0 : pi
    }
  function monitor(p, x, z) {
    box(p, steel, x, 1.06, z, 0.067, 0.46, 0.08)
    box(p, 0x27292a, x, 1.25, z, 0.6, 0.36, 0.065)
    box(p, glass, x, 1.25, z + 0.037, 0.55, 0.31, 0.014)
    box(p, steel, x, 0.88, z + 0.25, 0.45, 0.034, 0.16)
  }
  for (const z of [74, 82]) {
    solid(95, z, 4, 1)
    box(lobby, trim, 95, 0.4, z, 3.9, 0.8, 0.86)
    box(lobby, oak, 95, 0.82, z, 4, 0.07, 1)
    for (const x of [93.75, 95, 96.25]) monitor(lobby, x, z - 0.13)
  }
  solid(99.35, 78, 3.2, 4.1)
  box(lobby, trim, 99.35, 0.5, 78, 3, 1, 4)
  box(lobby, oak, 99.35, 1.02, 78, 3.2, 0.1, 4.1)
  for (let j = 0; j < 26; j++) box(lobby, oak, 100.88, 0.46, 76.1 + j * 0.15, 0.055, 0.88, 0.07)
  sign(lobby, '借 还 咨 询', 100.93, 0.55, 78, 2, 0.38, '#704437').rotation.y = pi / 2
  guide(lobby, 99.35, 78, '读 者 服 务 台', pi / 2)
  for (const z of [69, 75, 81, 87])
    for (const x of [124, 129, 134, 139]) {
      solid(x, z, 3.4, 3.25)
      blob(study, x, z, 2.54, 2)
      box(study, oak, x, 0.774, z, 3.4, 0.065, 1.4)
      box(study, 0xb2b7ac, x, 1, z, 3.3, 0.42, 0.034)
      for (const a of [-1, 1]) {
        box(study, steel, x + 1.51 * a, 0.38, z, 0.1, 0.76, 1.25)
        box(study, steel, x + 1.36 * a, 1.11, z, 0.035, 0.62, 0.04)
        for (const dx of [-1.1, 0, 1.1]) {
          const u = x + dx,
            v = z + 1.04 * a
          box(study, 0xb48052, u, 0.46, v, 0.47, 0.049, 0.46)
          box(study, oak, u, 0.74, v + 0.21 * a, 0.48, 0.32, 0.04)
          for (const k of [-1, 1])
            for (const j of [-1, 1])
              box(study, steel, u + k * 0.19, 0.224, v + j * 0.18, 0.032, 0.448, 0.032)
          if (dx === 0 || (x + z + dx * a) % 3 < 1.1) {
            box(study, 0xfdf6e4, u, 0.824, z + 0.39 * a, 0.4, 0.028, 0.26, 0.08)
            box(study, steel, u, 0.842, z + 0.39 * a, 0.009, 0.01, 0.25)
          }
        }
      }
      box(study, lit, x, 1.43, z, 2.85, 0.055, 0.14)
      if ((x + z) % 4 === 0) seats.push([x, z + 1.05])
    }
  // Directory panels and warm timber fins break up the long indoor sightlines.
  for (const [p, x, z, a, title, subtitle] of [
    [study, 143.08, 78, -pi / 2, '自 修 室    1F', '静 心 阅 读     ·     请 勿 喧 哗'],
    [lobby, 110.75, 72, -pi / 2, '振 华 图 书 馆', '2F  借阅服务   /   1F  自修室'],
    [lobby, 110.75, 84, -pi / 2, '开 放 时 间', '请 留 意 馆 内 公 告'],
  ]) {
    const o = group(p, x, 0, z)
    o.rotation.y = a
    for (let i = -12; i <= 12; i++) box(o, i % 2 ? oak : trim, i * 0.18, 2, 0.04, 0.16, 4, 0.09)
    sign(o, title, 0, 2.31, 0.102, 3.54, 0.67, '#62422e')
    sign(o, subtitle, 0, 1.61, 0.102, 3.54, 0.36, '#62422e')
  }
  for (const z of [113, 121, 129]) {
    for (const d of [-1, 1]) {
      const p = group(root, 104 + 5.13 * d, librarySurface(104, z).height, z)
      solid(104 + 5.13 * d, z, 0.74, 0.74)
      blob(p, 0, 0, 0.71)
      box(p, 0x77503b, 0, 0.32, 0, 0.64, 0.64, 0.64)
      for (let j = 0; j < 18; j++) {
        const t = j * 2.4,
          y = 0.78 + j * 0.026
        const leaf = box(
          p,
          [0x3c5835, 0x73854a, 0x547241][j % 3],
          0.23 * Math.sin(t),
          y,
          0.23 * Math.cos(t),
          0.14,
          0.81,
          0.05,
        )
        leaf.rotation.order = 'YXZ'
        leaf.rotation.y = t
        leaf.rotation.x = 0.92 - j * 0.039
      }
    }
  }
  for (const x of [97, 108]) for (const z of [71, 85]) blob(lobby, x, z, 1.4)
  blob(lobby, 99.35, 78, 2.7, 3.3)
  for (const z of [74, 82]) blob(lobby, 95, z, 3, 1.3)
  for (const z of [72, 83]) for (const x of [81, 84, 87, 90]) blob(lobby, x, z, 1.1, 4)
  for (const z of [68, 88])
    for (const x of [126.5, 136.5]) {
      solid(x, z, 0.6, 0.6)
      box(study, plaster, x, 2.12, z, 0.6, 4.24, 0.6)
      box(study, trim, x, 0.59, z, 0.66, 1.18, 0.66)
    }
  batch(root)
  // Baked material fill keeps reading areas usable after sunset.
  root.traverse((m) => {
    if (!m.isMesh || !m.material.isMeshLambertMaterial) return
    const mat = m.material.clone()
    mat.emissive.set(0xffffff)
    mat.emissiveIntensity = 0.29
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    m.material = mat
  })
  return {
    populate(actor) {
      for (const [i, [x, z]] of seats.entries()) {
        const student = actor(root, i % 3, false, (i * 5) % 9)
        student.root.position.set(x, lower, z)
        student.root.rotation.y = pi
        student.study(0.59)
        readers.push(student)
      }
    },
    update(pos, clock, active) {
      root.visible = Math.abs(pos.x - 110) < 80 && Math.abs(pos.z - 98) < 92
      for (const [i, r] of readers.entries()) {
        r.root.visible = active && root.visible && pos.x > 107 && pos.y < 6
        if (r.root.visible) r.seatedMotion(clock + i * 1.53, false)
      }
    },
  }
}
