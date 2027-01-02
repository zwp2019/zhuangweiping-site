import { hallStops } from './lectureHall.js'
import { sportsStops } from './sportsPark.js'
import { retailStops } from './retail.js'
import { group, box, ball, batch, sign, pi, rod } from './art.js'
import { outdoorSteps } from './stairs.js'

// Labels are on the mapped footprints. Views land on the pavement outside.
export const places = [
  ...retailStops,
  ...sportsStops,
  ...hallStops,
  { label: [99, -480, '凤翔路北门'], view: [125, -443, 0, 0.041] },
  { label: [-284, -32, '研究生食堂'], view: [-281, -7, 0.19, -0.04] },
  { label: [64, -77, '大学生活动中心'], view: [44.8, -34, 0.0077, 0.056] },
  { label: [260, 214, '逸夫楼食街'], view: [235, 232, -1.11, -0.045] },
  { label: [337, 242, '老食堂台阶'], view: [338.39, 256.5, 0.056, 0.018] },
]

// Static bike stands share their coordinates with the collision map.
export const racks = [
  [198, -385],
  [58, -222],
  [153, -264],
  [32, -46],
  [62, -46],
  [324.9, 243.6],
  [349, 242],
  [232.5, 228.1],
  [300.2, 222.9],
]

function facade(scene, x, z, yaw) {
  const o = group(scene, x, 0, z)
  o.rotation.y = yaw
  o.userData.streetDetail = true
  return o
}

// Shop types, colours and terrace heights are illustrative.
const shops = [
  ['早  点', 0x8d3c29, '包子   豆浆   蒸饺'],
  ['面  馆', 0x204f4a, '牛肉面   汤面   拌面'],
  ['小  炒', 0xa04429, '盖浇饭   炒饭   小炒'],
  ['烘  焙', 0x824631, '面包   蛋糕   吐司'],
  ['茶  饮', 0x22645c, '鲜奶茶   柠檬茶'],
  ['水  果', 0x577442, '时令鲜果   果切'],
]
function shopRow(scene, vestibule, x, z, start) {
  const wall = facade(scene, x, z, 0.0606)
  const lift = outdoorSteps(wall, { width: 20, count: 3, tread: 0.38, front: 4.5, rails: false })
  for (let i = 0; i < 3; i++) {
    const [title, tone, menu] = shops[start + i]
    const o = group(wall, (i - 1) * 6.4, lift, 0)
    const bg = '#' + tone.toString(16)
    vestibule(o, 6.1, true, true)
    for (const d of [-1, 1]) {
      box(o, 0x493b32, 3.1 * d, 1.54, 0.66, 0.19, 3.1, 1.05)
      rod(o, 0x484740, [d * 2.84, 2, 1.15], [d * 2.84, 2.49, 2.38], 0.023)
    }
    // Canvas sunshades with a folded edge and metal stays.
    for (let j = -9; j <= 9; j++) {
      const color = j % 3 === 0 ? 0xf2ddb2 : tone
      box(o, color, j * 0.322, 2.61, 1.75, 0.323, 0.046, 1.56).rotation.x = 0.29
      box(o, color, j * 0.322, 2.31, 2.49, 0.323, 0.16, 0.04)
    }
    box(o, tone, 0, 3.19, 0.86, 6.36, 0.83, 1.38)
    sign(o, title, 0, 3.19, 1.556, 3.35, 0.76, bg, '#fff1c8')
    for (const h of [2.8, 3.58]) box(o, 0xead19c, 0, h, 1.56, 6.31, 0.04, 0.05)
    box(o, 0x785339, -1.88, 0.49, 1.21, 2.1, 0.98, 0.49)
    for (let j = -6; j <= 6; j++) box(o, 0xaf8156, -1.88 + j * 0.15, 0.49, 1.47, 0.116, 0.91, 0.035)
    box(o, 0xd9d2bf, -1.88, 1, 1.23, 2.18, 0.064, 0.56)
    sign(o, menu, -1.88, 1.98, 1.11, 2.06, 0.32, '#fdeac3', '#53382b')
    for (let j = 0; j < 10; j++) {
      const c = [0xe9bd6f, 0xc97c40, 0xe69945, 0xc65333, 0x9aaa45][(j + start + i) % 5]
      ball(o, c, -2.74 + 0.187 * j, 1.116, 1.26, 0.087, 0.079, 0.09, true)
    }
    for (const y of [0.49, 1.07, 1.65]) {
      box(o, 0xae835c, 1.95, y, 1.22, 1.72, 0.04, 0.38)
      for (let j = 0; j < 8; j++) {
        const c = [0xa7b790, 0xcf7736, 0xe3b966, 0xc6d8d0][(Math.floor(j / 2) + i) % 4]
        box(o, c, 1.25 + 0.2 * j, y + 0.16, 1.18, 0.14, 0.28, 0.19)
        box(o, 0xe9e0c7, 1.25 + 0.2 * j, y + 0.16, 1.28, 0.14, 0.09, 0.02)
      }
    }
  }
  batch(wall)
}

