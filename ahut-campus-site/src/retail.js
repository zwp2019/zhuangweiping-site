// Relative locations checked on Amap. These are fitted to the existing
// OSM walls, not surveyed door coordinates. Local +Z points outdoors.
import { group, box, ball, rod, cyl, sign, pi, batch, mesh, paint } from './art.js'
import * as T from 'three'
import { outdoorSteps, approachGate } from './stairs.js'
import geo from './geo.json'

// North to south along the outer arc. Use the two neighbouring wall bays
// to orient each shop, including the projecting wing south of corner 25.
const hall = geo.houses.find(([name]) => name === '东区阶梯教室')[2]
export const lectureStores = [
  ['阶梯教室104打印店', 14, 6.2, 0x236081, 'print'],
  ['库迪咖啡', 19, 7.8, 0xb32329, 'coffee'],
  ['绝世造型', 22, 6.4, 0x302d2c, 'salon'],
  ['阶教103菜鸟驿站', 27, 8.4, 0x1c5bb7, 'post'],
  ['靓视光学', 29, 6.8, 0x176567, 'optics'],
].map(([name, i, width, tone, kind]) => {
  const [x, z] = hall[i]
  const [ax, az] = hall[i - 1], [bx, bz] = hall[i + 1]
  return [name, x, z, Math.atan2(bz - az, ax - bx), width, tone, kind]
})
// Tie the footway back to the existing loop road at both ends.
export const lectureWalk = [
  [552.14, 182.43], [541, 192], [550, 204], [556, 216], [559, 227],
  [560, 239], [559, 251], [562, 262], [559, 270], [553, 280], [550.46, 295.97],
]

