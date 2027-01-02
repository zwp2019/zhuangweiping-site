import { lectureSurface } from './lectureHall.js'
// All stair dimensions are in metres. Local +Z points down the flight.
import * as T from 'three'
import { box, group, rod, batch, sign, pi } from './art.js'

import { librarySurface } from './library.js'
// AHUT's 2026 fair layout shows two doors on each long side of the dining room.
// Register its schematic proportions to the east dining wing. The exterior stair
// faces G dorms per alumni recollection. Its exact offset is approximate.
export const eightDoors = [
  { x: 87, z: -176.35, yaw: pi + 0.027 },
  { x: 65.95, z: -175.79, yaw: pi + 0.027 },
  { x: 68, z: -117.5, yaw: 0.0298 },
  { x: 94, z: -118.28, yaw: 0.0298 },
]
export const eightStair = { x: 74.5, z: -176.02, yaw: pi + 0.027 }
export const diningWest = { x: 322.53, z: -57, yaw: -pi / 2 }
export const libraryYaw = -Math.atan2(40.09, 126.88)
export const libraryFoot = [
  104.51 + Math.cos(libraryYaw) * 9.35 + Math.sin(libraryYaw) * 17.6,
  136.02 - Math.sin(libraryYaw) * 9.35 + Math.cos(libraryYaw) * 17.6,
  libraryYaw,
  -0.135,
]
export const northGate = { x: 103.32, z: 62.05, yaw: pi - Math.atan2(1.04, 76.42) }
export const diningEast = { x: 392.6, z: -37.42, yaw: pi / 2 }
export function approachGate(gate, distance) {
  return [gate.x + Math.sin(gate.yaw) * distance, gate.z + Math.cos(gate.yaw) * distance, gate.yaw, -0.15]
}
// Keep the camera in front of the projecting glass doors on both elevations.
export function behindPortal(x, z) {
  for (const entry of portals) {
    const dx = x - entry.x,
      dz = z - entry.z
    const depth = dx * entry.s + dz * entry.c
    if (depth > -0.7 && depth < entry.depth && Math.abs(dx * entry.c - dz * entry.s) < entry.half)
      return true
  }
  return false
}
const portals = [
  [northGate, 2.79, 11],
  [diningEast, 1.52, 5],
  [eightStair, 1.52, 5],
  ...eightDoors.map((g) => [g, 1.52, 4]),
  [diningWest, 1.52, 5],
  [{ x: 104.51, z: 136.02, yaw: libraryYaw }, 2.88, 11],
].map(([g, depth, half]) => ({ ...g, depth, half, c: Math.cos(g.yaw), s: Math.sin(g.yaw) }))
const flights = []
function rail(o, x, front, tread, rise, count, back) {
  const end = front - (count - 1) * tread
  const posts = Math.max(1, Math.ceil(((count - 1) * tread) / 1.26))
  for (let i = 0; i <= posts; i++) {
    const k = Math.round((i * (count - 1)) / posts)
    const z = front - k * tread - 0.07,
      y = (k + 1) * rise
    rod(o, 0x606663, [x, y - 0.04, z], [x, y + 0.91, z], 0.031)
    box(o, 0x434945, x, y + 0.015, z, 0.14, 0.035, 0.14)
  }
  for (const h of [0.46, 0.92]) {
    const r = h === 0.92 ? 0.042 : 0.021
    rod(o, 0x787d78, [x, rise + h, front - 0.07], [x, count * rise + h, end - 0.07], r)
    if (back < end - 0.3)
      rod(o, 0x787d78, [x, count * rise + h, end - 0.07], [x, count * rise + h, back], r)
  }
  if (back < end - 0.3) rod(o, 0x606663, [x, count * rise, back], [x, count * rise + 0.92, back], 0.031)
}
function treads(o, width, back, front, count, tread, rise, hollow = false) {
  for (let j = 0; j < count; j++) {
    const nose = front - j * tread,
      depth = j === count - 1 ? nose - back : tread
    const y = (j + 1) * rise,
      h = hollow ? 0.255 : y
    box(o, 0x918e85, 0, y - h * 0.5, nose - depth * 0.5, width, h, depth)
    box(o, 0xc0bdb4, 0, y - 0.017, nose - depth * 0.5 + 0.006, width, 0.034, depth + 0.016)
    box(o, 0x575957, 0, y + 0.002, nose - 0.045, width - 0.08, 0.006, 0.028)
    if (j === 0 || j === count - 1) box(o, 0xc3a16b, 0, y + 0.002, nose - 0.091, width - 0.08, 0.006, 0.033)
  }
}
export function outdoorSteps(
  parent,
  {
    width,
    count,
    front,
    back = 0.38,
    tread = 0.34,
    rise = 0.15,
    rails = true,
    library = false,
    parapet = false,
  },
) {
  const o = group(parent)
  o.updateWorldMatrix(true, false)
  const e = o.matrixWorld.elements,
    x = e[12],
    z = e[14],
    c = e[0],
    s = e[8]
  const bars = library ? [-10.63, -6.15, 6.15, 10.63] : rails ? [-width / 2 + 0.15, width / 2 - 0.15] : []
  flights.push({ x, z, c, s, half: width / 2, back, front, count, tread, rise, bars, library, parapet })
  treads(o, width, back, front, count, tread, rise)
  if (parapet) {
    for (const u of bars) {
      for (let i = 0; i < count; i++) {
        const edge = front - i * tread
        const depth = i === count - 1 ? edge - back : tread
        const h = (i + 1) * rise + 0.79
        box(o, 0xafa99c, u, h / 2, edge - depth / 2, 0.42, h, depth)
        box(o, 0xe1dacc, u, h, edge - depth / 2, 0.49, 0.11, depth)
      }
      rail(o, u, front, tread, rise, count, back)
    }
  } else
    for (const u of bars)
      rail(o, u, front, tread, rise, count, library ? 4.52 : front - (count - 1) * tread)
  return rise * count
}
// One spatial query is shared by stepping, bicycle collision and foot placement.
export function stairSurface(x, z, previous = 0) {
  const hall = lectureSurface(x, z, previous)
  if (hall) return hall
  const room = librarySurface(x, z)
  if (room) return room
  for (const f of flights) {
    const dx = x - f.x,
      dz = z - f.z
    if (Math.abs(dx) > f.half + f.front || Math.abs(dz) > f.half + f.front) continue
    const v = dx * f.s + dz * f.c
    if (v < f.back || v >= f.front) continue
    const u = dx * f.c - dz * f.s
    if (Math.abs(u) > f.half) continue
    const index = Math.min(f.count, 1 + Math.floor((f.front - v) / f.tread))
    const fixedObstacle = f.library
      ? v < 3.08 || (v >= 4.3 && (Math.abs(u) < 6.32 || Math.abs(u) > 10.76))
      : v < (f.parapet ? 2.63 : 1.6)
    return {
      height: index * f.rise,
      blocked:
        fixedObstacle ||
        ((!f.library || v > 4.41) && f.bars.some((b) => Math.abs(u - b) < (f.parapet ? 0.49 : 0.18))),
    }
  }
  return null
}
export function elevation(x, z) {
  return stairSurface(x, z)?.height ?? 0
}

