// Relative locations checked on Amap. These are fitted to the existing
// OSM walls, not surveyed door coordinates. Local +Z points outdoors.
import { group, box, ball, rod, cyl, sign, pi, batch, mesh, paint } from './art.js'
import * as T from 'three'
import { outdoorSteps, approachGate } from './stairs.js'

export const kfc = { x: 54.2, z: -187.19, yaw: pi + 0.013 }
export const kfcName = '肯德基 · 八餐厅101'
export const retailStops = [
  { label: [125, -298, 'H 区商铺'], view: [132, -279, -pi / 2, 0.016] },
  { label: [47, -181, '肯德基'], view: [...approachGate(kfc, 16.5).slice(0, 3), 0.015] },
  { label: [362, -15, '六食堂商铺'], view: [352, -7, -0.07, 0.015] },
  { label: [289, -229, '九食堂'], view: [300, -221, 0.52, 0.01] },
]
export const stores = [
  // Storefront, location, width, fascia and product display.
  ['古茗', 145.15, -283.1, -pi / 2 + 0.002, 8, 0x673d32, 'tea'],
  ['校园水果店', 145.15, -274.8, -pi / 2 + 0.002, 8, 0x617839, 'fruit'],
  ['菜鸟驿站', 155, -246.61, pi + 0.002, 11.8, 0x2364b6, 'post'],
  ['静洁国际洗衣', 144.82, -322.85, -pi / 2 + 0.002, 8, 0x246375, 'laundry'],
  ['8090形象公社', 144.82, -314.55, -pi / 2 + 0.002, 8, 0x332e30, 'salon'],
  ['肯德基', kfc.x, kfc.z, kfc.yaw, 13.5, 0xb01727, 'chicken'],
  ['肯悦咖啡', 42.8, -187.04, kfc.yaw, 9, 0x4e342a, 'coffee'],
  ['中国邮政', 326.53, -36.25, 0, 7.76, 0x036848, 'post'],
  ['校园水果', 339.69, -22.65, 0.003, 6.03, 0x51642d, 'fruit'],
  ['徽润超市', 346.1, -25.19, -0.003, 4.44, 0xb62a20, 'grocery'],
  ['瑞幸咖啡', 367.78, -25.11, -0.003, 10.98, 0x153586, 'coffee'],
  ['韩三煮烤牛肉拌饭', 291, -232.14, 0.003, 9, 0x81412c, 'rice'],
]
export const storeLights = stores.map(([, x, z, a]) => [
  x + Math.sin(a) * 1.84,
  3.26,
  z + Math.cos(a) * 1.84,
])

// The central service court is visible in plan. Keep the two original
// sources separate so a new OSM import cannot silently close it again.
export function fitDiningHalls(houses) {
  return houses.map((h) => {
    const [name, levels, outline, holes] = h
    if (name === '第六、第七学生食堂' && !holes.length)
      return [
        name,
        levels,
        outline,
        [
          [
            [360, -65],
            [375, -65],
            [375, -47.8],
            [360, -47.8],
            [360, -65],
          ],
        ],
      ]
    return h
  })
}
export function nearShop(x, z) {
  for (const [name, a, b, yaw, width] of stores) {
    const dx = x - a,
      dz = z - b,
      s = Math.sin(yaw),
      c = Math.cos(yaw)
    const across = dx * c - dz * s,
      depth = dx * s + dz * c
    if (depth > 0 && depth < 6.5 && Math.abs(across) < width / 2) return name
  }
}
function cup(o, x, y, z, color) {
  cyl(o, 0xf5e9d5, x, y + 0.102, z, 0.059, 0.203, 0.079, 14)
  cyl(o, color, x, y + 0.11, z, 0.068, 0.086, 0.077, 14)
  cyl(o, 0x292625, x, y + 0.213, z, 0.082, 0.021, 0.082, 14)
}
function counterGoods(o, x, z, kind, tone) {
  if (kind === 'laundry' || kind === 'salon') {
    if (kind === 'salon') {
      for (let j = -5; j <= 5; j++)
        box(o, j % 2 ? 0xd1b083 : 0x442f24, x + j * 0.094, 1.45, z, 0.067, 2.81, 0.15)
      box(o, 0x25221e, x, 1.37, z + 0.09, 0.77, 1.44, 0.072)
      box(o, 0x819392, x, 1.37, z + 0.137, 0.72, 1.38, 0.032)
    } else {
      box(o, 0xd3d9d7, x, 0.55, z, 1, 1.1, 0.59)
      for (const [radius, color, offset] of [
        [0.37, 0x4c555a, 0.312],
        [0.291, 0x223539, 0.332],
      ]) {
        cyl(o, color, x, 0.49, z + offset, radius, 0.04).rotation.x = pi / 2
      }
      box(o, 0x323f44, x + 0.21, 0.987, z + 0.304, 0.41, 0.103, 0.03)
    }
    return
  }
  const fruit = kind === 'fruit'
  box(o, 0x624335, x, 0.51, z, 1.38, 1.02, 0.48)
  for (let i = 0; i < 12; i++) box(o, 0xad7e55, x - 0.605 + i * 0.11, 0.52, z + 0.249, 0.083, 0.92, 0.045)
  box(o, 0xede0c9, x, 1.04, z, 1.46, 0.07, 0.56)
  if (fruit || kind === 'grocery') {
    for (let j = 0; j < 3; j++) {
      const y = 1.12 + j * 0.303
      box(o, 0x805e41, x, y, z, 1.38, 0.046, 0.48)
      for (let i = 0; i < 8; i++) {
        const c = [0xce482f, 0xefae30, 0x96a742, 0xe97725][(j + Math.floor(i / 4)) % 4]
        const a = x - 0.57 + 0.162 * i
        if (fruit) {
          for (const d of [-1, 1]) ball(o, c, a, y + 0.116, z + d * 0.107, 0.089, 0.087, 0.094, true)
        } else {
          box(o, c, a, y + 0.137, z, 0.14, 0.22, 0.27)
          box(o, 0xf3e2b9, a, y + 0.15, z + 0.14, 0.14, 0.079, 0.02)
        }
      }
    }
  } else if (kind === 'post') {
    for (let j = 0; j < 3; j++)
      for (let i = -1; i <= 1; i++) {
        box(o, 0xb48661, x + i * 0.43, 1.195 + j * 0.25, z, 0.42, 0.237, 0.32)
        box(o, 0xe9e3d4, x + i * 0.43, 1.195 + j * 0.25, z + 0.165, 0.103, 0.124, 0.01)
      }
  } else {
    for (let j = -2; j <= 2; j++) cup(o, x + j * 0.233, 1.08, z, tone)
  }
}

