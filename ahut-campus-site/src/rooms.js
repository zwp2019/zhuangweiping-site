import * as T from 'three'
import { mesh, group, box, ball, sign, rod, cyl, pi, batch, paint, rand } from './art.js'
import { lighting } from './campus.js'
function laminate(wood) {
  const map = paint(512, 512, (ctx, w, h) => {
    ctx.fillStyle = wood ? '#d9b37d' : '#aaa598'
    ctx.fillRect(0, 0, w, h)
    if (wood) {
      for (let i = 0; i < 1100; i++) {
        let x = rand() * w
        ctx.fillStyle = i % 2 ? '#f8cba70e' : '#2d24150f'
        ctx.fillRect(x, rand() * h - 150, rand() * 3, rand() * h + 70)
      }
    } else {
      for (let i = 0; i < 27000; i++) {
        ctx.fillStyle = i % 2 ? '#fff9ee22' : '#251e172b'
        ctx.fillRect(rand() * w, rand() * h, rand() * 3, rand() * 3)
      }
      ctx.strokeStyle = '#484749'
      ctx.lineWidth = 0.65
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) ctx.strokeRect(i * 64, j * 64, 64, 64)
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: wood ? 0.7 : 0.49 })
}
const ivory = 0xd6d4c9,
  teal = 0x4a5352,
  wood = laminate(true),
  iron = 0x343d4a
// Bake the broad, soft shadows of static furniture into one transparent floor layer.
function softShadows(scene, size, center, draw) {
  const map = paint(768, 768, (ctx, w, h) => {
    ctx.translate(w * 0.5, h * 0.5)
    ctx.scale(w / size, h / size)
    ctx.translate(0, -center)
    draw((x, z, rx, rz, a) => {
      ctx.save()
      ctx.translate(x, z)
      ctx.scale(rx, rz)
      const grad = ctx.createRadialGradient(0, 0, 0.23, 0, 0, 1)
      grad.addColorStop(0, 'rgba(28,22,18,' + a + ')')
      grad.addColorStop(1, 'rgba(28,22,18,0)')
      ctx.fillStyle = grad
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    })
  })
  const layer = mesh(
    scene,
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    0,
    0.006,
    center,
  )
  layer.rotation.x = -pi / 2
}
// The frosted windows share one sky tint. Update it directly, without
// rendering the entire outdoor campus a second time for each interior.
const windowGlass = new T.MeshBasicMaterial({ color: 0xa7c3ce })
const morning = new T.Color(0xc4dde5),
  cloud = new T.Color(0x92a3aa),
  evening = new T.Color(0xf1b686)
export function roomLight(day, dusk, rain) {
  windowGlass.color
    .set(0x192435)
    .lerp(morning, day)
    .lerp(evening, dusk * 0.67)
    .lerp(cloud, rain * day * 0.82)
}
function shell(night) {
  const s = new T.Scene()
  s.background = new T.Color(night ? 0x242953 : 0x8dd9eb)
  const o = group(s)
  lighting(s, false)
  const light = new T.PointLight(0xfff6e4, 18, 10)
  light.position.set(2.42, 4.82, -2.43)
  s.add(new T.AmbientLight(0xf0f6ff, 0.68), light)
  box(o, laminate(false), 0, -0.095, 0, 11.32, 0.18, 11.25)
  for (const side of [-1, 1]) {
    box(o, 0xf9fbff, side * 5.6, 6.9, 0, 0.25, 3.3, 14)
    box(o, 0xf9fbff, side * 5.6, 2.65, 6.24, 0.25, 5.3, 1.53)
    box(o, 0x474645, side * 5.38, 0.12, 0, 0.14, 0.25, 11)
    box(o, 0x999787, side * 5.37, 4.56, 0, 0.13, 0.092, 11)
  }
  box(o, 0xf9fbff, 0, 6.9, -5.55, 11.5, 3.3, 0.23)
  for (let i of [-1, 1]) {
    box(o, 0xf9fbff, i * 5.6, 2.65, 0, 0.25, 5.3, 11)
  }
  box(o, 0xf9fbff, 0, 2.65, -5.55, 11.5, 5.3, 0.23)
  // The back wall is one-sided to allow the exterior follow camera to see inside.
  const back = paint(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e4e7e8'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#39494e'
      ctx.fillRect(97 + 139 * i, 49, 139, 248)
      ctx.fillStyle = night ? '#28384b' : '#a9c9d5'
      ctx.fillRect(103 + 139 * i, 56, 128, 232)
      ctx.fillStyle = '#596564'
      ctx.fillRect(103 + 139 * i, 127, 128, 6)
    }
  })
  mesh(
    o,
    new T.PlaneGeometry(11.2, 5.31),
    new T.MeshBasicMaterial({ map: back }),
    0,
    2.65,
    5.49,
  ).rotation.y = pi
  mesh(o, new T.PlaneGeometry(11.2, 11.1), 0xf9fbff, 0, 5.29, 0).rotation.x = pi / 2
  return { s, o }
}
const studyRows = [-2.02, -0.09, 1.84, 3.77]
const bank = 2.65,
  deskWidth = 3.38,
  seatOffset = 0.82
