import { hallMap, inHallZone, courtTrees } from './lectureHall.js'
import { dormAnnexes, dormPaths, northWater, northDetails } from './northCampus.js'
import { annexes, extraPaths } from './westCampus.js'
import { sportsPark, drawPads, sportsObstacles } from './sportsPark.js'
import { fitDiningHalls, stores, lectureStores, lectureWalk } from './retail.js'
import { places, racks } from './street.js'
import { isK, galleryPass, linkPaving, linkClearance } from './dormLinks.js'
import { gardens, lectureGardens, gardenMap } from './lectureGarden.js'
import { librarySurface } from './library.js'
import {
  eightDoors,
  eightStair,
  approachGate,
  diningWest,
  stairSurface,
  behindPortal,
  libraryYaw,
  diningEast,
  northGate,
} from './stairs.js'
import { landmark, markWaterfront, clearing, signLocation, photoStop } from './lakeside.js'
import { dorms } from './residences.js'
import { entrance, entranceSurface, nearGate, gateAngle } from './gate.js'
import { atmosphere, waterfront, lake, crossings } from './atmosphere.js'
import { architecture } from './buildings.js'
import { grove, daylight, terrain, meadow } from './landscape.js'
import * as T from 'three'
import { lighting, hoop, streetDetails, sportsSurface } from './campus.js'
import { group, mesh, paint, batch, pi, sign, box, rand } from './art.js'
import { isMobile } from './device.js'
import geo from './geo.json'
const { boundary, areas, roads } = geo
const houses = fitDiningHalls([...geo.houses, ...annexes, ...dormAnnexes])
roads.push(...extraPaths, ...dormPaths, ['', 'footway', lectureWalk, false])
// Keep the south footway outside both dining hall entrances.
const hallPath = roads.find(
  ([, type, p]) => type === 'footway' && p.at(-1)?.[0] === 125.11 && p.at(-1)?.[1] === -115.84,
)
if (hallPath) hallPath[2].splice(-1, 0, [49, -114], [56, -109], [102, -109], [111, -115])
areas.push([-1, 'water', lake])
northWater.forEach((p, i) => areas.push([-2 - i, 'water', p]))
roads.push(['湖桥', 'primary', crossings[0], false], ['图书馆广场', 'footway', crossings[1], false])
const W = 1664,
  H = 1152,
  X = 832,
  Z = 512
const make = (scale) => {
  const c = document.createElement('canvas')
  c.width = W * scale
  c.height = H * scale
  const g = c.getContext('2d')
  g.scale(scale, scale)
  g.translate(X, Z)
  g.lineJoin = g.lineCap = 'round'
  return g
}
function draw(c, p, color, w = 0, holes = []) {
  c.beginPath()
  for (const ring of [p, ...holes]) {
    ring.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    if (!w) c.closePath()
  }
  if (w) {
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill('evenodd')
  }
}
const ground = make(isMobile ? 1 : 2),
  map = make(1),
  walk = make(1)