export function shopfronts(scene, vestibule) {
  for (const [name, x, z, a, w, tone, kind] of stores) {
    const o = group(scene, x, 0, z)
    o.rotation.y = a
    o.userData.streetDetail = true
    const anchor = kind === 'chicken'
    const lift = outdoorSteps(o, { width: w, count: 2, front: 3.06, tread: 0.38, rails: false, back: 0.18 })
    const raised = group(o, 0, lift, 0)
    const bg = '#' + tone.toString(16).padStart(6, '0')
    const n = w > 8 ? 3 : 1
    for (let j = 0; j < n; j++) {
      const u = ((j - (n - 1) / 2) * w) / n
      vestibule(group(raised, u, 0, 0), w / n - 0.15, true, true)
      if (n > 1 && j !== 1) counterGoods(raised, u, 1.26, kind, tone)
    }
    for (const d of [-1, 1]) {
      box(raised, 0x373531, d * (w * 0.5 - 0.11), 1.62, 0.66, 0.23, 3.24, 1.28)
      box(raised, tone, d * (w * 0.5 - 0.11), 1.6, 1.32, 0.135, 3.2, 0.06)
      rod(raised, 0x484743, [d * (w * 0.5 - 0.3), 2.56, 1.1], [d * (w * 0.5 - 0.3), 3.13, 2.04], 0.027)
      if (n === 1) counterGoods(raised, d * (w * 0.5 - 0.95), 1.26, kind, tone)
    }
    box(raised, 0x332f2c, 0, 3.15, 1.02, w + 0.09, 0.21, 2.4)
    box(raised, tone, 0, 3.65, 0.84, w, 0.95, 1.49)
    box(raised, 0xeae1ce, 0, 3.21, 1.61, w, 0.045, 0.045)
    const text = anchor
      ? 'KFC  肯德基'
      : kind === 'coffee'
        ? name === '瑞幸咖啡'
          ? 'luckin coffee   瑞幸咖啡'
          : 'KCOFFEE   肯悦咖啡'
        : name
    sign(raised, text, 0, 3.66, 1.59, Math.min(w - 0.36, anchor ? 6.1 : 8), 0.86, bg, '#fffdf6')
    for (let i = -1; i < 2; i++) box(raised, 0xffe7c2, i * w * 0.32, 3.028, 1.83, 0.57, 0.043, 0.199)
    if (anchor) {
      for (let i = -7; i <= 7; i++) {
        const u = i * 0.87
        if (Math.abs(i) > 4) box(raised, 0xfffaf0, u, 3.655, 1.6, 0.405, 0.91, 0.047)
      }
      sign(raised, '101', -1.64, 2.09, 1.105, 0.59, 0.33, '#322c2b')
      sign(raised, '欢迎光临', 0, 2.66, 1.124, 1.43, 0.29, bg)
    }
    batch(o)
  }
}

