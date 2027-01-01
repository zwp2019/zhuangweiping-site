import * as T from 'three'
import { group, box, ball, cyl, mesh, paint, rand, batch, pi, sign, rod, blob } from './art.js'
import script from '../assets/gate.ttf'
import granite from '../assets/concrete.jpg'

// Local x follows the two mapped gatehouses, negative z looks into campus.
export const gateAngle = -0.426
export function gateway(x, z) {
  return [
    368 + x * Math.cos(gateAngle) + z * Math.sin(gateAngle),
    490 - x * Math.sin(gateAngle) + z * Math.cos(gateAngle),
  ]
}
export const arrival = ['东南门', ...gateway(8.32, 54.1), gateAngle + 0.02, 0.103]
export function nearGate(x, z) {
  const u = x - 368,
    v = z - 490
  return (
    Math.abs(u * Math.cos(gateAngle) - v * Math.sin(gateAngle)) < 29 &&
    u * Math.sin(gateAngle) + v * Math.cos(gateAngle) > -52
  )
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
  c.fillRect(-2, -4, 4, 9)
  for (const d of [-1, 1]) c.fillRect(4.1 * d - 0.94, -49.5, 1.88, 27.9)
  for (let d of [-1, 1]) {
    c.fillRect(d * 4 - 0.3, -4, 0.6, 17)
    c.fillRect(d * 14 - 0.36, -4, 0.72, 16)
    c.fillRect(d * 19.5 - 4, -0.75, 8, 1.5)
  }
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
  profile.lineTo(-5.71, 1.42)
  profile.bezierCurveTo(-5.45, 2.56, -3.77, 2.68, -2.42, 2.98)
  profile.bezierCurveTo(-0.7, 3.24, 1.15, 2.65, 3.64, 2.48)
  profile.bezierCurveTo(5.77, 2.29, 5.62, 1.65, 5.78, 0.2)
  profile.closePath()
  const g = new T.ExtrudeGeometry(profile, {
    depth: 0.99,
    bevelThickness: 0.31,
    bevelSize: 0.22,
    bevelSegments: 6,
    curveSegments: 32,
  })
  const stone = new T.TextureLoader().load(granite)
  stone.wrapS = stone.wrapT = T.RepeatWrapping
  stone.repeat.set(0.24, 0.18)
  const m = new T.MeshStandardMaterial({
    map: stone,
    color: 0xc7b2a4,
    roughness: 0.84,
    bumpMap: stone,
    bumpScale: 0.51,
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
    line('安徽工业大学', '252px GateScript, STKaiti, KaiTi, serif', 255, 328)
    line('ANHUI UNIVERSITY OF TECHNOLOGY', 'bold 68px Georgia, serif', 361, 64)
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
    new T.PlaneGeometry(9.5, 1.86),
    new T.MeshStandardMaterial({
      map: letters,
      alphaTest: 0.34,
      roughness: 0.49,
      metalness: 0.24,
      emissive: 0x4b2300,
      emissiveMap: letters,
    }),
    0,
    1.51,
    0.822,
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
        [0x8242ba, 0xf1b62a, 0xffdf55, 0xaf235b][Math.floor((r - 0.58) * 9.7)],
        x + rand() * 0.18 - 0.09,
        y + 0.11 + rand() * 0.06,
        z + rand() * 0.17 - 0.09,
        0.077,
        0.055,
        0.07,
        true,
      )
  }
  for (let d of [-1, 1])
    for (let i = 0; i < 40; i++) {
      const a = 2.4 * i,
        l = 0.52 + 0.53 * rand()
      const leaf = ball(
        o,
        0x365630,
        6.14 * d + Math.cos(a) * 0.36,
        0.54 + l * 0.4,
        Math.sin(a) * 0.36,
        0.085,
        l * 0.59,
        0.061,
        true,
      )
      leaf.rotation.set(Math.sin(a), 0, -Math.cos(a))
    }
  blob(o, 0, 0, 8, 3.8)
  return m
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
  sign(o, '安徽工业大学  ·  东南门', 0, 2.75, 2.37, 3.6, 0.34, '#24364d', '#fff')
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = 38 + 3.4 * i
      box(o, 0xe7e0cb, d * (9.82 + 0.21 * i), 0.016, z, 0.112, 0.014, 1.93).rotation.y = 0.065 * d
    }
    const h = group(o, 22 * d, 0, 0)
    box(h, 0xa7a091, 0, 2.1, 0, 7.1, 4.2, 7.28)
    box(h, window, 0, 2.44, 3.67, 6.92, 2.24, 0.16)
    for (let i = -3; i <= 3; i++) box(h, steel, i, 2.44, 3.8, 0.062, 2.24, 0.08)
    box(h, window, -3.57 * d, 2.47, 0, 0.12, 2.18, 6.98)
    for (let j = -3; j <= 3; j++) box(h, steel, -3.66 * d, 2.46, j, 0.11, 2.19, 0.065)
    box(h, 0x7d7a72, 0, 1.27, 0, 7.49, 0.14, 7.65)
    box(h, 0x7d7a72, 0, 0.24, 0, 7.48, 0.48, 7.5)
    box(h, 0x655f57, 0, 4.21, 0, 8.1, 0.29, 8.3)
    box(h, 0xd1c8b9, 0, 4.52, 0, 8.22, 0.36, 8.39)
    for (let k = 0; k < 8; k++) {
      const panel = group(o, d * (26 + 2 * k), 0, 1 + k * k * 0.12)
      panel.rotation.y = -d * Math.atan(k * 0.12)
      box(panel, 0x938779, 0, 0.48, 0, 2.6, 0.96, 0.93)
      for (let j = -4; j < 5; j++) box(panel, steel, j * 0.23, 1.8, 0, 0.055, 2, 0.055)
      box(panel, steel, 0, 2.62, 0, 2.54, 0.07, 0.11)
    }
    for (let x of [4, 14]) {
      box(o, white, d * x, 1, -0.5, 0.077, 0.065, 8)
      box(o, white, d * x, 0.25, -0.5, 0.065, 0.06, 8)
      for (let j = -4; j <= 3; j += 0.19) box(o, white, d * x, 0.63, j, 0.03, 0.78, 0.03)
      for (let j = -4; j <= 12; j += 4) {
        cyl(o, white, d * x, 0.56, j, 0.077, 1.12, 0.077, 8)
        for (let i = 0; i < 3; i++) cyl(o, 0xb7382c, d * x, 0.32 + 0.32 * i, j, 0.08, 0.16, 0.08, 8)
      }
      box(o, white, d * x, 1, 7.5, 0.06, 0.07, 9)
      box(o, white, d * x, 0.23, 7.5, 0.06, 0.07, 9)
      for (let j = 3; j < 12; j += 0.22) box(o, white, d * x, 0.59, j, 0.028, 0.78, 0.028)
    }
    for (let j = 0; j < 11; j++) {
      const x = d * (15.6 + j * 0.27)
      for (let r of [-1, 1]) rod(o, 0x898b8c, [x, 0.13, 0], [x + r * 0.49, 1.37, 0], 0.031, 5)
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
      if (Math.abs(j) < 6) continue
      const a = gateway(d * (23 + rand() * 2), j)
      plants.tree(...a, 1.28 + rand() * 0.48)
      plants.hedge(...gateway(d * 22.36, j), 6.4, gateAngle + pi / 2, 0.79)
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
  return uplights
}