const width = (t) => ({ residential: 9, primary: 8, footway: 3, living_street: 6 })[t] || 4
function court(c, x, z, a, w, h) {
  c.save()
  c.translate(x, z)
  c.rotate(a)
  c.fillStyle = '#dc7451'
  c.fillRect(-w / 2, -h / 2, w, h)
  c.strokeStyle = 'white'
  c.lineWidth = 0.26
  c.strokeRect(-w / 2, -h / 2, w, h)
  for (const d of [-1, 1]) {
    c.fillStyle = '#4399ae'
    c.fillRect(-2.5, (d * h) / 2, 5, -d * 5)
    c.strokeRect(-2.5, (d * h) / 2, 5, -d * 5)
  }
  draw(
    c,
    [
      [-w / 2, 0],
      [w / 2, 0],
    ],
    '#fff',
    0.24,
  )
  c.beginPath()
  c.arc(0, 0, 1.85, 0, 2 * pi)
  c.stroke()
  c.restore()
}
const courts = []
function field(c) {
  for (const [id, type, p] of areas) {
    let col =
      type === 'water'
        ? '#52bbd8'
        : type === 'scrub'
          ? '#6caa49'
          : type === 'park'
            ? '#79bb50'
            : type === 'grass'
              ? '#a6d958'
              : type === 'stadium'
                ? '#c6bc94'
                : '#309e91'
    if (['soccer;athletics', 'running', 'track'].includes(type)) col = '#c3593d'
    if (type === 'soccer' || type === 'tennis') continue
    if (id === 376384804 && c === ground) col = '#86b555'
    if (id === 376384780) col = '#538883'
    if (id === 376384781 && c === ground) col = '#ad4146'
    if (c === ground && type === 'basketball' && p[0][0] < 0) col = '#ad4146'
    draw(c, p, col)
    if (type === 'basketball') {
      const x = p.slice(0, 4).reduce((s, v) => s + v[0] / 4, 0),
        z = p.slice(0, 4).reduce((s, v) => s + v[1] / 4, 0)
      if (c !== ground) court(c, x, z, 0, 14, 26)
      if (c === ground) courts.push([x, z])
    }
  }
  // Follow the north sports ground's mapped perimeter for the lane markings.
  const ring = areas.find(([id]) => id === 1216689254)?.[2]
  if (ring && c === ground) {
    for (let lane = 1; lane <= 7; lane++) {
      const dx = 1 - (lane * 1.23) / 51,
        dz = 1 - (lane * 1.23) / 66
      draw(
        c,
        ring.map(([x, z]) => [434 + (x - 434) * dx, -306 + (z + 306) * dz]),
        '#f3d4bb',
        0.19,
      )
    }
  }
  drawPads(c, c !== ground)
  for (let x of [257, 278])
    for (let z of [-68, -35]) {
      if (c !== ground) court(c, x, z, 0.012, 15, 28)
      if (c === ground) courts.push([x, z])
    }
  c.save()
  c.translate(-363.92, 124.57)
  c.rotate(0.36)
  if (c === ground) {
    c.fillStyle = '#6ab14d'
    c.beginPath()
    c.roundRect(-44, -84, 88, 168, 44)
    c.fill()
    c.restore()
    return
  }
  for (let i = 0; i < 9; i++) {
    let r = 45 - i * 1.21
    c.beginPath()
    c.roundRect(-r, -40 - r, 2 * r, 80 + 2 * r, r)
    if (!i || i === 8) {
      c.fillStyle = i ? '#63b84c' : '#ce6747'
      c.fill()
    }
    c.lineWidth = 0.23
    c.strokeStyle = '#fff'
    c.stroke()
  }
  for (let j = 0; j < 10; j++) {
    c.fillStyle = j % 2 ? '#74c850' : '#69bd48'
    c.fillRect(-34, -55 + 11 * j, 68, 11)
  }
  c.strokeRect(-34, -55, 68, 110)
  c.strokeRect(-34, 0, 68, 55)
  c.beginPath()
  c.arc(0, 0, 9, 0, pi * 2)
  c.stroke()
  for (let d of [-1, 1]) c.strokeRect(-20, 55 * d, 40, -d * 16)
  c.restore()
}
for (let c of [ground, map, walk]) {
  c.fillStyle = c === walk ? 'black' : '#75a758'
  c.fillRect(-X, -Z, W, H)
  draw(c, boundary, c === walk ? '#777' : '#99ce58')
  if (c === walk) {
    for (const [, t, p] of areas) if (t === 'water') draw(c, p, 'black')
  } else {
    field(c)
    // The street beyond the northern campus boundary is background scenery.
    if (c === ground) {
      const street = [
        [-840, -462],
        [-425, -432],
        [-220, -406],
        [-120, -414],
        [-58, -426],
        [99, -480],
        [142, -484],
        [207, -476],
        [256, -458],
        [285, -442],
        [334, -401],
        [410, -398],
        [584, -400],
        [840, -418],
      ]
      draw(c, street, '#c2baa9', 22)
      draw(c, street, '#787878', 17)
      draw(c, street, '#d8b573', 0.46)
      for (const [x, z, u, v] of [
        [-56, -401, -58, -426],
        [124.53, -466, 124, -484],
      ])
        draw(
          c,
          [
            [x, z],
            [u, v],
          ],
          '#909090',
          9,
        )
    }
  }
  for (let [name, t, p, area] of roads) {
    if (c !== walk && !area) draw(c, p, '#e6d1a7', width(t) + 1.4)
    draw(
      c,
      p,
      c === walk ? 'white' : width(t) < 5 ? '#fff0cc' : t === 'primary' ? '#797979' : '#909090',
      area ? 0 : width(t),
    )
  }
  if (c !== walk)
    draw(
      c,
      [
        [226, -294],
        [340, -295],
      ],
      '#f1dfbf',
      8.5,
    )
  // Link mapped frontages with short paved paths, keeping their exact entrances approximate.
  if (c !== walk)
    for (const d of dorms) {
      if (isK(d.id)) continue
      const { x, z, length } = d.facade
      draw(c, [d.project(-length * 0.5, 7), d.project(length * 0.5, 7)], '#efdfc3', 3.28)
      draw(c, [[x, z], d.project(0, 8)], '#efdfc3', 5.2)
    }
  if (c !== walk) {
    for (const [x, z, a, length, width] of [
      ...lectureStores.map(([, x, z, yaw, width]) => [x, z, yaw, 7, width + 2]),
      ...racks.filter(([, z]) => z < -210).map(([x, z]) => [x, z - 1.5, 0, 3.2, 5]),
      [144, -445, 0, 8.5, 10],
      [182, -390.55, 0, 12, 15],
      [382, -21.43, 0, 19, 12],
      [-284, -19.7, 0, 15, 27],
      [151, 250, pi, 19, 19],
      [151, 231, pi, 25, 3.6],
      [310, -82.7, 0, 10, 12],
      [-37, 275, 2.35, 18.2, 9.8],
      [322.5, -45, -pi / 2, 12.28, 12],
      [355, -24.9, 0, 25, 13.8],
      [diningEast.x, diningEast.z, diningEast.yaw, 22, 16],
      [diningWest.x, diningWest.z, diningWest.yaw, 18, 11],
      ...eightDoors.map((g) => [g.x, g.z, g.yaw, Math.cos(g.yaw) < 0 ? 17 : 14, 12]),
      [eightStair.x, eightStair.z, eightStair.yaw, 23, 13],
      [269.3, 220, 0.0606, 13, 63],
      [337.49, 240.5, 0.056, 19, 28],
      [50, -51.56, 0.0077, 24, 32],
      [northGate.x, northGate.z, northGate.yaw, 21, 29],
      [278, -248, -pi / 2, 9, 9.5],
      [49, -187.14, pi + 0.013, 23, 39],
      [145, -279, -pi / 2, 15, 19],
      [145, -319, -pi / 2, 15, 19],
      [155, -246.61, pi, 10, 14],
      [350, -26, 0, 16, 54],
      [330, -37, 0, 15, 16],
      [292, -232.14, 0.003, 11, 18],
    ]) {
      c.save()
      c.translate(x, z)
      c.rotate(-a)
      c.fillStyle = '#f4ead1'
      c.fillRect(-width / 2, 0, width, length)
      c.restore()
    }
  }
  if (c === ground) {
    // Mask the independent stone forecourt and lecture hall paving.
    c.save()
    c.translate(104.51, 136.02)
    c.rotate(-libraryYaw)
    c.fillStyle = '#efdfc3'
    c.fillRect(-57.62, 9.9, 115.24, 38.2)
    c.restore()
    const hall = houses.find(([name]) => name === '东区阶梯教室')?.[2]
    if (hall?.[40]) {
      const [x, z] = hall[40],
        [a, b] = hall[39]
      c.save()
      c.translate((x + a) / 2, (z + b) / 2)
      c.rotate(Math.atan2(b - z, a - x))
      c.fillStyle = '#efdfc3'
      c.fillRect(-27.24, 0.8, 54.48, 42.4)
      c.restore()
    }
  }
  hallMap(c, draw, c === ground ? 'ground' : c === map ? 'map' : 'walk')
  entranceSurface(c, c === walk)
  if (c !== ground)
    for (const [n, , p, h] of houses) {
      if (n === '东区阶梯教室') continue
      draw(c, p, c === walk ? 'black' : n.includes('食堂') ? '#d98235' : '#c57356', 0, h)
    }
  // The roof opening is visible from above but there is no ground-level
  // passage into this service court. Do not drop a player inside it.
  if (c === walk)
    for (const [name, , , holes] of houses)
      if (name === '第六、第七学生食堂') for (const h of holes) draw(c, h, 'black')
  if (c !== ground) draw(c, [...boundary, boundary[0]], c === walk ? 'black' : '#386d58', 1)
}
// The paved apron continues a short way past the mapped gate line.
walk.save()
walk.translate(368, 490)
walk.rotate(-gateAngle)
walk.fillStyle = 'white'
walk.fillRect(-20, 50, 40, 15)
walk.restore()
// Auxiliary structures are outside the building outlines. Rasterize them in the same navigation grid.
function obstacle(x, z, angle, rects) {
  walk.save()
  walk.translate(x, z)
  walk.rotate(angle)
  walk.fillStyle = 'black'
  for (const r of rects) walk.fillRect(...r)
  walk.restore()
}
sportsObstacles(obstacle, courts)
for (const x of [118.2, 131]) obstacle(x, -460.3, 0, [[-0.8, -0.8, 1.6, 1.6]])
obstacle(144, -445, 0, [[-3.26, -0.38, 6.52, 0.82]])
for (const [x, z] of [
  [-69, -236],
  [-58, -248],
])
  obstacle(x, z, 0, [[-0.4, -11, 0.8, 22]])