export function canStudyAt(x, z) {
  const u = Math.abs(x)
  if (u > 5.02 || z < -4.78 || z > 5.04) return false
  if (z > studyRows[0] - 0.75 && Math.abs(u - bank) < deskWidth / 2 + 0.31) return false
  return !(x > -3.6 && x < 0.66 && z < -3.04)
}
function desk(o, x, z, row) {
  const a = group(o, x, 0, z)
  box(a, wood, 0, 1.035, 0, deskWidth, 0.084, 0.885, 0.036)
  box(a, 0xb89469, 0, 0.797, -0.329, deskWidth - 0.193, 0.376, 0.051)
  box(a, iron, 0, 0.776, -0.073, deskWidth - 0.284, 0.049, 0.53)
  for (const d of [-1, 1]) {
    box(a, iron, d * 1.478, 0.539, -0.125, 0.089, 0.994, 0.192)
    box(a, iron, d * 1.478, 0.052, 0.288, 0.138, 0.092, 1.364)
    const seat = group(a, d * seatOffset, 0, 0.867)
    for (const k of [-1, 1]) {
      box(seat, iron, k * 0.401, 0.353, -0.009, 0.058, 0.593, 0.095)
      box(seat, iron, k * 0.401, 0.081, -0.29, 0.065, 0.076, 0.786)
      box(seat, iron, k * 0.401, 0.892, 0.314, 0.048, 0.433, 0.049).rotation.x = 0.14
    }
    box(seat, wood, 0, 0.671, 0, 1.034, 0.078, 0.648, 0.034)
    box(seat, wood, 0, 1.088, 0.337, 1.056, 0.488, 0.085, 0.042).rotation.x = 0.11
    if ((row === 1 && d === 1) || (x > 0 && row === 3)) continue
    const pad = group(a, d * seatOffset, 1.081, 0.119)
    pad.rotation.y = (rand() - 0.5) * 0.23
    box(pad, 0x445470, 0, 0.007, 0, 0.538, 0.014, 0.381)
    for (const k of [-1, 1]) {
      box(pad, 0xf6f3e8, 0.13 * k, 0.021, 0, 0.258, 0.022, 0.372).rotation.z = -k * 0.044
      for (let n = 0; n < 7; n++)
        box(pad, 0xbfc1be, 0.131 * k, 0.039, n * 0.04 - 0.133, 0.192, 0.002, 0.003)
    }
    box(pad, 0x313c57, 0.19, 0.055, 0.015, 0.018, 0.021, 0.287).rotation.y = -0.31
  }
}
function classroomEntry(o) {
  const door = group(o, 3.983, 0, -5.32)
  const trim = 0x39363a,
    metal = 0xabaeac
  box(door, 0x14171c, 0, 1.78, 0, 2.395, 3.56, 0.167)
  box(door, trim, 0, 3.554, 0.09, 2.514, 0.146, 0.2)
  for (const k of [-1, 1]) {
    box(door, trim, k * 1.177, 1.754, 0.091, 0.131, 3.494, 0.18)
    box(door, 0x423f40, k * 0.553, 1.743, 0.091, 1.092, 3.452, 0.044)
    box(door, 0x343239, k * 0.553, 2.744, 0.117, 0.793, 0.963, 0.02)
    box(door, 0x433b37, k * 0.553, 0.781, 0.117, 0.776, 1.063, 0.02)
    for (const y of [0.49, 2.91]) box(door, metal, 1.109 * k, y, 0.167, 0.043, 0.268, 0.044)
  }
  box(door, metal, 0, 1.731, 0.131, 0.046, 3.448, 0.033)
  box(door, 0x646766, -0.214, 1.418, 0.149, 0.082, 0.586, 0.037)
  for (const h of [1.183, 1.654]) box(door, metal, -0.214, h, 0.197, 0.046, 0.045, 0.114)
  cyl(door, metal, -0.214, 1.418, 0.251, 0.022, 0.531)
  const chart = paint(384, 896, (c, w, h) => {
    c.fillStyle = '#2479ba'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#f4faff'
    c.fillRect(10, 84, w - 20, h - 96)
    c.font = 'bold 44px sans-serif'
    c.fillText('爱 护 视 力', 65, 59)
    c.fillStyle = '#d9e9f3'
    c.fillRect(14, 89, 149, 788)
    for (let i = 0; i < 6; i++) {
      const y = 148 + 124 * i
      c.fillStyle = '#3b719b'
      c.fillRect(32, y - 41, 112, 8)
      for (const x of [54, 118]) {
        c.fillStyle = i % 2 ? '#64a099' : '#7a98c4'
        c.beginPath()
        c.arc(x, y + 26, 20, Math.PI, 2 * Math.PI)
        c.fill()
        c.fillStyle = '#f4c597'
        c.beginPath()
        c.arc(x, y, 14, 0, 2 * pi)
        c.fill()
        c.fillStyle = '#403c47'
        c.beginPath()
        c.arc(x, y - 3, 14, pi, 2 * pi)
        c.fill()
        c.fillStyle = '#6085a1'
        c.fillRect(x - 25, y + 35, 50, 4)
        c.fillRect(x - 25, y + 43, 36, 4)
      }
    }
    c.fillStyle = '#121b27'
    let y = 108
    for (let j = 0; j < 12; j++) {
      const size = 103 / (1 + j * 0.6),
        count = Math.min(j + 1, 8)
      for (let i = 0; i < count; i++) {
        c.save()
        c.translate(169 + ((i + 0.5) * 198) / count, y + size / 2)
        c.rotate(((i * 3 + j + Math.floor(i / 3)) * pi) / 2)
        c.scale(size / 5, size / 5)
        c.fillRect(-2.5, -2.5, 1, 5)
        for (const t of [-2.5, -0.5, 1.5]) c.fillRect(-2.5, t, 5, 1)
        c.restore()
      }
      y += size + 25
    }
  })
  mesh(o, new T.PlaneGeometry(0.788, 1.816), new T.MeshBasicMaterial({ map: chart }), 2.24, 2.165, -5.402)
}
export function classRoom() {
  const { s, o } = shell(true)
  classroomEntry(o)
  const front = group(o, -1.49, 0, 0)
  front.scale.x = 0.8
  box(front, wood, 0, 3.05, -5.136, 8, 3.03, 0.2)
  const board = paint(1536, 552, (ctx, w, h) => {
    ctx.fillStyle = '#243e38'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 ? '#f4ffff05' : '#071b1b08'
      ctx.fillRect((i * 97) % w, (i * 311) % h, 44 + ((i * 13) % 131), 6 + (i % 32))
    }
    ctx.textAlign = 'center'
    ctx.fillStyle = '#e1e6d6'
    ctx.font = 'bold 92px STKaiti, KaiTi, serif'
    ctx.fillText('数理楼   ·   四楼自习室', w / 2, 246)
    ctx.font = '44px STKaiti, KaiTi, serif'
    ctx.fillStyle = '#d6d1a9'
    ctx.fillText('请保持安静', w / 2, 365)
    ctx.fillStyle = '#72817b'
    ctx.fillRect(270, 292, 996, 2)
  })
  mesh(front, new T.PlaneGeometry(7.74, 2.77), new T.MeshBasicMaterial({ map: board }), 0, 3.05, -5.01)
  box(front, 0x877e68, 0, 1.633, -4.91, 7.97, 0.067, 0.241)
  for (let k = 0; k < 4; k++)
    box(front, ivory, -2.06 + k * 0.14, 1.687, -4.84, 0.106, 0.028, 0.03).rotation.y = 0.18 * k
  box(front, 0x724232, 2.71, 1.74, -4.88, 0.37, 0.13, 0.184)
  softShadows(s, 11.2, 0, (shade) => {
    for (const d of [-1, 1])
      for (const z of studyRows) {
        shade(d * bank, z + 0.35, 2.54, 1.52, 0.54)
        for (const k of [-1, 1]) shade(d * bank + k * seatOffset, z + 0.867, 0.88, 0.88, 0.3)
      }
    shade(-1.49, -4.12, 3.31, 1.37, 0.5)
  })
  box(o, wood, -1.49, 0.81, -3.96, 3.54, 1.59, 1.16)
  box(o, 0x986d4b, -1.49, 1.6, -3.96, 3.65, 0.12, 1.23)
  for (const k of [-1, 1]) {
    studyRows.forEach((z, i) => desk(o, k * bank, z, i))
    for (const i of [-2.93, 0.1, 3.14]) {
      box(o, teal, k * 5.41, 3.19, i, 0.125, 2.65, 2.53)
      box(o, windowGlass, k * 5.31, 3.19, i, 0.1, 2.48, 2.35)
      box(o, ivory, k * 5.22, 3.19, i, 0.09, 2.56, 0.07)
      box(o, ivory, k * 5.22, 3.89, i, 0.09, 0.065, 2.41)
      box(o, ivory, k * 5.22, 1.88, i, 0.39, 0.08, 2.66)
    }
    for (const z of [-3.54, 0, 3.54]) {
      box(o, 0xa8a9a8, k * 2.54, 5.19, z, 2.73, 0.133, 0.37)
      box(o, new T.MeshBasicMaterial({ color: 0xfffef8 }), k * 2.54, 5.107, z, 2.67, 0.054, 0.325)
    }
  }
  s.userData.readingSeats = [
    [-bank + seatOffset, studyRows[0] + 0.867, 1],
    [bank + seatOffset, studyRows[0] + 0.867, 0],
    [-bank - seatOffset, studyRows[2] + 0.867, 3],
  ]
  batch(o)
  return s
}