function porch(o, vestibule, width, count, title) {
  const lift = outdoorSteps(o, { width, count, tread: 0.39, front: 4.14 + (count - 1) * 0.39 })
  const g = group(o, 0, lift, 0)
  const civic = title === '大学生活动中心'
  const trim = civic ? 0x254455 : 0x655647
  const bays = width > 15 ? 3 : 2
  const span = (width - 1.4) / bays
  for (let i = 0; i < bays; i++) vestibule(group(g, (i - (bays - 1) / 2) * span, 0, 0), span - 0.08, !title)
  for (let i = 0; i <= bays; i++) {
    const x = span * (i - bays / 2)
    box(g, 0xd3c9b8, x, 1.62, 0.73, 0.54, 3.24, 1.4)
    box(g, trim, x, 0.32, 0.77, 0.61, 0.64, 1.46)
    rod(g, trim, [x, 2.41, 1.21], [x, 3.21, 3.14], 0.042)
  }
  box(g, 0xd2c8b5, 0, 3.37, 1.67, width + 0.74, 0.35, 3.76)
  box(g, trim, 0, 3.49, 3.53, width + 0.76, 0.88, 0.18)
  box(g, 0xd0b892, 0, 3.91, 3.54, width + 0.92, 0.062, 0.29)
  if (title) sign(g, title, 0, 3.49, 3.63, 9, 0.83, civic ? '#254455' : '#655647')
  else for (let j = -12; j <= 12; j++) box(g, 0xb7aa94, j * 0.71, 3.49, 3.63, 0.033, 0.8, 0.04)
  if (width > 15) {
    for (const d of [-1, 1]) {
      const x = d * (width * 0.5 - 0.94)
      box(g, 0x8b705e, x, 0.29, 1.03, 1.58, 0.58, 0.96)
      box(g, 0xbea88f, x, 0.57, 1.03, 1.67, 0.11, 1.04)
      for (let i = 0; i < 24; i++) {
        const u = x + 0.59 * Math.sin(i * 7.3),
          v = 1.03 + 0.27 * Math.cos(i * 2.3)
        ball(
          g,
          [0x496036, 0x546b37, 0x364e2a][i % 3],
          u,
          0.72 + 0.1 * Math.sin(i),
          v,
          0.24,
          0.25,
          0.24,
          true,
        )
        ball(g, i % 3 ? 0xba4747 : 0xe3a744, u, 0.91 + 0.13 * Math.sin(i), v, 0.074, 0.082, 0.074, true)
      }
    }
  }
  batch(o)
}

export function streetFronts(scene, vestibule) {
  shopRow(scene, vestibule, 249.9, 222.52, 0)
  shopRow(scene, vestibule, 288.6, 220.08, 3)
  porch(facade(scene, 269, 223.58, 0.0606), vestibule, 12, 4, '大学生创业服务中心')
  porch(facade(scene, 337.49, 240.5, 0.056), vestibule, 19, 8)
  porch(facade(scene, 50, -51.59, 0.0077), vestibule, 18, 6, '大学生活动中心')
  const north = facade(scene, 75, -100.47, pi + 0.0073)
  box(north, 0x254455, 0, 3.74, 0.7, 14, 1.24, 1.05)
  sign(north, '大学生活动中心', 0, 3.74, 1.23, 11, 1.2, '#254455')
}