const halfFloor = 1.8,
  count = 10,
  rise = halfFloor / count,
  tread = 0.35,
  end = (count * tread) / 2
export const stairwellTop = 6 * halfFloor
// Use the last supporting height to distinguish stacked landings at the same X/Z.
export function stairwellHeight(x, z, previous) {
  if (Math.abs(x) > 2.43 || Math.abs(z) > 4.22) return null
  const landing = z >= end || z <= -end
  if (Math.abs(x) < 0.31 && Math.abs(z) < end + 0.22) return null
  let y
  if (landing) {
    const odd = z < 0 ? 1 : 0
    y = (2 * Math.round((previous / halfFloor - odd) / 2) + odd) * halfFloor
  } else {
    const left = x < 0
    const n = Math.ceil((end + (left ? -z : z)) / tread)
    const local = (left ? 0 : halfFloor) + Math.min(count, n) * rise
    const floor = Math.round((previous - local) / (halfFloor * 2))
    if (floor < 0 || floor > 2) return null
    y = floor * halfFloor * 2 + local
  }
  return Math.abs(previous - y) < 0.19 && y >= 0 && y <= stairwellTop + 0.001 ? y : null
}
export function stairwell() {
  const scene = new T.Scene(),
    o = group(scene)
  scene.background = new T.Color(0xb1c6d4)
  scene.add(new T.HemisphereLight(0xf4f7ff, 0xe5d6be, 1.77))
  const sun = new T.DirectionalLight(0xfff0d4, 1.48)
  sun.position.set(2, 6, -3)
  scene.add(sun)
  const wall = 0xe1dfd5,
    trim = 0x65817e,
    slab = 0xa8a69c
  for (const side of [-1, 1]) {
    box(o, wall, side * 2.81, 7.25, 0, 0.2, 14.9, 9.48)
    box(o, wall, 0, 7.25, side * 4.7, 5.72, 14.9, 0.2)
  }
  for (let i = 0; i <= 6; i++) {
    const y = i * halfFloor,
      odd = i % 2 === 1,
      d = odd ? -1 : 1,
      z = d * (end + 4.6) * 0.5
    box(o, slab, 0, y - 0.106, z, 5.51, 0.212, 4.6 - end + 0.01)
    for (let j = -3; j <= 3; j++) box(o, 0x777a76, j * 0.725, y + 0.002, z, 0.009, 0.003, 2.82)
    for (let j = 0; j < 4; j++) box(o, 0x777a76, 0, y + 0.002, d * (end + j * 0.72), 5.41, 0.003, 0.01)
    for (let k of [-1, 1]) {
      box(o, trim, k * 2.693, y + 0.5, z, 0.04, 1, 2.84)
      box(o, 0x424c49, k * 2.67, y + 0.072, z, 0.05, 0.144, 2.84)
    }
    box(o, trim, 0, y + 0.5, 4.575 * d, 5.42, 1, 0.06)
    box(o, 0x565c5a, 0, y + 0.07, 4.53 * d, 5.4, 0.14, 0.08)
    box(o, 0xfffbeb, 0, y + 3.24, z, 1.1, 0.053, 0.24)
    if (odd) {
      box(o, 0x526463, 0, y + 1.79, -4.52, 3.72, 1.93, 0.19)
      for (let j = -1; j <= 1; j++) box(o, 0xcee2ea, j * 1.2, y + 1.79, -4.41, 1.15, 1.79, 0.08)
      box(o, 0x566865, 0, y + 2.23, -4.34, 3.68, 0.062, 0.085)
      box(o, 0xece5cf, 0, y + 0.82, -4.37, 3.95, 0.086, 0.46)
      sign(o, '↑  ' + (i + 3) / 2 + 'F    →', 0, y + 1.49, -4.31, 1.49, 0.42, '#214e53', '#fff9e7')
    } else {
      const floor = i / 2 + 1
      box(o, 0x434c4f, 0, y + 1.22, 4.49, 2.32, 2.45, 0.19)
      for (const j of [-1, 1]) {
        box(o, 0x85674d, j * 0.548, y + 1.17, 4.38, 1.077, 2.34, 0.06)
        box(o, 0x38494a, j * 0.548, y + 1.57, 4.33, 0.73, 0.81, 0.064)
        box(o, 0xc9c9bd, j * 0.135, y + 1.04, 4.27, 0.041, 0.51, 0.064)
      }
      sign(o, floor + 'F', 1.85, y + 1.63, 4.38, 0.93, 0.76, '#285054', '#f4edda').rotation.y = pi
      sign(
        o,
        i === 0 ? '一层  ·  校园出口' : i === 6 ? '四层  ·  自习室' : floor + ' 层  ·  数理楼',
        0,
        y + 2.66,
        4.42,
        2.78,
        0.39,
        '#285054',
        '#fff9e7',
      ).rotation.y = pi
    }
    if (i === 6) break
    const flight = group(o, -d * 1.39, y, 0)
    flight.rotation.y = odd ? pi : 0
    treads(flight, 2.57, -end, end, count, tread, rise, true)
    for (const side of [-1, 1]) {
      rail(flight, side * 1.17, end, tread, rise, count, -end)
      box(
        flight,
        trim,
        side * 1.3,
        halfFloor * 0.5,
        0.06,
        0.045,
        0.32,
        Math.hypot(2 * end, halfFloor),
      ).rotation.x = Math.atan(rise / tread)
    }
  }
  box(o, 0xbebeba, 1.39, 0.16, 0, 2.56, 0.32, 3.51)
  box(o, trim, 1.39, 0.53, 1.68, 2.57, 1.04, 0.14)
  box(o, trim, 0.15, 0.53, 0, 0.11, 1.04, 3.35)
  // Guard the open edge of the last landing.
  for (let j = 0; j <= 5; j++)
    box(o, 0x535f60, -0.13 - j * 0.5, stairwellTop + 0.49, 1.84, 0.05, 0.98, 0.05)
  for (let j = 0; j < 3; j++)
    box(o, 0x535f60, -1.38, stairwellTop + 0.32 + j * 0.33, 1.84, 2.54, 0.054, 0.054)
  box(o, wall, 0, 14.31, 0, 5.5, 0.18, 9.4)
  batch(o)
  return scene
}