// Dining room layout is an interpretation of a campus canteen, in metres.
const tables = [-7.25, -3.16, 3.16, 7.25]
const rows = [-2.25, 1.02, 4.29, 7.56]
export function canDineAt(x, z) {
  if (Math.abs(x) > 9.65 || z < -5.46 || z > 9.6) return false
  if (tables.some((u) => Math.abs(u - x) < 1.47) && rows.some((v) => Math.abs(v - z) < 1.26)) return false
  return !(Math.abs(Math.abs(x) - 5.22) < 0.48 && Math.abs(z - 2.54) < 0.48)
}
export function refectory(upper = false) {
  const scene = new T.Scene(),
    o = group(scene)
  scene.background = new T.Color(0xbbd9de)
  const hemi = new T.HemisphereLight(0xffffff, 0xffe5c2, 1.9)
  const key = new T.DirectionalLight(0xfff0dd, 1.68)
  key.position.set(10, 14, 6)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 0.5, far: 45 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0003
  scene.add(hemi, key)
  const light = new T.MeshBasicMaterial({ color: 0xfff7dd })
  const glass = new T.MeshBasicMaterial({
    color: 0x93b8b7,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  })
  const steel = 0x9baba9
  box(o, 0x777b76, 0, -0.07, 0.6, 20, 0.127, 19)
  for (let a = -12; a <= 12; a++)
    for (let j = 0; j < 24; j++)
      box(o, (a + j) % 2 ? 0xd2cec2 : 0xcac7ba, a * 0.8, -0.025, -8.7 + j * 0.8, 0.792, 0.05, 0.792)
  box(o, 0xe6e4d8, 0, 4.77, 0.5, 20, 0.18, 19.6)
  for (let j = -8; j <= 9; j += 1) box(o, 0xafb0aa, 0, 4.66, j, 20, 0.051, 0.027)
  for (let i = -9; i <= 9; i++) box(o, 0xb8b7ad, i, 4.66, 0.56, 0.036, 0.052, 19.4)
  for (let z of [-5.5, -1.5, 2.5, 6.5]) {
    box(o, ivory, 0, 4.47, z, 20, 0.49, 0.5)
    for (let x of [-8, -4, 0, 4, 8]) {
      box(o, steel, x, 4.17, z, 1.63, 0.13, 0.34)
      box(o, light, x, 4.09, z, 1.56, 0.05, 0.28)
    }
  }
  for (let d of [-1, 1]) {
    box(o, ivory, 5.22 * d, 2.24, 2.54, 0.5, 4.48, 0.56)
    box(o, 0x426860, 5.22 * d, 0.63, 2.54, 0.54, 1.26, 0.61)
    box(o, ivory, 10 * d, 2.3, 0.5, 0.16, 4.7, 19.5)
    for (let j = -2; j < 4; j++) {
      const z = j * 2.6 + 0.6
      box(o, 0x637478, 9.86 * d, 2.29, z, 0.145, 2.78, 2.54)
      box(o, windowGlass, 9.76 * d, 2.3, z, 0.12, 2.56, 2.39)
      box(o, 0x637478, 9.68 * d, 2.28, z, 0.056, 2.62, 0.055)
      box(o, 0x637478, 9.68 * d, 2.96, z, 0.056, 0.065, 2.45)
      for (let k = 0; k < 6; k++)
        box(o, 0x93978f, 9.59 * d, 3.53 - 0.115 * k, z, 0.125, 0.059, 2.37).rotation.z = 0.32
    }
  }
  box(o, ivory, 0, 2.3, 10, 20, 4.6, 0.2)
  box(o, 0x3b4a4b, 0, 1.54, 9.85, 4.6, 3.08, 0.14)
  for (let j = 0; j < 4; j++) box(o, 0x688384, (j - 1.5) * 1.1, 1.65, 9.72, 1.03, 2.4, 0.09)
  box(o, 0xb9b7ad, 0, 2.2, -8.75, 20, 4.4, 0.3)
  box(o, 0x354a47, 0, 0.49, -6.54, 20, 0.98, 1)
  box(o, 0xdedcd5, 0, 1, -6.48, 20, 0.095, 1.23)
  const food = [0xb64721, 0x68823a, 0xbf8133, 0xe2c58e, 0x8d4825]
  const stalls = upper
    ? ['风味面食', '砂锅米线', '铁板炒饭', '自选菜', '盖浇饭', '手工水饺', '饮品']
    : ['早餐面点', '淮南牛肉汤', '家常小炒', '自选快餐', '特色拌饭', '汤面米线', '鲜果饮品']
  sign(
    o,
    upper ? '第六食堂 · 二楼' : '第六食堂 · 一楼',
    0,
    3.785,
    -6.24,
    4.36,
    0.53,
    upper ? '#764233' : '#274b45',
    '#fff8e4',
  )
  const tones = ['#8d4727', '#37514d', '#943927', '#245349', '#845633', '#393c45', '#406553']
  for (let k = 0; k < 7; k++) {
    const x = (k - 3) * 2.79
    box(o, 0x394a46, x, 2.97, -6.46, 2.8, 0.92, 0.96)
    sign(o, '0' + (k + 1) + '   ' + stalls[k], x, 2.95, -5.96, 2.746, 0.754, tones[k], '#fff4db')
    for (let d of [-1, 1]) box(o, steel, x + d * 1.343, 1.76, -6.19, 0.071, 1.54, 0.078)
    box(o, light, x, 2.426, -6.34, 2.29, 0.043, 0.12)
    box(o, glass, x, 1.416, -6.178, 2.66, 0.73, 0.02)
    box(o, steel, x, 1.798, -6.167, 2.69, 0.047, 0.05)
    box(o, 0x65706f, x, 1.48, -8.32, 2.4, 1.24, 0.54)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 0.49
      box(o, steel, u, 1.067, -6.45, 0.463, 0.089, 0.59)
      for (let i = 0; i < 10; i++)
        ball(
          o,
          food[(k + j + 5) % 5],
          u + rand() * 0.29 - 0.14,
          1.138,
          -6.46 + rand() * 0.39 - 0.2,
          0.083,
          0.047,
          0.11,
          true,
        )
      cyl(o, 0xe1dfd7, u, 1.51, -7.99, 0.15, 0.28, 0.163, 12)
    }
    box(o, 0x293839, x + 0.95, 1.15, -5.99, 0.28, 0.185, 0.16).rotation.x = -0.41
    box(o, 0x77c2ae, x + 0.95, 1.184, -5.907, 0.223, 0.088, 0.02).rotation.x = -0.41
  }
  softShadows(scene, 20, 0, (shade) => {
    for (const x of tables)
      for (const z of rows) {
        shade(x, z, 2.21, 1.55, 0.27)
        for (const d of [-1, 1]) {
          shade(x + 0.74 * d, z, 0.52, 1.31, 0.25)
          for (let a of [-1, 1]) shade(x + 0.74 * d, z + 0.72 * a, 0.35, 0.38, 0.23)
        }
      }
    for (const d of [-1, 1]) {
      shade(5.22 * d, 2.54, 1.27, 1.23, 0.55)
      shade(9.97 * d, 0.5, 1.2, 15, 0.32)
    }
    shade(0, -6.05, 16, 1.42, 0.51)
  })
  for (let d of [-1, 1]) {
    const warm = new T.PointLight(0xffe2b3, 8.6, 7)
    warm.position.set(d * 4.92, 2.18, -5.45)
    scene.add(warm)
  }
  const seats = []
  for (const x of tables)
    for (const z of rows) {
      const t = group(o, x, 0, z)
      box(t, 0x685a49, 0, 0.733, 0, 2.13, 0.068, 0.81)
      box(t, upper ? 0xc69c76 : 0xdab788, 0, 0.771, 0, 2.14, 0.038, 0.82)
      for (const d of [-1, 1]) {
        box(t, steel, 0.74 * d, 0.365, 0, 0.11, 0.73, 0.62)
        box(t, steel, 0.74 * d, 0.077, 0, 0.1, 0.084, 1.78)
        for (const a of [-1, 1]) {
          cyl(t, steel, 0.74 * d, 0.218, 0.72 * a, 0.044, 0.392, 0.044, 8)
          cyl(
            t,
            upper ? 0x995035 : z > 1 ? 0x437b75 : 0xae683a,
            0.74 * d,
            0.441,
            0.72 * a,
            0.221,
            0.065,
            0.224,
            18,
          )
        }
      }
      box(t, 0xefebe2, 0, 0.876, 0, 0.165, 0.16, 0.121)
      box(t, 0xa38d73, 0, 0.958, 0, 0.082, 0.005, 0.018)
      box(t, 0xffffff, 0.012, 0.982, 0, 0.054, 0.059, 0.009).rotation.z = -0.25
      if ((Math.round(x + z * 3) + 18) % 3 === 0) {
        const d = x > 0 ? 1 : -1
        seats.push([x + 0.74 * d, z + 0.72, seats.length % 5])
        box(t, 0x6a988d, 0.74 * d, 0.811, 0.105, 0.424, 0.031, 0.38)
        cyl(t, ivory, 0.74 * d, 0.877, 0.138, 0.098, 0.107, 0.145, 20)
        cyl(t, 0xc28538, 0.74 * d, 0.93, 0.138, 0.136, 0.01, 0.136, 20)
        cyl(t, 0xe8e2d1, 0.42 * d, 0.896, 0.021, 0.053, 0.21, 0.062, 16)
      }
    }
  batch(o)
  scene.userData.seats = seats
  return scene
}