export const kfc = { x: 54.2, z: -187.19, yaw: pi + 0.013 }
export const kfcName = '肯德基 · 八餐厅101'
export const retailStops = [
  { label: [180, -426, '家乐园'], view: [178, -380, -0.32, 0.02] },
  { label: [139, -456, '北门外卖柜'], view: [140.2, -439, -0.18, 0.052] },
  { label: [391, 23, '艾薇造型'], view: [379, -10, -0.26, 0.025] },
  { label: [576, 228, '阶教商铺'], view: [555.9, 278.2, 0.77, -0.013] },
  { label: [148, 247, '顺丰速运'], view: [147, 238, pi + 0.29, -0.02] },
  { label: [309, -80, '百味卤菜'], view: [305, -70, -0.27, -0.02] },
  { label: [125, -298, 'H 区商铺'], view: [132, -279, -pi / 2, 0.016] },
  { label: [47, -181, '肯德基'], view: [...approachGate(kfc, 16.5).slice(0, 3), 0.015] },
  { label: [362, -15, '六食堂商铺'], view: [352, -7, -0.07, 0.015] },
  { label: [289, -229, '九食堂'], view: [300, -221, 0.52, 0.01] },
]
export const stores = [
  ...lectureStores,
  ['家乐园', 182, -390.56, 0.002, 10.6, 0x287853, 'grocery'],
  ['艾薇造型', 382.47, -21.43, -0.002, 6.7, 0x44333b, 'salon'],
  ['顺丰速运', 151, 250.04, pi, 10.4, 0x303338, 'post'],
  ['百味卤菜', 309.5, -82.74, 0, 8.8, 0x922d20, 'rice'],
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
  if (Math.abs(x - 182) < 7 && z > -391 && z < -379) return '家乐园'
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
const rim = new T.TorusGeometry(0.041, 0.006, 5, 16)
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
  if (kind === 'print') {
    box(o, 0xe0e1da, x - 0.21, 1.29, z, 0.72, 0.43, 0.49)
    box(o, 0x323c43, x - 0.21, 1.42, z + 0.246, 0.65, 0.13, 0.03)
    box(o, 0x424d53, x - 0.21, 1.53, z, 0.74, 0.055, 0.5)
    box(o, 0xd7d7d2, x - 0.21, 1.59, z, 0.72, 0.07, 0.48)
    box(o, 0x97cfde, x + 0.028, 1.42, z + 0.264, 0.107, 0.065, 0.01)
    box(o, 0xf5f3ea, x - 0.27, 1.36, z + 0.29, 0.31, 0.016, 0.23)
    for (let i = 0; i < 4; i++) {
      box(o, i % 2 ? 0xe2b876 : tone, x + 0.43, 1.094 + i * 0.071, z, 0.356, 0.024, 0.4)
      box(o, 0xf8f6ee, x + 0.43, 1.129 + i * 0.071, z, 0.34, 0.048, 0.39)
    }
  } else if (kind === 'optics') {
    box(o, 0xece8dc, x, 1.48, z - 0.12, 1.33, 0.81, 0.05)
    for (let row = 0; row < 3; row++) {
      const y = 1.17 + row * 0.25
      box(o, 0xb6c9c8, x, y, z, 1.35, 0.028, 0.26)
      for (let i = -2; i <= 2; i++) {
        const u = x + i * 0.257
        const frame = [0x202328, 0x874732, 0x2a4764][(i + 2 + row) % 3]
        for (const side of [-1, 1]) {
          mesh(o, rim, frame, u + side * 0.053, y + 0.046, z + 0.104).scale.y = 0.76
          box(o, frame, u + side * 0.091, y + 0.054, z + 0.026, 0.01, 0.012, 0.16)
        }
        box(o, frame, u, y + 0.05, z + 0.104, 0.033, 0.009, 0.01)
      }
    }
  } else if (fruit || kind === 'grocery') {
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

const fascia = {
  肯德基: 'KFC  肯德基',
  瑞幸咖啡: 'luckin coffee   瑞幸咖啡',
  肯悦咖啡: 'KCOFFEE   肯悦咖啡',
  库迪咖啡: 'COTTI COFFEE   库迪咖啡',
  阶梯教室104打印店: '阶教 104   打印店',
  阶教103菜鸟驿站: '菜鸟驿站   阶教 103',
}
// Estimated window lettering and service counters, distinct from the map names.
const windowText = {
  家乐园: ['食品 · 饮料', '日用百货'],
  艾薇造型: ['剪发 · 造型', 'HAIR STUDIO'],
  阶梯教室104打印店: ['彩印 · 复印', '装订 · 扫描'],
  库迪咖啡: ['点单  ORDER', '取餐  PICK UP'],
  绝世造型: ['剪发 · 造型', 'HAIR STUDIO'],
  阶教103菜鸟驿站: ['取件区', '寄件区'],
  靓视光学: ['验光配镜', '镜架展示'],
}
// One parallax backdrop per shop, shared across its glass panels.
function shopWall(kind, bg) {
  return paint(768, 384, (c, w, h) => {
    const rect = (color, x, y, a, b) => {
      c.fillStyle = color
      c.fillRect(x, y, a, b)
    }
    const shadow = c.createLinearGradient(0, 0, 0, h)
    shadow.addColorStop(0, '#24191099')
    shadow.addColorStop(0.28, '#271a1000')
    shadow.addColorStop(0.78, '#24191024')
    shadow.addColorStop(1, '#1f1c19a0')
    rect(kind === 'salon' ? '#855942' : '#e7ded1', 0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      const x = 192 * i
      rect(bg, x + 4, 40, 184, 310)
      if (kind === 'salon') {
        rect('#ffe7bd', x + 20, 54, 152, 195)
        rect('#899697', x + 27, 60, 138, 188)
        rect('#443833', x + 3, 247, 186, 13)
        rect('#171719', x + 49, 207, 94, 89)
        rect('#7b7873', x + 87, 296, 18, 66)
      } else if (kind === 'coffee') {
        rect('#2c211e', x + 8, 44, 176, 156)
        rect('#fff0c7', x + 20, 63, 78, 10)
        for (let j = 0; j < 7; j++) {
          rect('#d8caba', x + 20, 90 + 14 * j, 62 + ((j * 27 + i * 14) % 54), 4)
          rect('#eedcc0', x + 152, 90 + 14 * j, 18, 4)
        }
        rect('#dbc099', x, 200, 192, 54)
        for (let j = 0; j < 6; j++) rect(j % 2 ? '#6b4531' : '#8d2923', x + 16 + j * 28, 223, 17, 31)
        rect('#33221f', x, 254, 192, 10)
      } else {
        for (let j = 0; j < 5; j++) {
          const y = 47 + j * 60
          rect(kind === 'optics' ? '#fff8e6' : '#4a433d', x + 8, y, 176, 55)
          for (let k = 0; k < 3; k++) {
            const u = x + 11 + k * 58
            if (kind === 'optics') {
              c.strokeStyle = '#372f2d'
              c.lineWidth = 3
              c.beginPath()
              for (const d of [13, 36]) {
                c.moveTo(u + d + 10, y + 31)
                c.ellipse(u + d, y + 31, 10, 8, 0, 0, 2 * pi)
              }
              c.stroke()
              rect('#372f2d', u + 22, y + 30, 5, 3)
            } else {
              const size = 27 + (i * 17 + j * 11 + k * 9) % 26
              rect(kind === 'post' ? '#cf9d69' : '#d1d4cf', u, y + 55 - size, 52, size)
              rect(kind === 'post' ? '#fff5dd' : bg, u + 4, y + 61 - size, 20, 12)
            }
          }
        }
      }
    }
    rect(shadow, 0, 0, w, h)
    for (let i = 0; i < 4; i++) rect('#fff3cf', 41 + 192 * i, 29, 110, 5)
  })
}
function shopWindows(o, name, w, bg, kind) {
  for (const [i, label] of windowText[name].entries()) {
    const x = (i ? 1 : -1) * (w > 8 ? w / 3 : w / 2 - 0.95)
    sign(o, label, x, 2.65, 1.07, 1.49, 0.31, bg, '#fffdfa')
    if (kind === 'post') {
      for (const y of [1.06, 1.31, 1.56, 1.81]) box(o, 0x405364, x, y, 1.26, 1.39, 0.03, 0.42)
      for (const side of [-1, 1]) box(o, 0x405364, x + side * 0.68, 1.45, 1.46, 0.04, 0.83, 0.04)
    }
  }
  if (kind === 'coffee') {
    const x = 1.91
    box(o, 0x292827, x, 0.53, 1.26, 0.84, 1.05, 0.47)
    box(o, 0xe9e1cf, x, 1.35, 1.26, 0.8, 0.6, 0.43)
    box(o, 0x363436, x, 1.35, 1.48, 0.74, 0.4, 0.03)
    for (const side of [-1, 1]) {
      cyl(o, 0x796052, x + side * 0.186, 1.76, 1.25, 0.103, 0.22, 0.15)
      cyl(o, 0x242629, x + side * 0.186, 1.88, 1.25, 0.16, 0.035)
      cup(o, x + side * 0.186, 1.14, 1.54, 0xb32329)
    }
  }
  if (kind === 'salon') {
    const x = w / 2 - 0.15
    const stripes = paint(128, 256, (c) => {
      c.fillStyle = '#f6f2de'
      c.fillRect(0, 0, 128, 256)
      c.transform(1, -0.5, 0, 1, 0, 0)
      for (let k = 0; k < 10; k++) {
        c.fillStyle = k % 2 ? '#b62634' : '#1754a0'
        c.fillRect(0, 32 * k, 128, 18)
      }
    })
    cyl(o, new T.MeshBasicMaterial({ map: stripes }), x, 1.8, 1.57, 0.116, 1.12)
    for (const y of [1.22, 2.38]) {
      cyl(o, 0xbcb9aa, x, y, 1.57, 0.141, 0.086)
      box(o, 0x383737, x, y, 1.42, 0.1, 0.072, 0.3)
    }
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
    const backdrop = windowText[name] ? shopWall(kind, bg) : undefined
    const n = w > 8 ? 3 : 1
    for (let j = 0; j < n; j++) {
      const u = ((j - (n - 1) / 2) * w) / n
      vestibule(group(raised, u, 0, 0), w / n - 0.15, true, true, backdrop)
      if (n > 1 && j !== 1) counterGoods(raised, u, 1.26, kind, tone)
    }
    for (const d of [-1, 1]) {
      box(raised, 0x373531, d * (w * 0.5 - 0.11), 1.62, 0.66, 0.23, 3.24, 1.28)
      box(raised, tone, d * (w * 0.5 - 0.11), 1.6, 1.32, 0.135, 3.2, 0.06)
      rod(raised, 0x484743, [d * (w * 0.5 - 0.3), 2.56, 1.1], [d * (w * 0.5 - 0.3), 3.13, 2.04], 0.027)
      if (n === 1) counterGoods(raised, d * (w * 0.5 - 0.95), 1.26, kind, tone)
    }
    box(raised, 0x332f2c, 0, 3.15, 1.02, w + 0.09, 0.21, 2.4)
    const face = backdrop ? 2.16 : 1.59
    box(raised, tone, 0, 3.65, face / 2 + 0.045, w, 0.95, face - 0.1)
    box(raised, 0xeae1ce, 0, 3.21, face + 0.02, w, 0.045, 0.045)
    const text = fascia[name] ?? name
    if (windowText[name]) shopWindows(raised, name, w, bg, kind)
    sign(raised, text, 0, 3.66, face, Math.min(w - 0.36, anchor ? 6.1 : 8), 0.86, bg, '#fffdf6')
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
