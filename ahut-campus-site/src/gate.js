import * as T from 'three'
import { group, box, ball, cyl, mesh, paint, rand, batch, pi, sign, rod, blob } from './art.js'
import script from '../assets/gate.ttf'
import geo from './geo.json'

// Local x follows the two mapped gatehouses, negative z looks into campus.
export const gateAngle = -0.426
export function gateway(x, z) {
  return [
    368 + x * Math.cos(gateAngle) + z * Math.sin(gateAngle),
    490 - x * Math.sin(gateAngle) + z * Math.cos(gateAngle),
  ]
}
export const arrival = ['东南门', ...gateway(8.5, 57.4), gateAngle - 0.055, 0.068]
export function nearGate(x, z) {
  const u = x - 368,
    v = z - 490
  return (
    Math.abs(u * Math.cos(gateAngle) - v * Math.sin(gateAngle)) < 29 &&
    u * Math.sin(gateAngle) + v * Math.cos(gateAngle) > -52
  )
}
// Use the original two OSM outlines in the same frame as the forecourt.
const wings = geo.houses
  .filter(([name]) => name === '东南门')
  .map(([, , points]) =>
    points.map(([x, z]) => {
      const c = Math.cos(gateAngle),
        s = Math.sin(gateAngle)
      return [(x - 368) * c - (z - 490) * s, (x - 368) * s + (z - 490) * c]
    }),
  )
