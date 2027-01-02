import { restaurantCounter, kfcName } from './retail.js'
import * as T from 'three'
import { mesh, group, box, ball, sign, rod, cyl, pi, batch, paint, rand } from './art.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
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
// One plan, in metres, drives furniture, the camera, foot traffic and seated students.
const seatPitch = 0.645,
  rowPitch = 1.21,
  aisle = 1.02
const seatsPerDesk = 4,
  columns = 4,
  rowsDeep = 9
const deskWidth = seatPitch * seatsPerDesk
const banks = Array.from({ length: columns }, (_, i) => (i - (columns - 1) / 2) * (deskWidth + aisle))
const halfWidth = banks.at(-1) + deskWidth / 2 + 1.37
const halfDepth = ((rowsDeep - 1) * rowPitch + 3.32 + 2.58) / 2
const studyRows = Array.from({ length: rowsDeep }, (_, i) => -halfDepth + 3.32 + i * rowPitch)
const seatZ = 0.548
const seatOffsets = Array.from({ length: seatsPerDesk }, (_, i) => (i - (seatsPerDesk - 1) / 2) * seatPitch)
const podiumX = -1.06
export const studyRoom = {
  width: halfWidth * 2,
  depth: halfDepth * 2,
  spawn: [columns % 2 ? (deskWidth + aisle) / 2 : 0, 0, halfDepth - 1.08],
}
export function canStudyAt(x, z) {
  if (Math.abs(x) > halfWidth - 0.4 || Math.abs(z) > halfDepth - 0.36) return false
  if (Math.abs(x - podiumX) < 1.52 && z < -halfDepth + 1.69) return false
  if (z < studyRows[0] - 0.51 || z > studyRows.at(-1) + seatZ + 0.56) return true
  return banks.every((center) => Math.abs(x - center) > deskWidth / 2 + 0.235)
}