obstacle(-284, -19.7, 0, [[-5.4, 0, 10.8, 1.44]])
for (const [, x, z, yaw, width] of stores) obstacle(x, z, -yaw, [[-width / 2, 0, width, 1.42]])
for (const g of eightDoors)
  if (g !== eightDoors[1])
    obstacle(
      g.x,
      g.z,
      -g.yaw,
      [-1, 1].map((d) => [d * 4.78 - 0.72, 0.69, 1.44, 1.42]),
    )
obstacle(northGate.x, northGate.z, -northGate.yaw, [
  [-63, 0, 54, 5.53],
  [9, 0, 54, 5.53],
  [-9, 0, 18, 2.56],
])
obstacle(-457, 90, 0.36, [
  [-25, -45, 51, 90],
  [-20, 45, 42, 62],
])
obstacle(-419, 104, 0.36, [[-8, -38, 9, 76]])
obstacle(104.51, 136.02, Math.atan2(40.09, 126.88), [
  [-56, 0, 112, 1.95],
  [-5.4, 5, 10.8, 4.7],
  [-7.6, 9.7, 15.2, 6.5],
  ...[-1, 1].flatMap((d) => [
    [32 * d - 21, 4, 42, 10],
    ...[16, 28, 40, 52].flatMap((x) => [
      [d * x - 5, 18, 10, 10],
      [d * x - 5, 35, 10, 4],
    ]),
  ]),
])
for (const [x, z] of racks) obstacle(x, z, 0, [[-2.1, -0.97, 4.2, 1.94]])
for (const x of [249, 269, 282]) obstacle(x, -289.88, 0, [[-0.5, -1, 6.8, 2]])
draw(walk, lake, 'black')
for (const [i, bridge] of crossings.entries()) {
  walk.save()
  walk.lineCap = 'butt'
  draw(walk, bridge, 'white', i ? 26 : 7)
  walk.restore()
}
draw(map, lake, '#4d9daf')
for (const [i, bridge] of crossings.entries()) draw(map, bridge, '#faf0cd', i ? 26 : 7)
for (const {
  id,
  facade: { x, z, yaw },
} of dorms) {
  if (!isK(id)) obstacle(x, z, -yaw, [[-2.55, -0.52, 5.1, 2.1]])
}
for (const c of [ground, map, walk]) markWaterfront(c, c === walk)
for (const c of [ground, map, walk]) gardenMap(c, c === walk)
linkPaving(map, true)
linkPaving(ground, false)
const rawGrid = walk.getImageData(0, 0, W, H).data
const grid = new Uint8Array(W * H)
for (let i = 0; i < grid.length; i++) grid[i] = rawGrid[i * 4]
walk.canvas.width = walk.canvas.height = 0
const index = (x, z) => Math.floor(z + Z) * W + Math.floor(x + X)
const pass = (i) => grid[i] > 85
export function open(x, z) {
  const corridor = galleryPass(x, z)
  if (corridor !== undefined) return corridor
  const room = librarySurface(x, z)
  return room ? !room.blocked : Math.abs(x) < X - 1 && z > -Z + 1 && z < H - Z - 1 && pass(index(x, z))
}
// A shore or a bike rack stops the rider but should not push the camera inside the backpack.
const solid = make(1)
hallMap(solid, draw, 'camera')
for (const [name, , p, holes] of houses)
  if (name !== '东区阶梯教室') draw(solid, p, 'white', 0, holes)
