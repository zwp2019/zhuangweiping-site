import * as T from 'three'
import { group, box, mesh, ball, batch, pi, rand, paint } from './art.js'

// OSM way 1231062132, four mapped vertices projected in campus coordinates.
const x = -31.1625,
  z = 198.86875,
  yaw = -Math.atan2(8.138, 0.607),
  c = Math.cos(yaw),
  s = Math.sin(yaw)
const point = (u, v) => [x + c * u + s * v, z - s * u + c * v]
export const photoStop = ['I ♥ AHUT', ...point(-6.74, 7.7), yaw - 0.222, 0.068]
export const portraitPhoto = (first) => [...point(0, 11.84), yaw, first ? 0.066 : 0.335]
export const signLocation = [x, z, 'I ♥ AHUT']
export const clearing = (a, b) => a > -40.5 && a < -19 && b > 189 && b < 210
export function deckHeight(a, b) {
  const u = (a - x) * c - (b - z) * s,
    v = (a - x) * s + (b - z) * c
  if (u > -10.08 && u < 13.02 && v >= -8.56 && v < -4.87) return 0.17
  if (u > 4.625 && u < 7.275 && v >= -4.87 && v < 6.87) return 0.054
  return 0
}
export function markWaterfront(ctx, collision) {
  ctx.save()
  ctx.translate(x, z)
  ctx.rotate(-yaw)
  if (collision) {
    ctx.fillStyle = 'white'
    ctx.fillRect(-10, -8.4, 23, 9.1)
    ctx.fillStyle = 'black'
    ctx.fillRect(-4.22, -0.57, 8.44, 1.16)
    ctx.fillRect(-10, -4.69, 14.52, 1.18)
    ctx.fillRect(7.36, -4.69, 5.7, 1.18)
  } else {
    ctx.fillStyle = '#9bc659'
    ctx.fillRect(-10, -7.3, 23, 11.9)
    ctx.fillStyle = '#eee5cf'
    ctx.fillRect(4.61, -6.64, 2.68, 13.66)
  }
  ctx.restore()
}
function outline(points) {
  const sh = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  sh.closePath()
  return sh
}
export function landmark(scene, plants) {
  const o = group(scene, x, 0, z)
  o.rotation.y = yaw
  const ivory = new T.MeshStandardMaterial({
    color: 0xf8f5ee,
    metalness: 0.1,
    roughness: 0.41,
    emissive: 0xfff1dc,
    emissiveIntensity: 0.025,
  })
  const red = new T.MeshStandardMaterial({
    color: 0xd50b32,
    roughness: 0.32,
    emissive: 0xfe0621,
    emissiveIntensity: 0.04,
  })
  function extrude(shape, x, mat = ivory) {
    const g = new T.ExtrudeGeometry(shape, {
      depth: 0.38,
      bevelSize: 0.024,
      bevelThickness: 0.023,
      bevelSegments: 3,
      curveSegments: 24,
    })
    mesh(o, g, mat, x, 0.249, -0.19)
  }
  box(o, 0xaba99c, 0, 0.053, 0, 8.25, 0.106, 0.89)
  box(o, ivory, 0, 0.158, 0, 8.15, 0.168, 0.84)
  extrude(
    outline([
      [0, 0],
      [0.82, 0],
      [0.82, 0.26],
      [0.565, 0.26],
      [0.565, 1.13],
      [0.82, 1.13],
      [0.82, 1.39],
      [0, 1.39],
      [0, 1.13],
      [0.25, 1.13],
      [0.25, 0.26],
      [0, 0.26],
    ]),
    -3.96,
  )
  const heart = new T.Shape()
  heart.moveTo(0, 0.015)
  heart.bezierCurveTo(-0.27, 0.28, -0.91, 0.69, -0.91, 1.06)
  heart.bezierCurveTo(-0.91, 1.61, -0.33, 1.79, 0, 1.37)
  heart.bezierCurveTo(0.33, 1.79, 0.91, 1.61, 0.91, 1.06)
  heart.bezierCurveTo(0.91, 0.69, 0.27, 0.28, 0, 0.015)
  extrude(heart, -2.04, red)
  // Small circular motif visible in the aerial footage. Lettering is approximate.
  const seal = paint(256, 256, (ctx) => {
    ctx.lineWidth = 6
    ctx.strokeStyle = ctx.fillStyle = '#fff8ed'
    for (const r of [118, 101]) {
      ctx.beginPath()
      ctx.arc(128, 128, r, 0, 2 * pi)
      ctx.stroke()
    }
    ctx.font = 'bold 56px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('AHUT', 128, 147)
    for (const y of [74, 185]) ctx.fillRect(85, y, 86, 4)
  })
  mesh(
    o,
    new T.PlaneGeometry(0.415, 0.415),
    new T.MeshBasicMaterial({ map: seal, transparent: true }),
    -2.04,
    1.16,
    0.217,
  )
  const a = outline([
    [0, 0],
    [0.5, 1.39],
    [0.89, 1.39],
    [1.39, 0],
    [1.06, 0],
    [0.95, 0.3],
    [0.44, 0.3],
    [0.33, 0],
  ])
  a.holes.push(
    outline([
      [0.51, 0.56],
      [0.88, 0.56],
      [0.695, 1.105],
    ]),
  )
  extrude(a, -0.97)
  extrude(
    outline([
      [0, 0],
      [0.29, 0],
      [0.29, 0.55],
      [0.78, 0.55],
      [0.78, 0],
      [1.07, 0],
      [1.07, 1.39],
      [0.78, 1.39],
      [0.78, 0.83],
      [0.29, 0.83],
      [0.29, 1.39],
      [0, 1.39],
    ]),
    0.55,
  )
  const u = new T.Shape()
  u.moveTo(0, 1.39)
  u.lineTo(0, 0.55)
  u.bezierCurveTo(0, -0.18, 1.06, -0.18, 1.06, 0.55)
  u.lineTo(1.06, 1.39)
  u.lineTo(0.77, 1.39)
  u.lineTo(0.77, 0.55)
  u.bezierCurveTo(0.77, 0.19, 0.29, 0.19, 0.29, 0.55)
  u.lineTo(0.29, 1.39)
  u.closePath()
  extrude(u, 1.77)
  extrude(
    outline([
      [0, 1.39],
      [1.06, 1.39],
      [1.06, 1.12],
      [0.68, 1.12],
      [0.68, 0],
      [0.38, 0],
      [0.38, 1.12],
      [0, 1.12],
    ]),
    2.97,
  )
  const timber = [0x947661, 0x897660, 0x9f8976, 0x836e5a]
  for (let i = 0; i < 132; i++) box(o, timber[i % 4], -10 + i * 0.175, 0.085, -6.72, 0.166, 0.17, 3.7)
  for (let k = -10; k < 14; k += 2.3) box(o, 0x564e42, k, 0.134, -8.56, 0.11, 0.42, 0.19)
  for (const [u, len] of [
    [-2.7, 14.3],
    [10.2, 5.57],
  ])
    plants.hedge(...point(u, -4.08), len, yaw, 0.66)
  for (const [u, v, r] of [
    [-8.17, 0.1, 1.04],
    [-8.27, -2.2, 0.8],
    [11.7, 2, 1.36],
    [9.4, -1.9, 0.71],
  ])
    plants.tree(...point(u, v), r)
  for (const [u, v, r] of [
    [3.48, -2.54, 0.96],
    [8.9, 0.47, 1.36],
    [9.6, 1.18, 0.55],
  ]) {
    ball(o, 0x998d80, u, 0.21, v, r, 0.63 * r, 0.52 * r).rotation.z = 0.38
    for (let k = 0; k < 23; k++)
      ball(
        o,
        k % 2 ? 0x48612b : 0x67903d,
        u + rand() * 2 - 1,
        0.125,
        v + rand() * 1.2 - 0.41,
        0.25,
        0.17,
        0.22,
        true,
      )
  }
  for (let i = 0; i < 39; i++) box(o, 0x898980, 5.95, 0.026, -4.68 + i * 0.3, 2.65, 0.056, 0.29)
  batch(o)
  return (night) => {
    ivory.emissiveIntensity = 0.025 + 0.37 * night
    red.emissiveIntensity = 0.032 + 0.68 * night
  }
}
