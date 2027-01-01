import * as T from 'three'
import { group, box, ball, sign, rod, cyl, pi, batch, paint, rand } from './art.js'
import { lighting } from './campus.js'
function laminate(wood) {
  const map = paint(512, 512, (ctx, w, h) => {
    ctx.fillStyle = wood ? '#967856' : '#aaa598'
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
  iron = 0x444949
function shell(night) {
  const s = new T.Scene()
  s.background = new T.Color(night ? 0x242953 : 0x8dd9eb)
  const o = group(s)
  lighting(s, false)
  box(o, laminate(false), 0, -0.095, 0, 11.32, 0.18, 11.25)
  for (const side of [-1, 1]) {
    box(o, ivory, side * 5.6, 6.9, 0, 0.25, 3.3, 14)
    box(o, ivory, side * 5.6, 2.65, 6.24, 0.25, 5.3, 1.53)
    box(o, 0x474645, side * 5.38, 0.12, 0, 0.14, 0.25, 11)
    box(o, 0x999787, side * 5.37, 4.56, 0, 0.13, 0.092, 11)
  }
  box(o, ivory, 0, 6.9, -5.55, 11.5, 3.3, 0.23)
  for (let i of [-1, 1]) {
    box(o, ivory, i * 5.6, 2.65, 0, 0.25, 5.3, 11)
    box(o, 0x898f85, i * 5.46, 1, 0, 0.05, 2, 11)
    box(o, teal, i * 5.38, 2, 0, 0.13, 0.14, 11)
  }
  box(o, ivory, 0, 2.65, -5.55, 11.5, 5.3, 0.23)
  box(o, 0x898f85, 0, 0.96, -5.4, 11, 1.94, 0.15)
  box(o, teal, 0, 1.98, -5.32, 11, 0.12, 0.15)
  box(o, teal, 0, 5.29, -5.55, 11.5, 0.12, 0.28)
  return { s, o }
}
function desk(o, x, z, c) {
  const a = group(o, x, 0, z)
  box(a, wood, 0, 1.02, 0, 2.18, 0.15, 1.04, 0.06)
  for (let i of [-1, 1]) {
    box(a, iron, 0.91 * i, 0.52, 0, 0.082, 0.99, 0.82)
    box(a, iron, 0.446 * i, 0.375, 0.97, 0.083, 0.74, 0.76)
  }
  box(a, c, 0, 0.73, 1, 1.18, 0.16, 0.91, 0.075)
  box(a, c, 0, 1.23, 1.41, 1.15, 0.66, 0.1, 0.042)
  box(a, ivory, 0.15, 1.12, 0.08, 0.73, 0.049, 0.54)
  box(a, 0x4165a1, 0.27, 1.16, 0.12, 0.048, 0.04, 0.44).rotation.y = -0.3
}
export function dorm() {
  const { s, o } = shell(false)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const a = group(o, 4.38 * i, 0, 2.32 * j)
      a.rotation.y = (-i * pi) / 2
      const c = [0x536278, 0x485846, 0x777861, 0x5f6668][i + 1 + (j + 1) / 2]
      for (let x of [-1.87, 1.87]) for (let z of [-0.9, 0.9]) box(a, iron, x, 1.66, z, 0.088, 3.36, 0.088)
      box(a, ivory, 0, 2.87, 0, 3.91, 0.17, 1.97)
      box(a, c, 0, 3.07, 0, 3.86, 0.26, 1.91, 0.106)
      box(a, ivory, -1.43, 3.28, 0, 0.68, 0.24, 1.45, 0.116)
      box(a, c, 0.644, 3.31, 0, 2.4, 0.34, 1.86, 0.12)
      box(a, ivory, -0.4, 3.5, 0, 0.28, 0.04, 1.79)
      box(a, iron, -0.52, 3.6, 0.93, 2.8, 0.08, 0.08)
      for (let k = -1; k <= 1; k++) box(a, iron, k + 0.01 - 0.46, 3.35, 0.93, 0.06, 0.53, 0.061)
      box(a, wood, -1.34, 1.34, -0.23, 0.95, 2.66, 1.32)
      box(a, 0xa66a42, -1.34, 1.3, 0.444, 0.047, 2.51, 0.07)
      desk(a, 0.29, -0.25, c)
      for (let j = 0; j < 2; j++) box(a, iron, -1.34 + (j - 0.5) * 0.18, 1.42, 0.477, 0.038, 0.34, 0.04)
      box(a, 0x222527, 0.26, 1.145, 0.068, 0.94, 0.045, 0.29)
      cyl(a, 0x948b7a, 0.99, 1.33, -0.26, 0.091, 0.46)
      cyl(a, iron, 0.99, 1.58, -0.26, 0.092, 0.06)
      for (let k = 0; k < 3; k++) box(a, ivory, -0.68 + k * 0.19, 2.58, -0.501, 0.139, 0.066, 0.011)
      box(a, iron, 0.21, 1.56, -0.61, 1.24, 0.85, 0.086)
      box(a, 0x181d21, 0.21, 1.56, -0.554, 1.12, 0.72, 0.024)
      for (let k = 0; k < 5; k++)
        box(a, k % 2 ? c : 0xc1b9a3, -0.67 + k * 0.19, 2.47, -0.7, 0.162, 0.44, 0.39)
      box(a, wood, 0.013, 2.212, -0.69, 1.92, 0.08, 0.5)
      for (let k = 0; k < 7; k++) box(a, iron, 1.51, 0.42 * k + 0.32, 0.93, 0.76, 0.065, 0.079)
      box(a, iron, 1.14, 1.45, 0.93, 0.067, 2.9, 0.068)
    }
  box(o, teal, -2.91, 3.52, -5.24, 4.3, 2.71, 0.1)
  for (let i of [-1, 1]) {
    box(o, 0x93a3a8, -2.91 + i * 1.028, 3.51, -5.15, 1.957, 2.5, 0.1)
    for (let k = 0; k < 6; k++)
      box(o, 0x646c69, -2.91 + i * (1.65 + 0.09 * k), 3.52, -5.01 + 0.035 * (k % 2), 0.102, 2.84, 0.062)
    box(o, teal, -2.91 + i * 1.028, 4.14, -5.075, 1.96, 0.07, 0.079)
  }
  box(o, 0x74766e, -2.57, 0.63, -4.834, 3.51, 1.26, 1.15)
  for (let i of [-3.38, -1.7]) {
    box(o, ivory, i, 1.287, -4.76, 1.69, 0.22, 1.19, 0.09)
    box(o, 0x838d89, i, 1.394, -4.69, 1.25, 0.04, 0.71, 0.012)
    rod(o, iron, [i, 1.34, -5.13], [i, 1.94, -5.13], 0.056)
    rod(o, iron, [i, 1.94, -5.13], [i, 1.94, -4.72], 0.056)
  }

  cyl(o, 0x8d4336, -2.55, 1.57, -4.88, 0.12, 0.37)
  box(o, ivory, -2.56, 1.83, -4.9, 0.04, 0.49, 0.04).rotation.z = -0.13
  box(o, teal, 0, 1.88, -5.19, 2, 3.8, 0.18)
  box(o, wood, 0, 1.78, -5.05, 1.76, 3.49, 0.14)
  ball(o, 0x8f7e58, 0.62, 1.56, -4.92, 0.119)
  sign(o, 'K1', 0, 2.51, -4.95, 0.6, 0.36, '#313b43')
  box(o, 0x564637, 2.78, 1.96, -4.826, 3.14, 3.92, 1.25)
  for (let j of [-1, 1]) {
    box(o, wood, 2.78 + 0.75 * j, 1.98, -4.17, 1.44, 3.71, 0.1)
    box(o, teal, 2.78 + 0.19 * j, 1.77, -4.06, 0.08, 0.49, 0.12)
  }

  batch(o)
  const quilt = group(s, -4.38, 3.95, 3.09)
  box(quilt, 0x505b49, 0, -0.23, 0, 1.52, 0.57, 1.51, 0.22)
  box(quilt, 0x979783, 0, 0.035, -0.51, 1.23, 0.044, 0.14, 0.022)
  s.userData.quilt = quilt
  const clock = group(s, -3.78, 3.79, 4.03)
  clock.scale.setScalar(0.62)
  clock.position.y = 3.75
  clock.rotation.y = 0.68
  cyl(clock, 0x6c2823, 0, 0, 0, 0.299, 0.2).rotation.x = Math.PI * 0.5
  cyl(clock, ivory, 0, 0, 0.11, 0.246, 0.03).rotation.x = Math.PI * 0.5
  for (let d of [-1, 1]) {
    ball(clock, 0x676359, 0.21 * d, 0.24, 0, 0.13, 0.094, 0.1)
    rod(clock, iron, [0.16 * d, -0.18, 0], [0.21 * d, -0.35, 0], 0.03)
  }
  rod(clock, iron, [0, 0, 0.136], [0, -0.192, 0.136], 0.016)
  rod(clock, iron, [0, 0, 0.136], [-0.08, -0.113, 0.136], 0.018)
  return s
}
export function classRoom() {
  const { s, o } = shell(true)
  box(o, wood, 0, 3.05, -5.136, 8, 3.03, 0.2)
  sign(o, '数理楼  ·  四楼自习室', 0, 3.05, -5.01, 7.74, 2.77, '#233b34')
  box(o, wood, 0, 0.81, -3.96, 3.54, 1.59, 1.16)
  box(o, 0x975633, 0, 1.6, -3.96, 3.65, 0.12, 1.23)
  for (let k of [-1, 1])
    for (let i of [-2.93, 0.1, 3.14]) {
      desk(o, k * 2.89, i, 0x785c44)
      box(o, teal, k * 5.41, 3.49, i, 0.125, 2.28, 2.44)
      box(o, 0x1a2336, k * 5.31, 3.49, i, 0.1, 2.08, 2.23)
      box(o, ivory, k * 5.22, 3.49, i, 0.09, 2.14, 0.09)
    }
  batch(o)
  return s
}