let solidPixels
export function cameraClear(x, z) {
  const corridor = galleryPass(x, z)
  if (corridor !== undefined) return corridor
  const room = librarySurface(x, z)
  return room ? !room.blocked : !behindPortal(x, z) && !solidPixels[index(x, z)]
}
export function closest(x, z) {
  for (let r = 0; r < 85; r++)
    for (let a = 0; a < 6.28; a += 1 / (r + 1)) {
      const u = x + Math.cos(a) * r,
        v = z + Math.sin(a) * r
      if (open(u, v) && !stairSurface(u, v)?.blocked) return [u, v]
    }
}
export const labels = [
  signLocation,
  ...dorms.map((d) => d.center),
  [361, -57, '六、七食堂'],
  [262, -40, '西篮球场'],
  [70, -144, '八食堂'],
  ...places.map((p) => p.label),
  [-366, 121, '大操场'],
  [-75, 283, '数理楼'],
  [101, 115, '振华图书馆'],
  [-105, 119, '汇文楼'],
  [427, 215, '第一教学楼'],
  [425, -313, '北操场'],
  [576, -79, '冶金学院'],
  [368, 490, '东南门'],
  [-52, -391, 'J 区北门'],
  [-173, 1, '慧中路'],
  [511, 75, '东篮球场'],
  [175, 284, '逸夫楼'],
  [-117, -94, '建工楼'],

  [-390, -51, '研究生公寓'],
  [65, -392, '校医院'],
  [619, 179, '老体育馆'],
  [355, 366, '湖区'],
  [22, 153, '图书馆湖畔'],
  [501, 258, '东区阶梯教室'],
  [-620, -187, '教师公寓'],
]
const navigation = document.createElement('canvas')
navigation.width = W
navigation.height = H
const ctx = navigation.getContext('2d')
const layer = map.getImageData(0, 0, W, H)
for (let i = 0; i < layer.data.length; i += 4) {
  const r = layer.data[i],
    g = layer.data[i + 1],
    b = layer.data[i + 2]
  const palette =
    r === 117 && g === 167
      ? [36, 54, 49]
      : b > r + 20
        ? [51, 116, 134]
        : r > 230
          ? [221, 216, 194]
          : r > g + 30
            ? [127, 133, 135]
            : g > r + 17
              ? [59, 86, 76]
              : [166, 177, 171]
  layer.data.set(palette, i)
}
ctx.putImageData(layer, 0, 0)
map.canvas.width = map.canvas.height = 0
const nearbyLabels = [...dorms.map((d) => d.center), ...places.map((p) => p.label)]
export function chart(c, x, z, heading, small, peers = []) {
  const size = c.canvas.width
  c.save()
  if (small) {
    c.translate(170, 170)
    c.rotate(heading)
    const zoom = librarySurface(x, z) ? 4.4 : 1.46
    c.scale(zoom, zoom)
    c.translate(-x, -z)
  } else {
    c.scale(size / W, size / W)
    c.translate(X, Z)
  }
  c.drawImage(navigation, -X, -Z)
  // Paint the passage and the stair branch in campus coordinates.
  if (small && librarySurface(x, z)) {
    c.fillStyle = '#f5ebd0'
    for (const rect of [
      [79, 64, 32, 25],
      [98, 89, 12, 46],
      [101, 59, 5, 6],
      [102, 134, 5, 5],
      [111, 76, 9, 4],
      [120, 64, 23, 25],
    ])
      c.fillRect(...rect)
    c.fillStyle = '#a07648'
    for (let j = 111; j < 120; j += 1.4) c.fillRect(j, 76, 0.6, 4)
    c.fillStyle = '#647874'
    for (const a of [81, 84, 87, 90]) for (const b of [69, 80]) c.fillRect(a, b, 1.35, 6)
    for (const a of [124, 129, 134, 139])
      for (const b of [69, 75, 81, 87]) c.fillRect(a - 1.6, b - 1, 3.2, 2)
  }
  if (small) {
    for (const [a, b, n] of nearbyLabels) {
      if (Math.hypot(x - a, z - b) > 110) continue
      c.save()
      c.translate(a, b)
      c.rotate(-heading)
      c.textAlign = 'center'
      c.font = n.length > 3 ? 'bold 13px sans-serif' : 'bold 17px Arial'
      c.lineWidth = 3
      c.strokeStyle = '#1b302f'
      c.fillStyle = '#fff4cc'
      c.strokeText(n, 0, 6)
      c.fillText(n, 0, 6)
      c.restore()
    }
  }
  if (!small) {
    c.textAlign = 'center'
    c.font = 'bold 22px sans-serif'
    c.lineWidth = 5
    c.strokeStyle = '#233739'
    c.fillStyle = '#fcf5df'
    for (const [a, b, n] of labels) {
      c.font = n.length > 4 ? 'bold 18px sans-serif' : 'bold 22px sans-serif'
      c.fillStyle = /^[A-Z]|号$/.test(n) ? '#ffd290' : '#fcf5df'
      c.strokeText(n, a, b)
      c.fillText(n, a, b)
    }
    c.fillText('北 ↑', 748, -408)
    draw(
      c,
      [
        [-738, 485],
        [-638, 485],
      ],
      '#173650',
      6,
    )
    c.fillText('100 m', -688, 470)
  }
  if (peers && peers.length) {
    const peerScale = small ? (librarySurface(x, z) ? 0.36 : 1) : 1.7
    for (const peer of peers) {
      if (small && Math.hypot(x - peer.x, z - peer.z) > 135) continue
      c.save()
      c.translate(peer.x, peer.z)
      if (small) c.rotate(-heading)
      const r = 6.2 * peerScale
      c.beginPath()
      c.arc(0, 0, r * 1.45, 0, 2 * pi)
      c.fillStyle = 'rgba(12, 22, 28, 0.38)'
      c.fill()
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * pi)
      c.fillStyle = peer.color || '#4dd0e1'
      c.fill()
      c.lineWidth = 2.6 * peerScale
      c.strokeStyle = '#ffffff'
      c.stroke()
      if (!small || Math.hypot(x - peer.x, z - peer.z) < 85) {
        c.textAlign = 'center'
        c.font = small ? `bold ${Math.round(11 * peerScale)}px sans-serif` : 'bold 18px sans-serif'
        c.lineWidth = small ? 3 * peerScale : 5
        c.strokeStyle = '#132229'
        c.fillStyle = '#fff9e6'
        const label = peer.indoor ? peer.name + ' (室内)' : peer.name
        c.strokeText(label, 0, -r - (small ? 5 * peerScale : 8))
        c.fillText(label, 0, -r - (small ? 5 * peerScale : 8))
      }
      c.restore()
    }
  }
  c.translate(x, z)
  c.rotate(-heading)
  const scale = small ? (librarySurface(x, z) ? 0.36 : 1) : 1.7
  c.scale(scale, scale)
  const arrow = [
    [0, -13],
    [9, 9],
    [0, 6],
    [-9, 9],
    [0, -13],
  ]
  draw(c, arrow, 'white', 5)
  draw(c, arrow, '#f9972e')
  c.restore()
}
export function mapPoint(u, v) {
  for (const {
    label: [x, z, name],
    view,
  } of places)
    if (Math.abs(u * W - X - x) < name.length * 9 && Math.abs(v * H - Z - z + 5) < 14) return view.slice()
  if (Math.hypot(u * W - X - signLocation[0], v * H - Z - signLocation[1]) < 19) return photoStop.slice(1)
  const dorm = dorms.find(({ center: [x, z] }) => Math.hypot(x - (u * W - X), z - (v * H - Z)) < 19)
  if (Math.hypot(u * W - X - 70, v * H - Z + 144) < 19)
    return [...approachGate(eightDoors[0], 14).slice(0, 3), 0.045]
  return dorm?.approach ?? closest(u * W - X, v * H - Z)
}
export function create(s, skyBuffer) {
  const lights = lighting(s)
  daylight(s, skyBuffer)
  s.fog = new T.FogExp2(0xd5d9d6, 0.0038)
  const tex = new T.CanvasTexture(ground.canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = isMobile ? 2 : 8
  const shade = make(1)
  shade.fillStyle = 'white'
  shade.fillRect(-X, -Z, W, H)
  hallMap(shade, draw, 'shade')
  for (const [name, , p] of houses) {
    if (name === '东区阶梯教室') continue
    draw(shade, p, '#dfdfdf', 7)
    draw(shade, p, '#b7b7b7', 3)
    draw(shade, p, '#747474', 1.2)
  }
  const shadeMap = new T.CanvasTexture(shade.canvas)
  mesh(s, new T.PlaneGeometry(W, H), terrain(tex, shadeMap), 0, 0, H / 2 - Z).rotation.x = -pi / 2
  const showGrass = meadow(s, tex, shadeMap)
  architecture(s, houses)
  lectureGardens(s)
  streetDetails(s, roads, width)
  sportsSurface(s, courts)
  const baskets = group(s)
  for (const [x, z] of courts)
    for (const d of [-1, 1]) hoop(baskets, z + (z > 0 ? 13.65 : 14.65) * d, d > 0 ? pi : 0).position.x = x
  batch(baskets)
  // West grandstand aligned to the long axis of the athletics track.
  const stand = group(s, -419, 0, 104)
  stand.rotation.y = -0.36
  for (let i = 0; i < 7; i++) {
    box(stand, 0x9e9b91, -i, 0.21 + i * 0.39, 0, 1.25, 0.42, 76)
    for (let k = -36; k < 37; k += 3)
      box(stand, k % 12 === 0 ? 0x9f5957 : 0x539da4, -i, 0.54 + i * 0.39, k, 0.64, 0.31, 2.42)
  }
  for (let k = -35; k <= 35; k += 10) box(stand, 0x46687c, -7, 4, k, 0.35, 8, 0.35)
  box(stand, 0x3d4144, -3, 8, 0, 12, 0.5, 28)
  sign(stand, '安徽工业大学', 3.1, 7.6, 0, 17, 2).rotation.y = pi / 2
  batch(stand)
  const plants = grove(s)
  sportsPark(s, plants)
  const plaza = (a, b) =>
    linkClearance(a, b) ||
    inHallZone(a, b) ||
    racks.some(([x, z]) => Math.abs(a - x) < 3.2 && Math.abs(b - z) < 2) ||
    (a > 382 && a < 486 && b > -372 && b < -240) ||
    (a > 134 && a < 155 && b > -450 && b < -432) ||
    (a > 164 && a < 197 && b > -391 && b < -377) ||
    (a > 374 && a < 390 && b > -23 && b < -5) ||
    (a > 533 && a < 565 && b > 189 && b < 285 && lectureStores.some(
      ([, x, z, yaw, w]) => Math.abs((a - x) * Math.cos(yaw) - (b - z) * Math.sin(yaw)) < w / 2 + 2 &&
        Math.hypot(a - x, b - z) < 12,
    )) ||
    (a > -296 && a < -216 && b > 39 && b < 266) ||
    (a > -299 && a < -269 && b > -22 && b < 1) ||
    (a > 140 && a < 162 && b > 203 && b < 252) ||
    (a > 301 && a < 324 && b > -85 && b < -66) ||
    (a > 60 && a < 102 && b > -119 && b < -99) ||
    (a > 54 && a < 95 && b > -202 && b < -175) ||
    (a > 31 && a < 66 && b > -212 && b < -185) ||
    (a > 128 && a < 146 && b > -331 && b < -266) ||
    (a > 143 && a < 164 && b > -259 && b < -245) ||
    (a > 320 && a < 378 && b > -38 && b < -7) ||
    (a > 279 && a < 305 && b > -233 && b < -221) ||
    (a > 230 && a < 306 && b > 217 && b < 237) ||
    (a > 321 && a < 353 && b > 238 && b < 263) ||
    (a > 32 && a < 68 && b > -54 && b < -26) ||
    clearing(a, b) ||
    gardens.some((g) => Math.hypot(a - g.x, b - g.z) < g.r + 2) ||
    !!librarySurface(a, b) ||
    (a > 302 && a < 324 && Math.abs(b - diningWest.z) < 7.2) ||
    dorms.some((d) => {
      const [x, z] = d.project(0, 4.5)
      return (x - a) ** 2 + (z - b) ** 2 < 25
    }) ||
    (a > 391 && a < 415 && b > -47 && b < -28) ||
    (a > 88 && a < 119 && b > 32 && b < 63) ||
    (a > 308 && a < 324 && Math.abs(b + 45) < 6) ||
    (a > 348 && a < 362 && b > -26 && b < -5) ||
    (a > -40 && a < -23 && b > 261 && b < 275)
  const uplights = entrance(s, plants)
  for (let [, t, p] of roads)
    if (['residential', 'primary', 'living_street', 'footway'].includes(t)) {
      for (let i = 1; i < p.length; i++) {
        let [x, z] = p[i - 1],
          dx = p[i][0] - x,
          dz = p[i][1] - z,
          l = Math.hypot(dx, dz)
        for (let a = 6.8; a < l - 3; a += 7.82)
          for (let side of [1, -1]) {
            const r = side * (width(t) / 2 + 2.4),
              u = x + (a * dx + r * dz) / l,
              v = z + (a * dz - r * dx) / l
            if (
              nearGate(u, v) ||
              plaza(u, v) ||
              !open(u, v) ||
              grid[index(u, v)] > 180 ||
              Math.abs(v + 293) < 9 ||
              (u > 63 && u < 133 && v > 125 && v < 208)
            )
              continue
            if (rand() < 0.13) plants.lamp(u, v)
            else {
              const main = t !== 'footway'
              plants.tree(u, v, (main ? 1.15 : 0.85) + rand() * 0.49)
              if (main && a + 6 < l && rand() < 0.77) {
                const hx = u + ((side * dz) / l) * 1.2,
                  hz = v - ((side * dx) / l) * 1.2
                if (
                  [-4, -2, 0, 2, 4].every((d) => {
                    const x = hx + (dx / l) * d,
                      z = hz + (dz / l) * d
                    return open(x, z) && grid[index(x, z)] < 180
                  })
                )
                  plants.hedge(hx, hz, 7.72, -Math.atan2(dz, dx), 0.56 + rand() * 0.34)
              }
            }
          }
      }
    }
  for (let d of [-1, 1])
    for (let k = 0; k < 8; k++) {
      const x = 104 + d * (41 + rand() * 17), z = 167 + 15 * d + k * 3, r = 1.1 + rand() * 0.6
      if (grid[index(x, z)] < 180 && open(x, z)) plants.tree(x, z, r)
    }
  for (const x of [237, 247, 278, 289, 301, 312, 326, 337]) plants.tree(x, -289.14, 1.04 + rand() * 0.46)
  for (const x of [239, 249, 278, 307, 331]) plants.lamp(x, -290)
  for (let x = 228; x <= 336; x += 8) plants.tree(x === 268 ? 271.9 : x, -285.65, 1.12 + rand() * 0.46)
  for (const [x, z] of [
    [-37.6, 207.82],
    [281, -32],
    [268, -79],
    [-39, 265],
    [278, -243],
    [318, -37],
    [75, 159],
    [112, 172],
    [420, 289],
    [457, 308],
  ])
    plants.lamp(x, z)
  for (let x = 346; x < 391; x += 9) {
    const z = 223 + rand() * 12
    if (open(x, z)) plants.tree(x, z, 1.3)
  }
  for (let i = 0; i < 10; i++) {
    plants.tree(404 - i * 2.3, 323 + i * 5, 1.24 + rand() * 0.46)
    plants.tree(458 - i * 2.3, 344 + i * 5, 1.28 + rand() * 0.35)
  }
  for (let j = 0; j < 26; j++) {
    const x = -31 + Math.sin(j * 0.22) * 8,
      z = 115 + j * 5
    if (!plaza(x, z) && open(x, z) && grid[index(x, z)] < 180) plants.tree(x, z, 1.18 + rand() * 0.36)
  }
  for (let j = 0; j < 10; j++) plants.tree(36 + j * 5, 143 + j * 1.6, 0.8 + rand() * 0.26)
  for (let x = 228; x < 334; x += 6) plants.hedge(x, -287.58, 6, -0.01, 0.73)
  for (const {
    id,
    facade: { length, yaw },
    project,
  } of dorms) {
    if (isK(id)) continue
    for (let d of [-1, 1])
      for (let i = 7; i < length * 0.5 - 1; i += 7.2) {
        const [u, v] = project(i * d, 5.44)
        if (
          !open(u, v) ||
          grid[index(u, v)] > 180 ||
          plants.trunks.some(([a, b]) => Math.abs(a - u) + Math.abs(b - v) < 4)
        )
          continue
        plants.tree(u, v, 0.88 + rand() * 0.28)
        plants.hedge(...project(i * d, 4.23), 6.84, yaw, 0.63)
      }
  }
  // Planting strips in the two K courts; keep the west approach open.
  for (const [z, n] of [
    [-371, 4],
    [-327, 6],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = 256 + i * 7
      if (open(x, z) && plants.trunks.every(([a, b]) => Math.hypot(a - x, b - z) > 4))
        plants.tree(x, z, 1.07 + rand() * 0.29)
      plants.hedge(x, z + 3.6, 6.7, 0, 0.67)
    }
  }
  for (const z of [-378, -364, -337, -329, -321]) {
    plants.hedge(237, z, 8, 0, 0.76)
    plants.tree(235, z - 1.6, 1.05)
  }
  // Scatter vegetation only inside mapped green spaces, leaving courts and crossings clear.
  const green = make(1)
  for (const [, type, p] of areas) {
    if (type === 'park' || type === 'scrub' || type === 'grass')
      draw(green, p, type === 'park' ? '#ff0000' : type === 'scrub' ? '#00ff00' : '#0000ff')
  }
  const fieldMask = green.getImageData(0, 0, W, H).data
  for (let i = 0; i < fieldMask.length; i += 4) {
    if (!fieldMask[i + 3] || rand() > (fieldMask[i] ? 0.011 : fieldMask[i + 1] ? 0.032 : 0.0035)) continue
    const x = ((i / 4) % W) - X,
      z = Math.floor(i / 4 / W) - Z
    if (
      plaza(x, z) ||
      nearGate(x, z) ||
      !open(x, z) ||
      grid[i / 4] > 180 ||
      plants.trunks.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 21)
    )
      continue
    if (fieldMask[i + 1]) plants.hedge(x, z, 2.7, 0.29, 0.8)
    else plants.tree(x, z, 0.83 + rand() * 0.9)
  }
  green.canvas.width = green.canvas.height = 0
  // Follow the planted strip inside the northern boundary, leaving the K/L path free.
  for (let i = 1; i < boundary.length; i++) {
    const [x, z] = boundary[i - 1],
      [u, v] = boundary[i]
    if (Math.min(x, u) < 100 || Math.max(x, u) > 409 || Math.max(z, v) > -378) continue
    const n = Math.ceil(Math.hypot(u - x, v - z) / 7)
    for (let j = 0; j < n; j++) {
      const a = x + ((u - x) * (j + 0.5)) / n,
        b = z + ((v - z) * (j + 0.5)) / n + 7
      if (
        open(a, b) &&
        Math.abs(a - 227) > 5 &&
        Math.abs(a - 125) > 6 &&
        Math.abs(a - 381) > 6 &&
        plants.trunks.every(([tx, tz]) => Math.hypot(tx - a, tz - b) > 4)
      )
        plants.tree(a, b, 1.08 + rand() * 0.42)
    }
  }
  for (const [x, z, count] of [
    [162, -379, 6],
    [160, -299, 5],
    [160, -259, 5],
    [148, -62, 5],
    [148, -151, 5],
    [52, -257, 3],
    [59, -295, 3],
    [66, -335, 3],
  ]) {
    for (let j = 0; j < count; j++) {
      const a = x + j * 7.4
      if (!plaza(a, z) && open(a, z) && plants.trunks.every(([tx, tz]) => Math.hypot(tx - a, tz - z) > 4.2))
        plants.tree(a, z, 0.88 + rand() * 0.28)
    }
  }
  for (const [x, z, r] of [
    [238, 227.6, 1.13],
    [260.9, 226.6, 1.02],
    [277, 225.5, 1.17],
    [297, 223.5, 1.31],
    [323, 248.5, 1.16],
    [351.5, 247.3, 1.27],
    [37.9, -41, 1.34],
    [62.3, -41.5, 1.23],
    [42, -29, 1.18],
    [58, -29, 1.21],
  ]) {
    if (open(x, z) && plants.trunks.every(([a, b]) => Math.hypot(a - x, b - z) > 3.6)) plants.tree(x, z, r)
  }
  courtTrees(plants)
  northDetails(s, plants, (x, z) => open(x, z) && grid[index(x, z)] < 180 && !plaza(x, z))
  const signLighting = landmark(s, plants)
  const lakes = waterfront(s, areas, plants)
  for (const [x, z, r] of plants.trunks) {
    const gradient = shade.createRadialGradient(x, z, 0, x, z, r * 4.6)
    gradient.addColorStop(0, '#161613df')
    gradient.addColorStop(0.45, '#15181077')
    gradient.addColorStop(1, '#16161300')
    shade.fillStyle = gradient
    shade.fillRect(x - r * 5, z - r * 5, 10 * r, 10 * r)
    if (open(x, z)) grid[index(x, z)] = 0
  }
  // Keep low, over-the-shoulder views out of dense hedges and tree trunks.
  solid.fillStyle = 'white'
  for (const [x, z, len, angle] of plants.hedges) {
    solid.save()
    solid.translate(x, z)
    solid.rotate(-angle)
    solid.fillRect(-len / 2, -0.62, len, 1.24)
    solid.restore()
  }
  for (const [x, z, r] of plants.trunks) solid.fillRect(x - 0.31 * r, z - 0.31 * r, 0.62 * r, 0.62 * r)
  const rawSolid = solid.getImageData(0, 0, W, H).data
  solidPixels = new Uint8Array(W * H)
  for (let i = 0; i < solidPixels.length; i++) solidPixels[i] = rawSolid[i * 4]
  solid.canvas.width = solid.canvas.height = 0
  const treeDetail = plants.finish()
  // Limit fine details to the near field. Keep full footprints and roof silhouettes at distance.
  const detail = []
  s.traverse((obj) => {
    if (
      obj.userData.streetDetail ||
      obj.userData.dormPlate ||
      (obj.isInstancedMesh && obj.geometry.type === 'BoxGeometry' && obj.parent.userData.buildingDetail)
    ) {
      const b = new T.Box3().setFromObject(obj)
      if (b.isEmpty()) return
      detail.push({ obj, b })
    }
  })
  const weather = atmosphere(s, lights, plants.lamps, lakes, tex)
  let lastX = -9999,
    lastZ = -9999,
    lastFlight
  function update(hour, clock, pos, flying, sky) {
    if (flying !== lastFlight || Math.abs(pos.x - lastX) + Math.abs(pos.z - lastZ) > 8) {
      lastX = pos.x
      lastZ = pos.z
      lastFlight = flying
      treeDetail(pos, flying)
      for (const { obj, b } of detail)
        obj.visible = b.distanceToPoint(pos) < (flying ? 295 : obj.userData.streetDetail ? 124 : 175)
    }
    showGrass(flying)
    const light = weather(hour, clock, pos, flying, sky)
    signLighting(light.night)
    uplights(light.night, pos, flying)
    return light
  }
  const markers = group(s)
  for (const [x, z, name] of labels) {
    const w = 32 * name.length + 34
    const map = paint(w, 55, (ctx) => {
      ctx.fillStyle = '#113246ed'
      ctx.beginPath()
      ctx.roundRect(1, 1, w - 2, 53, 15)
      ctx.fill()
      ctx.fillStyle = '#fff9d8'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold 30px sans-serif'
      ctx.fillText(name, w / 2, 29)
    })
    const pin = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, depthWrite: false, fog: false }))
    pin.scale.set(w * 0.105, 5.8, 1)
    if (name === signLocation[2]) pin.scale.multiplyScalar(0.48)
    pin.position.set(x, name === signLocation[2] ? 3 : /球场|操场|慧中路/.test(name) ? 5 : 23, z)
    pin.renderOrder = 100
    markers.add(pin)
  }
  markers.visible = false
  return {
    lights,
    markers,
    update,
  }
}