function segment(o, a, b) {
  const [x, z] = a,
    [u, v] = b
  const frame = group(o, (x + u) / 2, 0, (z + v) / 2)
  frame.rotation.y = -Math.atan2(v - z, u - x)
  return [frame, Math.hypot(u - x, v - z)]
}
function gatehouse(o, outline, glass) {
  const shell = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))
  const stone = 0xbeb8a9,
    aluminium = 0x54595a
  const base = mesh(o, new T.ExtrudeGeometry(shell, { depth: 0.74, bevelEnabled: false }), stone, 0, 0, 0)
  base.rotation.x = -pi / 2
  const room = [outline[0], ...outline.slice(16, 19)]
  const roof = new T.Shape(room.map(([x, z]) => new T.Vector2(x, -z)))
  for (const [y, h, color] of [
    [0.73, 0.38, 0x887f77],
    [3.58, 0.23, aluminium],
    [3.81, 0.52, stone],
    [4.33, 0.09, 0x736f68],
  ]) {
    const slab = mesh(o, new T.ExtrudeGeometry(roof, { depth: h, bevelEnabled: false }), color, 0, y, 0)
    slab.rotation.x = -pi / 2
  }
  for (let i = 0; i < 4; i++) {
    const [f, w] = segment(o, room[i], room[(i + 1) % 4])
    box(f, glass, 0, 2.34, 0, w, 2.49, 0.13)
    for (const h of [1.14, 3, 3.55]) box(f, aluminium, 0, h, 0, w, 0.085, 0.21)
    for (let j = 0; j <= 8; j++)
      box(
        f,
        j === 0 ? stone : aluminium,
        (j / 8 - 0.5) * w,
        2.34,
        0,
        j === 0 ? 0.51 : 0.055,
        2.55,
        j === 0 ? 0.51 : 0.22,
      )
    for (const y of [1.06, 3.68, 4.31]) box(f, stone, 0, y, 0, w + 0.34, 0.12, 0.51)
  }
  for (let i = 9; i < 16; i++) {
    const [f, w] = segment(o, outline[i], outline[i + 1])
    box(f, stone, -w / 2, 1.72, 0, 0.23, 2.03, 0.36)
    for (const y of [0.84, 2.49, 2.69]) box(f, aluminium, 0, y, 0, w + 0.08, 0.07, 0.1)
    const n = Math.ceil(w / 0.17)
    for (let j = 0; j < n; j++) box(f, aluminium, w * (j / n - 0.5), 1.74, 0, 0.039, 1.91, 0.045)
  }
}
export function entranceSurface(c, collision) {
  c.save()
  c.translate(368, 490)
  c.rotate(-gateAngle)
  c.fillStyle = collision ? 'white' : '#939393'
  c.fillRect(-22, -51, 44, 107)
  if (!collision) c.fillRect(-57, 53, 119, 13)
  c.fillStyle = collision ? 'black' : '#75a758'
  c.beginPath()
  c.ellipse(0, 40, 7.35, 3.1, 0, 0, 2 * pi)
  c.fill()
  if (collision) {
    c.fillRect(-2, -3, 4, 7)
    for (const outline of wings) {
      c.beginPath()
      for (const [x, z] of outline) c.lineTo(x, z)
      c.closePath()
      c.fill()
    }
    for (const d of [-1, 1]) {
      c.fillRect(d * 5 - 0.44, -4, 0.88, 8)
      for (let j = 0; j < 10; j++) c.fillRect(d * (5 + j * 0.21) - 0.44, 4 + j, 0.88, 1.1)
      c.fillRect(d * 7.84 - 0.7, 10.63, 1.4, 0.74)
      c.fillRect(d * 17.6 - 2.2, -0.62, 4.4, 1.24)
    }
    c.fillRect(-7, 12.25, 14, 1.3)
    c.fillRect(-2, 3.6, 4, 9)
  }
  for (const d of [-1, 1]) c.fillRect(4.1 * d - 0.94, -49.5, 1.88, 27.9)
  c.restore()
}
function nameStone(p) {
  const o = group(p, 0, 0, 40)
  const bed = cyl(o, 0x847c70, 0, 0.14, 0, 1, 0.28, 1, 84)
  bed.scale.set(7.35, 0.28, 3.1)
  const soil = cyl(o, 0x443927, 0, 0.28, 0, 1, 0.08, 1, 84)
  soil.scale.set(7.18, 0.08, 2.96)
  const profile = new T.Shape()
  profile.moveTo(-5.78, 0.2)
  profile.lineTo(-5.55, 1.75)
  profile.bezierCurveTo(-5.4, 2.45, -3.24, 2.98, -2.05, 3.23)
  profile.bezierCurveTo(-0.6, 3.31, 0.5, 2.95, 2.78, 2.8)
  profile.bezierCurveTo(3.96, 2.73, 5.94, 1.83, 5.78, 0.2)
  profile.closePath()
  const g = new T.ExtrudeGeometry(profile, {
    depth: 0.99,
    bevelThickness: 0.31,
    bevelSize: 0.22,
    bevelSegments: 6,
    curveSegments: 32,
  })
  // Break the bevel silhouette while keeping a flat polished lettering panel.
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const edge = T.MathUtils.smoothstep(y, 2.16, 2.94) + T.MathUtils.smoothstep(Math.abs(x), 4.6, 5.9)
    pos.setXYZ(
      i,
      x + edge * 0.042 * Math.sin(4 * y),
      y + edge * (0.036 * Math.sin(2.89 * x) + 0.015 * Math.cos(8 * x)),
      z + edge * 0.045 * Math.sin(3 * x + y) * (1 - T.MathUtils.smoothstep(z, 0.89, 1.29)),
    )
  }
  g.computeVertexNormals()
  const stone = paint(768, 768, (ctx, w, h) => {
    let state = 107
    const noise = () => (state = (state * 16807) % 2147483647) / 2147483647
    const pixels = ctx.createImageData(w, h)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = 4 * (x + y * w),
          u = (2 * pi * x) / w,
          v = (2 * pi * y) / h
        const base = 186 + 4 * Math.sin(3 * u + Math.sin(5 * v)) + 3 * Math.sin(8 * v - 6 * u)
        const value = base + 75 * (noise() - 0.5) + (noise() < 0.09 ? -51 : 0)
        pixels.data[i] = value + 9
        pixels.data[i + 1] = value - 3
        pixels.data[i + 2] = value - 6
        pixels.data[i + 3] = 255
      }
    ctx.putImageData(pixels, 0, 0)
  })
  stone.wrapS = stone.wrapT = T.RepeatWrapping
  stone.repeat.set(0.51, 0.51)
  const m = new T.MeshStandardMaterial({
    map: stone,
    color: 0xeee7e7,
    roughness: 0.84,
    bumpMap: stone,
    bumpScale: 0.05,
  })
  mesh(o, g, m, 0, 0, -0.49)
  const letters = paint(2048, 402, () => {})
  function engrave() {
    const c = letters.image.getContext('2d')
    c.clearRect(0, 0, 2048, 402)
    c.textAlign = 'center'
    const gold = c.createLinearGradient(0, 50, 0, 365)
    gold.addColorStop(0, '#af6b15')
    gold.addColorStop(0.45, '#ffdf76')
    gold.addColorStop(0.78, '#ac7217')
    gold.addColorStop(1, '#ffd268')
    function line(str, font, y, step) {
      c.font = font
      for (let k = 0; k < str.length; k++) {
        const x = 1024 + (k - (str.length - 1) / 2) * step
        c.fillStyle = '#ffe8a1'
        c.fillText(str[k], x, y + 3)
        c.fillStyle = '#613809'
        c.fillText(str[k], x - 3, y - 4)
        c.fillStyle = gold
        c.fillText(str[k], x, y)
      }
    }
    line('安徽工业大学', '275px GateScript, STKaiti, KaiTi, serif', 248, 319)
    line('ANHUI UNIVERSITY OF TECHNOLOGY', 'bold 72px Georgia, serif', 359, 60)
    letters.needsUpdate = true
  }
  engrave()
  const font = new FontFace('GateScript', script.buffer)
  font
    .load()
    .then((f) => {
      document.fonts.add(f)
      engrave()
    })
    .catch(() => {})
  const words = mesh(
    o,
    new T.PlaneGeometry(9.22, 1.84),
    new T.MeshStandardMaterial({
      map: letters,
      alphaTest: 0.34,
      roughness: 0.49,
      metalness: 0.24,
      emissive: 0x4b2300,
      emissiveMap: letters,
    }),
    0,
    1.67,
    0.813,
  )
  words.castShadow = false
  // Warm uplighting on the letter face without additional scene-wide light passes.
  const wash = paint(256, 128, (c) => {
    for (let k = 0; k < 5; k++) {
      const x = 25 + k * 51,
        grad = c.createRadialGradient(x, 124, 3, x, 103, 101)
      grad.addColorStop(0, '#ffc877b0')
      grad.addColorStop(1, '#f2bd7400')
      c.fillStyle = grad
      c.fillRect(0, 0, 256, 128)
    }
  })
  m.emissive.setHex(0xffce8f)
  m.emissiveMap = wash
  m.emissiveIntensity = 0
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      vec2 glowUv=vEmissiveMapUv*vec2(.085,.37)+vec2(.5,-.15);
      totalEmissiveRadiance*=texture2D(emissiveMap,glowUv).rgb;`,
    )
  }

  for (let k = 0; k < 1450; k++) {
    const a = rand() * pi * 2,
      r = 0.58 + rand() * 0.41
    const x = Math.cos(a) * r * 7.18,
      z = Math.sin(a) * r * 2.91
    if (Math.abs(z) < 0.91 && Math.abs(x) < 6) continue
    const y = 0.4 + rand() * 0.16
    ball(o, rand() < 0.4 ? 0x395127 : 0x526e30, x, y - 0.05, z, 0.21, 0.145, 0.18, true)
    for (let i = 0; i < 2; i++)
      ball(
        o,
        [0x922131, 0xdc6577, 0xe98a93, 0xffd135][Math.floor((r - 0.58) * 9.7)],
        x + rand() * 0.18 - 0.09,
        y + 0.11 + rand() * 0.06,
        z + rand() * 0.17 - 0.09,
        0.077,
        0.055,
        0.07,
        true,
      )
  }
  for (const d of [-1, 1]) {
    const palm = group(o, d * 6.16, 0.45, 0.27)
    for (let i = 0; i < 32; i++) {
      const stem = group(palm)
      stem.rotation.y = i * 2.4
      const h = 0.48 + (0.67 * (i % 8)) / 7
      for (let k = 0; k < 7; k++) {
        const t = (k + 0.5) / 7
        const frond = box(
          stem,
          [0x325229, 0x1f462a, 0x49602a][i % 3],
          0,
          h * t * (1.82 - t),
          t * (1.34 - h * 0.56),
          0.18 * Math.sin(pi * t) + 0.028,
          0.024,
          0.235,
        )
        frond.rotation.x = -Math.atan((h * (1.82 - 2 * t)) / (1.34 - h * 0.56))
      }
    }
  }
  for (const x of [-4, -2, 0, 2, 4]) {
    const z = 2.28 * Math.sqrt(1 - (x / 7.2) ** 2)
    const spot = group(o, x, 0.64, z)
    spot.rotation.x = -0.82
    box(spot, 0x454741, 0, 0, 0, 0.44, 0.09, 0.22)
    box(spot, 0xffe3a0, 0, 0.052, 0, 0.36, 0.013, 0.145)
  }
  blob(o, 0, 0, 8, 3.8)
  return m
}
// Collect passing cyclists and walkers for the next frame, independently per lane.
const traffic = [0, 0]
export function approachEntrance(x, z) {
  if (Math.abs(x - 368) > 29 || Math.abs(z - 490) > 28) return
  const u = (x - 368) * Math.cos(gateAngle) - (z - 490) * Math.sin(gateAngle)
  const depth = (x - 368) * Math.sin(gateAngle) + (z - 490) * Math.cos(gateAngle)
  if (Math.abs(u) > 4 && Math.abs(u) < 18) {
    const lane = u > 0 ? 1 : 0
    traffic[lane] = Math.max(traffic[lane], 1 - T.MathUtils.smoothstep(Math.abs(depth), 4, 13))
  }
}
export function entrance(s, plants) {
  const o = group(s, 368, 0, 490)
  o.rotation.y = gateAngle
  const uplights = nameStone(o)
  const blue = 0x365b80,
    white = 0xd9dbd7,
    steel = 0x484b4e
  const window = new T.MeshStandardMaterial({ color: 0x354952, roughness: 0.16, metalness: 0.72 })
  box(o, steel, 0, 0.53, 0, 3.45, 1.06, 4.4)
  box(o, window, 0, 1.84, 0, 3.31, 1.62, 4.25)
  for (let d of [-1, 1]) {
    for (let x of [-1.66, -0.56, 0.56, 1.66]) box(o, steel, x, 1.78, 2.14 * d, 0.071, 1.77, 0.12)
    for (let z of [-1, 0, 1]) box(o, steel, 1.67 * d, 1.78, z, 0.098, 1.77, 0.07)
  }
  box(o, steel, 0, 2.78, 0, 3.9, 0.35, 4.72)
  box(o, blue, 0, 3.02, 0, 4.23, 0.16, 5.05)
  for (let x = -2; x < 2.1; x += 0.25) box(o, blue, x, 3.125, 0, 0.042, 0.058, 5)
  for (const outline of wings) gatehouse(o, outline, window)
  box(o, 0x87877f, 0, 0.09, 0, 3.86, 0.18, 5.46)
  for (const x of [-1.74, 1.74]) {
    box(o, steel, x, 1.46, 2.24, 0.13, 2.84, 0.16)
    rod(o, steel, [x, 2.39, 2.3], [x, 3, 2.97], 0.05)
  }
  box(o, 0x92a0a9, 0, 2.26, 2.23, 3.26, 0.49, 0.045)
  box(o, 0x222329, 0, 2.75, 2.38, 3.65, 0.28, 0.06)
  for (const y of [0.22, 0.96]) box(o, white, 0, y, 12.86, 13.7, 0.042, 0.055)
  for (let j = -34; j <= 34; j++) box(o, white, j * 0.2, 0.58, 12.86, 0.032, 0.78, 0.036)
  for (const x of [-0.72, 1.63]) {
    box(o, steel, x, 0.88, 11.74, 0.055, 1.76, 0.068)
    box(o, steel, x, 0.045, 11.74, 0.79, 0.09, 0.48)
    sign(o, x < 0 ? '人行通道' : '车辆慢行', x, 1.44, 11.79, 1.22, 0.47, '#277799', '#ffffff')
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = 38 + 3.4 * i
      box(o, 0xe7e0cb, d * (9.82 + 0.21 * i), 0.016, z, 0.112, 0.014, 1.93).rotation.y = 0.065 * d
    }
    for (const [a, b] of [
      [
        [5 * d, -4],
        [5 * d, 4],
      ],
      [
        [5 * d, 4],
        [7 * d, 13],
      ],
      [
        [1.78 * d, 3],
        [2.45 * d, 13],
      ],
    ]) {
      const [f, w] = segment(o, a, b)
      for (const y of [0.19, 1]) box(f, white, 0, y, 0, w, 0.061, 0.064)
      for (let j = 0; j < w; j += 0.18) box(f, white, j - w / 2, 0.59, 0, 0.029, 0.81, 0.032)
      for (let j = 0; j <= 4; j++) {
        const x = w * (j / 4 - 0.5)
        box(f, steel, x, 0.054, 0, 0.21, 0.105, 0.4)
        box(f, white, x, 0.52, 0, 0.063, 1.03, 0.065)
      }
    }
    for (const x of [2.45, 7]) {
      cyl(o, white, d * x, 0.61, 13, 0.074, 1.22)
      for (const y of [0.29, 0.66, 1.03]) cyl(o, 0xb83229, d * x, y, 13, 0.079, 0.17)
    }
    for (const x of [1.72, 4.6]) box(o, 0xd96936, d * x, 0.58, 2.9, 0.33, 1.16, 0.41)
    box(o, 0xe2ded3, d * 3.17, 1.05, 2.9, 2.81, 0.09, 0.08)
    for (let k = 0; k < 5; k++) box(o, 0xb92e22, d * (2 + 0.57 * k), 1.05, 2.9, 0.21, 0.095, 0.09)
    for (let j = 0; j < 4; j++) {
      const x = d * (7.39 + j * 0.29)
      cyl(o, 0x414149, x, 0.04, 11, 0.23, 0.08)
      cyl(o, 0xc44335, x, 0.39, 11, 0.18, 0.7, 0.045)
      cyl(o, white, x, 0.47, 11, 0.11, 0.13, 0.085)
    }
    for (let i = 0; i < 16; i++)
      box(o, i % 2 ? 0xe5b54a : 0x383836, d * (4.29 + i * 0.6), 0.043, 1.86, 0.604, 0.086, 0.35)
    for (let i = 0; i < 8; i++) box(o, white, d * (4.7 + 1.18 * i), 0.014, -13, 0.57, 0.013, 3.1)
    for (let i = 0; i < 7; i++)
      box(o, white, d * (4.3 + 0.61 * i), 0.016, 14 + i * 2.52, 0.12, 0.013, 2.11).rotation.y = d * 0.233
    for (let i = 0; i < 6; i++)
      box(o, white, d * (1.63 + i * 0.334), 0.012, 18 + 2.41 * i, 3.3 + i * 0.72, 0.01, 0.29).rotation.y =
        -d * 0.37
    for (let i = 0; i < 8; i++) {
      const x = 15.3 + i * 0.81
      box(o, white, x * d, 0.015, 31, 0.36, 0.013, 3.4)
    }
    for (let j = -49; j < 54; j += 7) {
      if (Math.abs(j) < 11) continue
      const a = gateway(d * (25 + rand() * 2), j)
      plants.tree(...a, 1.28 + rand() * 0.48)
      plants.hedge(...gateway(d * 24.36, j), 6.4, gateAngle + pi / 2, 0.79)
      if ((j + 49) % 21 === 0) plants.lamp(...gateway(d * 20, j))
    }
    for (let j = -35; j < 54; j += 5.93) {
      plants.tree(...gateway(d * (32 + rand() * 4), j), 1.44 + rand() * 0.55)
      plants.tree(...gateway(d * (43 + rand() * 4), j), 1.61 + rand() * 0.5)
    }
    for (const off of [-1, 1]) box(o, 0x958b80, d * 4.1 + off * 0.96, 0.092, -35.55, 0.16, 0.184, 28)
    for (let i = 0; i < 4; i++)
      plants.hedge(...gateway(d * 4.1, -46 + i * 6.94), 6.73, gateAngle + pi / 2, 0.61)
    for (let j = -46; j < -19; j += 6.9) plants.tree(...gateway(d * 4.1, j), 1.26)
  }
  for (let d of [-1, 1]) {
    for (const z of [35, -28]) {
      const pole = group(o, d * 19.8, 0, z)
      cyl(pole, 0x959999, 0, 3.65, 0, 0.085, 7.3, 0.049, 10)
      for (let h of [3.98, 6.39]) box(pole, 0x494a45, 0, h, 0, 2.52, 0.049, 0.055)
      for (let k of [-1, 1]) {
        const v = paint(150, 430, (ctx, w, h) => {
          const sky = ctx.createLinearGradient(0, 0, w, h)
          sky.addColorStop(0, '#113766')
          sky.addColorStop(1, '#318baf')
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, w, h)
          ctx.fillStyle = '#f6edd7'
          ctx.textAlign = 'center'
          ctx.font = 'bold 34px Georgia'
          ctx.fillText('AHUT', 75, 57)
          ctx.font = '42px serif'
          Array.from(k === 1 ? '厚德敏行' : '精工博学').forEach((l, i) => ctx.fillText(l, 75, 148 + i * 64))
          ctx.fillStyle = '#eed394'
          ctx.fillRect(0, 409, w, 21)
        })
        mesh(
          pole,
          new T.PlaneGeometry(1, 2.37),
          new T.MeshLambertMaterial({ map: v, side: T.DoubleSide }),
          k * 0.64,
          5.19,
          0,
        )
      }
    }
  }
  batch(o)
  // Batch each sliding section separately so the scissor leaves can retract.
  const gates = []
  for (const d of [-1, 1]) {
    const end = d > 0 ? 19.88 : 18.06
    const gate = group(o, d * end, 0, 0)
    const span = end - 5.25
    for (let j = 0; j < 30; j++) {
      const x = (-d * j * span) / 30
      for (const z of [-0.19, 0.19]) {
        for (const k of [0, 1])
          rod(gate, 0xa6a8a7, [x, 0.12 + 1.29 * k, z], [x - (d * span) / 30, 1.41 - 1.29 * k, z], 0.032, 6)
      }
      if (j % 3 === 0) {
        box(gate, steel, x, 0.12, 0, 0.16, 0.23, 0.49)
        box(gate, white, x, 0.76, 0, 0.048, 1.31, 0.47)
      }
    }
    box(gate, 0x83898c, -d * span, 0.8, 0, 0.4, 1.6, 0.67)
    box(gate, 0x262e33, -d * span, 1.19, 0.35, 0.32, 0.35, 0.042)
    batch(gate)
    gates.push({ gate, d })
  }
  return (night, pos, flying) => {
    uplights.emissiveIntensity = night * 0.42
    const x = (pos.x - 368) * Math.cos(gateAngle) - (pos.z - 490) * Math.sin(gateAngle)
    const z = (pos.x - 368) * Math.sin(gateAngle) + (pos.z - 490) * Math.cos(gateAngle)
    for (const { gate, d } of gates) {
      const clear = !flying && d * x > 0 ? 1 - T.MathUtils.smoothstep(Math.abs(z), 5, 22) : 0
      const lane = d > 0 ? 1 : 0
      gate.scale.x = 1 - 0.81 * Math.max(clear, traffic[lane])
      traffic[lane] = 0
    }
  }
}