// Original menu illustrations on light boxes over the service line.
function menu(o, x, title, kind) {
  const texture = paint(512, 288, (c, w, h) => {
    c.fillStyle = kind === 2 ? '#492d22' : '#fff1d8'
    c.fillRect(0, 0, w, h)
    c.fillStyle = kind === 2 ? '#fff8e9' : '#9e1426'
    c.font = 'bold 44px sans-serif'
    c.fillText(title, 25, 64)
    function oval(x, y, a, b, t) {
      c.fillStyle = t
      c.beginPath()
      c.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
      c.fill()
    }
    for (let i = 0; i < 3; i++) {
      const u = 95 + 161 * i
      oval(u, 245, 67, 10, '#200a0028')
      if (kind === 2) {
        c.fillStyle = ['#d42c2e', '#e8d8b1', '#ac6941'][i]
        c.fillRect(u - 44, 129, 88, 109)
        oval(u, 238, 44, 9, c.fillStyle)
        oval(u, 129, 49, 15, '#fcf2de')
        oval(u, 126, 41, 10, '#472218')
        c.fillStyle = '#fff'
        c.font = 'bold italic 20px sans-serif'
        c.fillText('K', u - 7, 191)
      } else if (kind === 1) {
        for (let j = 0; j < 10; j++)
          oval(
            u + 43 * Math.cos(j * 2.5),
            152 + 43 * Math.sin(j * 2.5),
            17,
            38,
            j % 2 ? '#eca333' : '#b36821',
          )
        c.fillStyle = '#bf1c28'
        c.fillRect(u - 54, 169, 108, 71)
        c.fillStyle = '#fff'
        c.fillRect(u - 22, 169, 44, 71)
      } else {
        oval(u, 225, 65, 19, '#ca772b')
        oval(u, 207, 66, 18, '#783813')
        oval(u, 190, 68, 13, i === 0 ? '#81a03b' : '#f6ad39')
        oval(u, 170, 65, 31, '#e69337')
        for (let j = 0; j < 16; j++)
          oval(u + 47 * Math.cos(2.4 * j), 161 + 12 * Math.sin(3.6 * j), 3, 1.9, '#ffebba')
      }
    }
  })
  box(o, 0x1c1817, x, 2.88, -6.21, 2.55, 1.46, 0.145)
  mesh(o, new T.PlaneGeometry(2.43, 1.35), new T.MeshBasicMaterial({ map: texture }), x, 2.88, -6.131)
}
export function restaurantCounter(o) {
  box(o, 0x322c29, 0, 3.42, -6.64, 20, 2.51, 0.68)
  box(o, 0xa11520, 0, 4.05, -6.22, 20, 0.65, 0.29)
  sign(o, 'KFC    肯 德 基     ·     安徽工业大学餐厅', 0, 4.06, -6.06, 10, 0.57, '#a11520')
  for (let i = -3; i <= 3; i++) {
    const x = i * 2.69
    menu(o, x, ['香脆汉堡', '炸鸡小食', '肯悦咖啡'][Math.abs(i + 3) % 3], Math.abs(i + 3) % 3)
    box(o, 0x3b3633, x, 1.48, -8, 2.61, 1.53, 0.68)
    for (const h of [1.14, 1.57, 2.02]) {
      box(o, 0x909493, x, h, -7.58, 2.62, 0.07, 0.47)
      for (let j = 0; j <= 5; j++) {
        box(o, j % 2 ? 0xe8cfac : 0xc04b3e, x - 1.03 + j * 0.39, h + 0.144, -7.48, 0.34, 0.22, 0.25)
        box(o, 0xffffeb, x - 1.03 + j * 0.39, h + 0.144, -7.344, 0.086, 0.22, 0.01)
      }
    }
    for (let k = 0; k < 5; k++) cup(o, x - 1 + k * 0.21, 1.06, -6.53, 0xab1b23)
    box(o, 0x1d2124, x + 0.51, 1.27, -6.23, 0.53, 0.39, 0.22).rotation.x = -0.16
    box(o, 0x323838, x + 0.51, 1.29, -6.1, 0.47, 0.32, 0.025).rotation.x = -0.16
    box(o, 0x79b6b7, x + 0.51, 1.28, -6.08, 0.395, 0.218, 0.01).rotation.x = -0.16
    for (let j = -6; j <= 6; j++)
      box(o, j % 2 ? 0xbd8156 : 0x985d39, x + j * 0.205, 0.49, -6.01, 0.19, 0.965, 0.08)
  }
  for (const d of [-1, 1]) {
    sign(o, d === 1 ? '取餐区   PICK UP' : '点餐区   ORDER', d * 4.15, 1.907, -6.14, 3.3, 0.42, '#342622')
    for (const x of [1.96, 5.32, 8.87]) {
      rod(o, 0x282322, [d * x, 4.6, -3.71], [d * x, 3.32, -3.71], 0.023)
      cyl(o, 0xa21e24, d * x, 3.21, -3.71, 0.31, 0.29, 0.11)
      cyl(o, 0xffdfa8, d * x, 3.06, -3.71, 0.28, 0.019)
    }
  }
}