function desk(o, x, z, row, col, wooden, readers) {
  const a = group(o, x, 0, z)
  wooden(a, 0, 0.735, 0, deskWidth, 0.042, 0.486)
  box(a, 0x987651, 0, 0.694, 0, deskWidth - 0.03, 0.041, 0.45)
  box(a, 0xb89469, 0, 0.554, -0.205, deskWidth - 0.09, 0.26, 0.028)
  box(a, iron, 0, 0.574, -0.021, deskWidth - 0.083, 0.025, 0.34)
  for (const pivot of [-1, 0, 1]) {
    const u = pivot * (deskWidth / 2 - 0.09)
    box(a, iron, u, 0.369, -0.07, 0.057, 0.71, 0.113)
    box(a, iron, u, 0.032, 0.253, 0.077, 0.062, 0.919)
    box(a, iron, u, 0.231, 0.416, 0.048, 0.42, 0.088)
    box(a, iron, u, 0.446, 0.715, 0.041, 0.824, 0.04).rotation.x = 0.1
  }
  box(a, iron, 0, 0.409, seatZ, deskWidth - 0.096, 0.05, 0.194)
  box(a, iron, 0, 0.551, 0.728, deskWidth - 0.096, 0.036, 0.033)
  for (const [i, u] of seatOffsets.entries()) {
    const seat = group(a, u, 0, seatZ)
    for (const d of [-1, 1]) {
      box(seat, iron, d * 0.183, 0.431, 0, 0.032, 0.046, 0.333)
      box(seat, iron, d * 0.183, 0.61, 0.214, 0.027, 0.296, 0.024).rotation.x = 0.1
    }
    wooden(seat, 0, 0.469, 0, 0.508, 0.039, 0.373)
    wooden(seat, 0, 0.767, 0.187, 0.52, 0.233, 0.045).rotation.x = 0.108
    const key = (row * columns + col) * seatsPerDesk + i
    const occupied = readers.has(key)
    if (!occupied && key % 7 !== 1 && key % 13 !== 3) continue
    const pad = group(a, u, 0.757, 0.035)
    pad.rotation.y = Math.sin(key * 3.372) * 0.166
    if (occupied || key % 2) {
      box(pad, 0x364863, 0, 0.006, 0, 0.366, 0.012, 0.243)
      for (const k of [-1, 1]) {
        box(pad, 0xf6f3e8, 0.09 * k, 0.017, 0, 0.177, 0.012, 0.238).rotation.z = -k * 0.044
        for (let n = 0; n < 8; n++)
          box(pad, 0xbfc1be, 0.09 * k, 0.024, n * 0.024 - 0.074, 0.121, 0.001, 0.002)
      }
      box(pad, 0x313c57, 0.127, 0.032, 0.002, 0.009, 0.011, 0.164).rotation.y = -0.31
    } else {
      box(pad, 0x764d3d, 0, 0.014, 0, 0.202, 0.028, 0.265)
      box(pad, 0xe6ded0, 0, 0.016, 0.003, 0.2, 0.018, 0.267)
      box(pad, 0x476270, 0.04, 0.04, -0.015, 0.183, 0.024, 0.251).rotation.y = 0.14
    }
    if (key % 3 === 1) {
      const bottle = group(pad, -0.239, 0, -0.086)
      cyl(bottle, key % 2 ? 0x598282 : 0xf7eee1, 0, 0.104, 0, 0.038, 0.208)
      cyl(bottle, 0xb9bcb2, 0, 0.206, 0, 0.038, 0.017)
      cyl(bottle, iron, 0, 0.227, 0, 0.036, 0.027)
    }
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
function studyShell(s, o) {
  const { width, depth } = studyRoom
  const wall = 0xe9e8e2
  const { sun } = lighting(s, false)
  sun.position.set(-5, 15, -4)
  sun.intensity = 1.08
  sun.shadow.camera.left = sun.shadow.camera.bottom = -13
  sun.shadow.camera.right = sun.shadow.camera.top = 13
  sun.shadow.camera.updateProjectionMatrix()
  s.add(new T.AmbientLight(0xfff6e9, 0.51))
  const light = new T.PointLight(0xfff8e5, 13, 8)
  light.position.set(0, 3.41, -halfDepth + 1.47)
  s.add(light)
  const tile = laminate(false)
  tile.map.wrapS = tile.map.wrapT = T.RepeatWrapping
  tile.map.repeat.set(width / 5.6, (depth + 3.6) / 5.6)
  box(o, tile, 0, -0.053, 1.8, width, 0.1, depth + 3.6)
  box(o, wall, 0, 1.94, -halfDepth - 0.08, width, 3.88, 0.16)
  box(o, teal, 0, 0.065, -halfDepth + 0.02, width, 0.13, 0.04)
  // A one-sided rear wall lets the follow camera pull back over the rear aisle.
  const rear = paint(1536, 384, (ctx, w, h) => {
    ctx.fillStyle = '#e2e3df'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#4a534f'
    ctx.fillRect(0, h - 14, w, 14)
    for (let i = 0; i < 3; i++) {
      const x = w / 2 + (i - 1) * 246
      ctx.fillStyle = '#998569'
      ctx.fillRect(x - 110, 119, 220, 121)
      ctx.fillStyle = '#30534c'
      ctx.fillRect(x - 106, 123, 212, 113)
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = j === 1 ? '#f6e3b2' : '#e7e3d9'
        ctx.fillRect(x - 93 + j * 50, 147, 39, 59)
        for (let k = 0; k < 9; k++) {
          ctx.fillStyle = k === 0 ? '#984336' : '#868b86'
          ctx.fillRect(x - 89 + j * 50, 155 + k * 5, 30 - ((j + k) % 3) * 3, 1)
        }
      }
    }
  })
  mesh(
    o,
    new T.PlaneGeometry(width, 3.88),
    new T.MeshLambertMaterial({ map: rear }),
    0,
    1.94,
    halfDepth,
  ).rotation.y = pi
  const ceiling = mesh(o, new T.PlaneGeometry(width, depth), wall, 0, 3.88, 0)
  ceiling.rotation.x = pi / 2
  ceiling.castShadow = false
  const windows = Math.max(3, Math.round(depth / 2.76))
  const spacing = (depth - 1.8) / windows
  for (const side of [-1, 1]) {
    const x = side * halfWidth
    box(o, wall, x + side * 0.08, 1.94, 0, 0.16, 3.88, depth)
    box(o, teal, x - side * 0.02, 0.075, 0, 0.044, 0.15, depth)
    box(o, 0xb5b4ac, x - side * 0.07, 3.45, 0, 0.147, 0.065, depth)
    for (let i = 0; i < windows; i++) {
      const z = (i - (windows - 1) / 2) * spacing,
        w = spacing - 0.38
      box(o, teal, x - side * 0.025, 2.115, z, 0.075, 2.19, w)
      box(o, windowGlass, x - side * 0.068, 2.115, z, 0.012, 2.08, w - 0.113)
      box(o, ivory, x - side * 0.089, 2.115, z, 0.062, 2.16, 0.065)
      box(o, ivory, x - side * 0.09, 2.63, z, 0.065, 0.054, w)
      box(o, 0xb9b8ad, x - side * 0.113, 1.006, z, 0.237, 0.076, w + 0.097)
      for (const d of [-1, 1]) {
        const n = 3 + ((i * 3 + d + side + 5) % 4)
        for (let j = 0; j < n; j++) {
          const fold = box(
            o,
            j % 2 ? 0x84979b : 0xa7b6b7,
            x - side * (0.155 + (j % 2) * 0.042),
            2.112,
            z + d * (w / 2 + 0.044 - j * 0.047),
            0.072,
            2.541,
            0.063,
          )
          fold.rotation.y = d * (j % 2 ? -0.34 : 0.34)
        }
      }
    }
  }
  const lamps = new T.MeshBasicMaterial({ color: 0xfffef2 })
  const strips = Math.round(depth / 3.16)
  for (let i = 0; i < strips; i++) {
    const z = ((i - (strips - 1) / 2) * depth) / strips
    for (const x of banks) {
      for (const d of [-1, 1]) box(o, 0x84837b, x + d * 0.68, 3.71, z, 0.018, 0.33, 0.018)
      box(o, 0x94958e, x, 3.52, z, 1.84, 0.095, 0.253)
      for (const d of [-1, 1]) box(o, lamps, x, 3.46, z + 0.064 * d, 1.79, 0.041, 0.063)
    }
    if (i < strips - 1) box(o, 0xd5d4ce, 0, 3.76, z + depth / (2 * strips), width, 0.23, 0.28)
  }
}

export function classRoom() {
  const s = new T.Scene(),
    o = group(s)
  s.background = new T.Color(0xe3e4de)
  studyShell(s, o)
  // Keep the dark double doors and blue eye chart together on the right of the board.
  const entry = group(o, halfWidth - 3.91, 0, -halfDepth + 3.81)
  entry.scale.setScalar(0.704)
  classroomEntry(entry)
  const front = group(o, podiumX, 0, -halfDepth + 5.27)
  front.scale.y = 0.68
  const marker = group(o, podiumX, 0, -halfDepth)
  // Clock hands must remain outside the static instance batch.
  const lectureClock = group(s, podiumX, 3.46, -halfDepth + 0.124)
  cyl(lectureClock, 0x434747, 0, 0, 0, 0.226, 0.064, 0.226, 48).rotation.x = pi / 2
  cyl(lectureClock, 0xf1eee1, 0, 0, 0.033, 0.209, 0.012, 0.209, 48).rotation.x = pi / 2
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    box(
      lectureClock,
      0x213132,
      Math.sin(a) * 0.177,
      Math.cos(a) * 0.177,
      0.042,
      0.009,
      0.032,
      0.004,
    ).rotation.z = -a
  }
  const hour = group(lectureClock),
    minute = group(lectureClock)
  box(hour, iron, 0, 0.048, 0.048, 0.013, 0.121, 0.006)
  box(minute, iron, 0, 0.073, 0.055, 0.008, 0.165, 0.006)
  s.userData.setClock = (t) => {
    hour.rotation.z = (-pi * t) / 360
    minute.rotation.z = (-pi * t) / 30
  }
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
  for (const side of [-1, 1]) {
    box(marker, 0x484a47, side * 4.48, 2.93, 0.175, 0.344, 0.498, 0.313)
    for (let i = 0; i < 11; i++)
      box(marker, 0x262c30, side * 4.48, 2.79 + i * 0.029, 0.338, 0.289, 0.011, 0.015)
    box(marker, 0x95998e, side * 2.1, 3.23, 0.21, 3.89, 0.086, 0.186)
    box(marker, new T.MeshBasicMaterial({ color: 0xfffcdf }), side * 2.1, 3.18, 0.21, 3.73, 0.02, 0.108)
  }
  box(marker, wood, 0, 0.53, 1.02, 2.31, 1.055, 0.756)
  box(marker, 0x75513d, 0, 1.061, 1.02, 2.42, 0.069, 0.809)
  box(marker, 0x5d4635, 0, 0.512, 1.408, 2.21, 0.79, 0.031)
  box(marker, wood, 0, 0.512, 1.433, 2.153, 0.736, 0.021)
  box(marker, iron, -0.47, 1.23, 0.966, 0.548, 0.325, 0.065).rotation.x = 0.27
  box(marker, iron, -0.47, 1.112, 0.976, 0.352, 0.034, 0.244)
  box(marker, 0xe6e1ca, 0.537, 1.122, 0.916, 0.34, 0.053, 0.24).rotation.y = 0.12

  // Use shared geometry for every seat, backrest and top, including their wood grain.
  const pieces = []
  const wooden = (parent, x, y, z, w, h, d) => {
    const p = group(parent, x, y, z)
    p.scale.set(w, h, d)
    pieces.push(p)
    return p
  }
  const readingSeats = []
  const readers = new Set()
  for (let row = 0; row < rowsDeep; row++) {
    for (let col = 0; col < columns; col++) {
      if ((row * 7 + col * 5) % 11 >= 4) continue
      const seat = (row + col * 3 + 1) % seatsPerDesk
      readers.add((row * columns + col) * seatsPerDesk + seat)
      readingSeats.push([
        banks[col] + seatOffsets[seat],
        studyRows[row] + seatZ - 0.067,
        readingSeats.length,
      ])
    }
  }
  for (const [col, x] of banks.entries())
    studyRows.forEach((z, i) => desk(o, x, z, i, col, wooden, readers))
  o.updateMatrixWorld(true)
  const furniture = new T.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.054), wood, pieces.length)
  furniture.castShadow = furniture.receiveShadow = true
  pieces.forEach((piece, i) => {
    furniture.setMatrixAt(i, piece.matrixWorld)
    piece.removeFromParent()
  })
  o.add(furniture)
  softShadows(s, Math.max(studyRoom.width, studyRoom.depth), 0, (shade) => {
    for (const x of banks)
      for (const z of studyRows) {
        shade(x, z + 0.26, deskWidth * 0.76, 0.948, 0.47)
        for (const u of seatOffsets) shade(x + u, z + seatZ, 0.431, 0.527, 0.32)
      }
    shade(podiumX, -halfDepth + 1.02, 1.94, 0.93, 0.5)
  })
  s.userData.readingSeats = readingSeats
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
export function refectory(upper = false, hall = '第六食堂') {
  const chicken = hall === kfcName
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
    box(o, chicken ? 0xa6232d : 0x426860, 5.22 * d, 0.63, 2.54, 0.54, 1.26, 0.61)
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
  if (chicken) restaurantCounter(o)
  else {
    const food = [0xb64721, 0x68823a, 0xbf8133, 0xe2c58e, 0x8d4825]
    const stalls = upper
      ? ['风味面食', '砂锅米线', '铁板炒饭', '自选菜', '盖浇饭', '手工水饺', '饮品']
      : ['早餐面点', '淮南牛肉汤', '家常小炒', '自选快餐', '特色拌饭', '汤面米线', '鲜果饮品']
    sign(
      o,
      hall + (upper ? ' · 二楼' : ' · 一楼'),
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
      box(t, chicken ? 0xba8a60 : upper ? 0xc69c76 : 0xdab788, 0, 0.771, 0, 2.14, 0.038, 0.82)
      if (chicken) {
        for (const d of [-1, 1]) {
          const color = Math.abs(x) > 5 ? 0x8b2925 : 0x46352d
          box(t, 0x352820, 0.72 * d, 0.38, 0, 0.093, 0.76, 0.53)
          box(t, 0x37261c, 0, 0.18, 0.776 * d, 2.08, 0.36, 0.42)
          box(t, color, 0, 0.413, 0.776 * d, 2.16, 0.119, 0.51, 0.048)
          box(t, color, 0, 0.72, 1.02 * d, 2.16, 0.82, 0.134, 0.052).rotation.x = 0.074 * d
          for (let j = -5; j <= 5; j++)
            box(t, 0x271b13, j * 0.182, 0.75, 0.954 * d, 0.009, 0.64, 0.009).rotation.x = 0.074 * d
        }
      } else
        for (const d of [-1, 1]) {
          box(t, steel, 0.74 * d, 0.365, 0, 0.11, 0.73, 0.62)
          box(t, steel, 0.74 * d, 0.077, 0, 0.1, 0.084, 1.78)
          for (const a of [-1, 1]) {
            cyl(t, steel, 0.74 * d, 0.218, 0.72 * a, 0.044, 0.392, 0.044, 8)
            cyl(
              t,
              hall === '第八食堂'
                ? upper
                  ? 0x525f72
                  : 0x648762
                : upper
                  ? 0x995035
                  : z > 1
                    ? 0x437b75
                    : 0xae683a,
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
        if (chicken) {
          box(t, 0x832529, 0.74 * d, 0.811, 0.105, 0.424, 0.031, 0.38)
          for (const [y, c, h] of [
            [0.852, 0xcf8131, 0.052],
            [0.889, 0x74341a, 0.043],
            [0.916, 0x769342, 0.018],
            [0.948, 0xedab54, 0.062],
          ])
            cyl(t, c, 0.74 * d, y, 0.106, 0.089, h, 0.087, 16)
          cyl(t, 0xb11d24, 0.42 * d, 0.89, 0.021, 0.052, 0.2, 0.067, 14)
          cyl(t, 0xf4eadf, 0.42 * d, 1, 0.021, 0.071, 0.023, 0.071, 14)
          continue
        }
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
