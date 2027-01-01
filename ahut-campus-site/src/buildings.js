import {outdoorSteps,libraryYaw} from './stairs.js'
import { dormDetail } from './residences.js'
import * as T from 'three'
import { pi, mesh, rand, box, group, cyl, rod, paint, batch, ball, sign } from './art.js'
import wallSrc from '../assets/concrete.jpg'
const plaster = new T.TextureLoader().load(wallSrc)
plaster.wrapS = plaster.wrapT = T.RepeatWrapping
plaster.anisotropy = 4
const limestone = 0xbab5a8,
  charcoal = 0x353a40,
  rail = 0x585d5a
const mirror = new T.MeshStandardMaterial({
  color: 0x344752,
  metalness: 0.68,
  roughness: 0.105,
  envMapIntensity: 0.77,
})
const concrete = new T.MeshLambertMaterial({ color: 0x848580, side: T.DoubleSide })
const styles = {
  dorm: ['#d3cfbf', '#8e8881', '#c3b9a6', 3.25, 3.6],
  newDorm: ['#deded7', '#595f67', '#baa18a', 3.35, 3.9],
  class: ['#c9c3b6', '#918d84', '#dbd6c9', 3.88, 4.2],
  hall: ['#945c48', '#713f34', '#a0735c', 4.65, 3.8],
  lab: ['#aaa99f', '#72777a', '#c6c4b7', 4, 3.8],
  library: ['#958a79', '#625b53', '#a19889', 4.38, 4.2],
}
function facade(style) {
  const [base, dark, accent] = styles[style],
    dorm = /orm/.test(style),
    food = style === 'hall'
  const light = paint(1024, 1024, (c) => {
    c.fillStyle = '#000'
    c.fillRect(0, 0, 1024, 1024)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        if (rand() < 0.47) continue
        const w = food ? 204 : dorm ? 173 : style === 'library' ? 121 : 184,
          x = i * 256 + (256 - w) / 2 - (style === 'newDorm' ? 12 : 0),
          h = food ? 208 : dorm ? 126 : 151,
          y = 256 * j + (food ? 17 : 44)
        c.fillStyle = rand() < 0.32 ? '#e4e4cd' : '#f3c489'
        for (let k = 0; k < 3; k++) {
          const a = x + 5 + (k * (w - 6)) / 3,
            b = (w - 6) / 3 - 4
          c.fillRect(a, y + 6, b, 28)
          c.fillRect(a, y + 38, b, h - 42)
        }
      }
  })
  light.wrapS = light.wrapT = T.RepeatWrapping
  const map = paint(1024, 1024, (c) => {
    const rect = (color, x, y, w, h) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        c.save()
        c.translate(i * 256, j * 256)
        rect(base, 0, 0, 256, 256)
        if (style === 'newDorm') {
          rect('#373c40', 218, 0, 38, 256)
          rect('#9b9383', 0, 6, 256, 9)
        }
        if (!food) {
          for (let v = 0; v < 256; v += 8) {
            rect('#493f3515', 0, v, 256, 0.82)
            for (let t = 0; t < 256; t += 16) rect('#493f3511', t, v, 0.82, 8)
          }
        }
        if (food) {
          rect('#a17058', 0, 0, 256, 256)
          for (let v = 0; v < 256; v += 5)
            for (let u = -11; u < 256; u += 14)
              rect('rgba(60,20,15,' + (0.17 + rand() * 0.13) + ')', u + (v % 2) * 7, v, 13.5, 4.5)
        }
        const w = food ? 204 : dorm ? 173 : style === 'library' ? 121 : 184,
          x = (256 - w) / 2 - (style === 'newDorm' ? 12 : 0),
          h = food ? 208 : dorm ? 126 : 151,
          y = food ? 17 : 44
        rect(accent, 0, 2, 256, 4)
        rect(dark, x - 7, y - 8, w + 14, h + 17)
        rect('#2b2f30', x, y, w, h)
        for (let k = 0; k < 3; k++) {
          let a = x + 5 + (k * (w - 6)) / 3,
            b = (w - 6) / 3 - 4
          const gl = c.createLinearGradient(0, y, 0, h + y)
          gl.addColorStop(0, '#1a242a')
          gl.addColorStop(0.35, ['#425057', '#57616a', '#35464c', '#273538'][Math.floor(rand() * 4)])
          gl.addColorStop(1, '#273236')
          rect(gl, a, y + 6, b, h - 10)
          if (rand() < 0.35) {
            let l = rand() * b
            rect(rand() > 0.6 ? '#807673' : '#777c79', a, y + 8, l, h - 14)
            for (let t = 0; t < l; t += 6) rect('#29272433', a + t, y + 8, 2, h - 14)
          }
          if (rand() < 0.17) rect('#17191b', a, y + 39, b, h - 45)
          rect('#59636a', a - 2, y + 6, 1, h - 10)
        }
        rect('#2a3437', x, y + 34, w, 4)
        rect('#ccc9bf', x - 6, y + h, w + 12, 6)
        if (dorm) {
          rect('#555a5c', x - 10, 184, w + 23, 6)
          rect('#545659', x - 10, 203, w + 23, 2)
          for (let r = x - 9; r < x + w + 14; r += 8) rect('#525554', r, 186, 2, 43)
          rect('#aca99d', 0, 230, 256, 20)
        }
        for (let z = 0; z < 8; z++) {
          const x = rand() * 256,
            w = rand() * 11
          const rain = c.createLinearGradient(0, 0, 0, 100 + rand() * 110)
          rain.addColorStop(0, '#55433018')
          rain.addColorStop(1, '#54412200')
          rect(rain, x, 0, w, 212)
        }
        const g = c.createLinearGradient(0, 0, 0, 66)
        g.addColorStop(0, '#15141466')
        g.addColorStop(1, '#1f1d1b00')
        rect(g, 0, 0, 256, 66)
        c.restore()
      }
    const pixels = c.getImageData(0, 0, 1024, 1024)
    for (let i = 0; i < pixels.data.length; i += 4) {
      let v = (rand() - 0.5) * 13
      for (let j = 0; j < 3; j++) pixels.data[i + j] += v
    }
    c.putImageData(pixels, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const mat = new T.MeshStandardMaterial({
    map,
    roughness: 0.88,
    emissiveMap: light,
    emissive: 0xffe3be,
    emissiveIntensity: 0,
    side: T.DoubleSide,
  })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.wallPattern = { value: plaster }
    shader.fragmentShader =
      'uniform sampler2D wallPattern;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
    vec2 part=fract(vMapUv*4.);
    float old=texture2D(wallPattern,vMapUv*2.7).r;
    float streak=texture2D(wallPattern,vMapUv*vec2(8.7,1.7)).g;
    float dirt=pow(1.-part.y,5.)*.43+pow(part.y,5.)*.23;
    diffuseColor.rgb*=clamp(.34+old*.92+streak*.37,.36,1.28)*(1.-dirt);
    `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
    float glass=1.-smoothstep(.037,.095,diffuseColor.g);
    roughnessFactor=mix(.89,.18,glass);`,
        )
  }
  return mat
}
const palette = Object.fromEntries(Object.keys(styles).map((k) => [k, facade(k)]))
export function litWindows(on) {
  for (const facade of Object.values(palette)) facade.emissiveIntensity = on * 0.54
}
function volume(scene, p, holes, style, levels) {
  const [, , , dy, bay] = styles[style],
    height = levels * dy
  const ring = (a) => a.map(([x, z]) => new T.Vector2(x, -z))
  const shape = new T.Shape(ring(p))
  shape.holes = holes.map((h) => new T.Path(ring(h)))
  const g = new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
  const { position, uv } = g.attributes
  for (let i = g.groups[1].start; i < position.count; i += 6) {
    const a = position.getX(i),
      b = position.getY(i)
    let width = 0
    for (let k = i; k < i + 6; k++)
      width = Math.max(width, Math.hypot(position.getX(k) - a, position.getY(k) - b))
    for (let k = i; k < i + 6; k++)
      uv.setXY(
        k,
        ((Math.hypot(position.getX(k) - a, position.getY(k) - b) / Math.max(0.01, width)) *
          Math.max(1, Math.round(width / bay))) /
          4,
        position.getZ(k) / (dy * 4),
      )
  }
  const m = new T.Mesh(g, [concrete, palette[style]])
  m.rotation.x = -pi / 2
  m.castShadow = m.receiveShadow = true
  scene.add(m)
  return height
}
function edge(p, a, b) {
  const o = group(p, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2)
  o.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0])
  return o
}
function ridge(o, w, h, d) {
  for (let j of [-1, 1]) {
    const m = box(o, 0x464951, 0, h + 1, j * d * 0.25, w + 0.7, 0.21, Math.hypot(d / 2, 2) + 0.6)
    m.rotation.x = j * Math.atan(4 / d)
  }
  box(o, 0x32373b, 0, h + 2, 0, w + 0.83, 0.2, 0.25)
}
export function architecture(scene, houses) {
  for (const [name, n, p, holes] of houses) {
    if (name === '东南门') continue
    const modern = /公寓[MN]/.test(name)
    const style = modern
      ? 'newDorm'
      : /宿舍|公寓/.test(name)
        ? 'dorm'
        : /食堂|餐厅/.test(name)
          ? 'hall'
          : /振华/.test(name)
            ? 'library'
            : /机械|工创|材料|冶金/.test(name)
              ? 'lab'
              : 'class'
    const levels = modern
      ? 5
      : style === 'library'
        ? 6
        : +n || (/食堂|餐厅|澡堂/.test(name) ? 2 : /门/.test(name) ? 1 : 6)
    if (name === '东区阶梯教室') {
      lectureHall(scene, p)
      continue
    }
    const height = volume(scene, p, holes, style, levels),
      o = group(scene),
      dy = styles[style][3]
    const minX = Math.min(...p.map((v) => v[0])),
      maxX = Math.max(...p.map((v) => v[0])),
      minZ = Math.min(...p.map((v) => v[1])),
      maxZ = Math.max(...p.map((v) => v[1]))
    const sense = Math.sign(p.slice(1).reduce((area, [x, z], i) => area + p[i][0] * z - p[i][1] * x, 0))
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1],
        b = p[i],
        w = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (w < 0.7) continue
      const f = edge(o, a, b),
        count = Math.max(1, Math.round(w / styles[style][4]))
      box(f, limestone, 0, height + 0.24, 0, w + 0.18, 0.56, 0.35)
      box(f, 0x717170, 0, 0.36, 0, w, 0.72, 0.23)
      if (w < 9) continue
      const side = -sense
      if (style === 'class' && w > 24) {
        box(f, 0x696961, 0, height + 1.38, side * 0.42, w + 0.64, 0.17, 2.57)
        for (let k = 0; k <= count; k++)
          box(f, 0xa5a399, w * (k / count - 0.5), height + 0.76, 0.12 * side, 0.22, 1.5, 0.4)
        for (let j = 1; j <= levels; j++) {
          box(f, 0x928979, 0, j * dy - 0.39, side * 0.42, w, 0.103, 0.89)
          box(f, 0xd2d0c5, 0, j * dy - 3.01, side * 0.17, w, 0.13, 0.53)
        }
      }
      if (w > 20 && /orm/.test(style)) {
        for (let j = 0; j < levels; j++)
          for (let k = 0; k < count; k++) {
            const x = w * ((k + 0.5) / count - 0.5),
              y = j * dy + 1.93
            const sw = (w / count) * 0.69
            for (const d of [-1, 1]) box(f, 0x8a8881, x + sw * 0.5 * d, y, side * 0.091, 0.089, 1.73, 0.19)
            box(f, 0xd5cfc2, x, y - 0.86, 0.125 * side, sw + 0.15, 0.093, 0.3)
          }
      }
      for (let j = 1; j <= levels; j++) {
        const y = j * dy
        box(f, style === 'hall' ? 0x9f8878 : 0xb7b6b0, 0, y - 0.07, 0, w, 0.2, 0.55)
        if (style === 'dorm' && w > 24) {
          box(f, 0xcac6b9, 0, y - dy + 0.28, 0, w, 0.24, 1.57)
          box(f, rail, 0, y - dy + 1.23, 0.75 * side, w, 0.057, 0.083)
        }
      }
      if (w > 23 && style === 'dorm') {
        const side = -sense
        for (let j = 0; j < levels; j++) {
          const y = j * dy
          box(f, 0x636660, 0, y + 1.215, 0.754 * side, w, 0.06, 0.067)
          box(f, 0x8e908a, 0, y + 0.61, 0.754 * side, w, 0.038, 0.049)
          for (let k = 0; k < count; k++) {
            const x = w * ((k + 0.5) / count - 0.5)
            for (const d of [-1, 1])
              box(f, 0x757775, x + d * 0.88, y + 0.78, 0.754 * side, 0.039, 0.88, 0.04)
            if (!/K[123]|G[1234]|^A#|^B#/.test(name)) continue
            for (let r = -5; r <= 5; r++)
              box(f, 0x74756f, x + r * 0.235, y + 0.86, 0.754 * side, 0.018, 0.7, 0.022)
            if (j && rand() < 0.29) {
              const c = [0x9a9caa, 0x294052, 0xd4ccc2, 0x9e918b, 0x705956][Math.floor(rand() * 5)]
              box(f, c, x + 0.23, y + 0.986, 0.801 * side, 0.68, 0.55, 0.046)
              box(f, c, x + 0.23, y + 1.24, 0.775 * side, 0.7, 0.051, 0.134)
            }
            if (k % 2 === 0) {
              const a = x + 1.23
              box(f, 0xbebdb7, a, y + 2.26, 0.302 * side, 0.77, 0.5, 0.48)
              for (let r = -3; r <= 3; r++)
                box(f, 0x686965, a, y + 2.26 + r * 0.052, 0.549 * side, 0.58, 0.019, 0.029)
            }
          }
        }
        for (let k = 0; k < count; k += 3) {
          let x = w * (k / count - 0.5)
          cyl(f, 0x99978e, x, height * 0.5, 0.837 * side, 0.059, height, 0.059, 8)
          for (let j = 1; j < levels; j++) box(f, 0x71716b, x, j * dy, 0.837 * side, 0.152, 0.079, 0.152)
        }
      }
      if (w < 20) continue
      for (let k = 0; k <= count; k++) {
        const x = w * (k / count - 0.5)
        if (style === 'dorm' || modern) {
          box(
            f,
            modern && k % 3 === 0 ? charcoal : 0xc5c2b5,
            x,
            height / 2,
            0,
            modern ? 0.37 : 0.24,
            height,
            1.07,
          )
          if (modern && k < count && k % 2 === 1)
            for (let j = 1; j < levels; j++) {
              box(f, 0xaaa9a2, x + 0.52, dy * j + 0.68, 0, 0.88, 0.56, 1.02)
              box(f, rail, x + 0.52, dy * j + 0.68, 0, 0.52, 0.39, 1.07)
            }
        } else {
          box(
            f,
            style === 'hall' ? 0x894832 : 0xc9c6bb,
            x,
            height / 2,
            0,
            style === 'hall' ? 0.42 : 0.29,
            height,
            0.85,
          )
          if (style === 'lab') box(f, 0x848582, x + 1, height * 0.68, 0, 0.16, dy * 1.64, 1.47)
        }
      }
    }
    o.userData.buildingDetail = true
    dormDetail(o, name, height)
    if (modern) ridge(group(o, (minX + maxX) / 2, 0, (minZ + maxZ) / 2), maxX - minX, height, maxZ - minZ)
    else if (style === 'dorm' && maxX - minX > 30) {
      const c = /^[ABCD]#/.test(name) ? 0xa34435 : /G[1-4]/.test(name) ? 0x585b5d : 0x665954
      if (maxZ - minZ < 32) {
        for (let i = 1; i < p.length; i++) {
          const a = p[i - 1],
            b = p[i],
            length = b[0] - a[0]
          if (length < 20 || Math.abs(a[1] - b[1]) > 2) continue
          const depth = Math.min(maxZ - minZ, /K[12]/.test(name) ? 15.3 : 19.5)
          const z = (a[1] + b[1]) / 2 + (sense * depth) / 2
          const base = group(o, (b[0] + a[0]) * 0.5, 0, z)
          for (let d of [-1, 1]) {
            const roof = box(
              base,
              c,
              0,
              height + 1.33,
              (d * depth) / 4,
              length + 0.6,
              0.26,
              Math.hypot(depth * 0.5, 2) + 0.65,
            )
            roof.rotation.x = d * Math.atan(4 / depth)
          }
          box(base, 0x514646, 0, height + 2.4, 0, length + 0.58, 0.19, 0.2)
          box(base, 0xbfbdb0, -length * 0.39, height + 1.65, 0, 3.3, 3.4, 4.8)
        }
      }
    } else if (maxX - minX > 25 && style !== 'library') {
      for (let k = 0.22; k < 1; k += 0.54) {
        let x = minX + (maxX - minX) * k,
          z = (minZ + maxZ) / 2
        if (maxZ - minZ < 41) {
          box(o, limestone, x, height + 1.24, z, 5, 2.5, 5)
          box(o, rail, x, height + 2.53, z, 5.49, 0.2, 5.42)
        }
      }
    }
    batch(o)
  }
  library(scene)
  gym(scene)
  for (let [x, z, a, label, w] of [
    [267, -296.35, 0, 'K1 学生公寓', 6],
    [315, -302.82, 0, 'K1', 4],
    [355, -24.9, 0, '第六 · 第七食堂', 11],
    [322.5, -45, -pi / 2, '第六食堂', 8],
    [-37, 275, 2.35, '数理楼', 6],
    [278, -248, -pi / 2, '第九食堂', 7],
  ]) {
    const o = group(scene, x, 0, z)
    o.rotation.y = a
    const count=label==='数理楼'?6:label.includes('食堂')?4:3
    const lift=outdoorSteps(o,{width:w+.16,count,front:2.94+(count-1)*.36,tread:.36,rails:count>=4})
    const raised=group(o,0,lift,0)
    box(raised, 0x363839, 0, 1.58, 0.7, w, 3.16, 0.44)
    for (let j = -2; j <= 2; j++) box(raised, mirror, w * 0.192 * j, 1.5, 0.96, w * 0.182, 2.78, 0.07)
    for (let j = -1; j <= 1; j++) {
      box(raised, rail, j * w * 0.192, 1.48, 1.03, 0.045, 2.78, 0.12)
      for (let d of [-1, 1]) box(raised, 0xb5b8b9, j * w * 0.192 + d * 0.1, 1.32, 1.13, 0.029, 0.58, 0.052)
    }
    box(raised, rail, 0, 2.42, 1.05, w, 0.08, 0.09)
    box(raised, 0x716c63, 0, 3.39, 1, w + 1.3, 0.28, 3.8)
    box(raised, 0x454743, 0, 3.51, 2.93, w + 1.28, 0.59, 0.09)
    sign(raised, label, 0, 3.51, 2.99, w * 0.66, 0.493, '#414542', '#ece7d9')
    for (let d of [-1, 1]) {
      box(o, 0x525759, d * (w / 2 + 0.26), 0.59+lift/2, 2.59, 0.45, 1.18+lift, 0.42)
      box(o, 0x64655b, d * (w / 2 + 1.28), 0.34, 1.4, 1.46, 0.68, 1.41)
      for (let j = 0; j < 35; j++)
        ball(
          o,
          rand() > 0.5 ? 0x475128 : 0x34462a,
          d * (w / 2 + 1.28) + rand() * 1.15 - 0.57,
          0.76 + rand() * 0.35,
          0.8 + rand() * 1.19,
          0.153,
          0.183,
          0.144,
          true,
        )
    }
    box(raised, 0x403d35, -w * 0.3, 1.26, 2.35, 0.11, 0.94, 0.123)
    box(raised, 0x617176, -w * 0.3, 1.67, 2.35, 0.26, 0.33, 0.138, 0.03)
    for (let d of [-1, 1]) box(raised, limestone, (w / 2 + 0.27) * d, 1.66, 2.6, 0.29, 3.31, 0.3)
    for (let d of [-1, 1]) {
      const planter = group(o, d * (w / 2 + 1.28), 0, 1.4)
      for (let j = 0; j < 167; j++) {
        const t = j * 2.39996,
          r = 0.59 * Math.sqrt(j / 167)
        const sprig = ball(
          planter,
          j % 5 === 0 ? 0x953c30 : j % 2 ? 0x596833 : 0x445931,
          Math.cos(t) * r,
          1.22 + rand() * 0.18 - r * 0.26,
          Math.sin(t) * r,
          0.058,
          0.042,
          0.157,
          true,
        )
        sprig.rotation.set(rand(), t, rand() * pi)
      }
    }
    batch(o)
  }
}
const yaw = libraryYaw
function library(scene) {
  const root = group(scene, 104.51, 0, 136.02)
  root.rotation.y = yaw
  const h = 26.28
  // The central curtain wall and the recessed side bays sit behind the full-width brise-soleil.
  box(root, mirror, 0, 14.05, 1.42, 21, 22.5, 0.46)
  for (let j = -6; j <= 6; j++) box(root, 0x5d7480, j * 1.74, 14.1, 1.68, 0.053, 22.6, 0.11)
  for (let j = 0; j <= 14; j++) box(root, 0x75909e, 0, 3.07 + j * 1.58, 1.71, 21, 0.054, 0.09)
  for (let d of [-1, 1]) {
    box(root, 0xd3cebe, d * 66.1, 13.7, 3.75, 1.36, 27.44, 8.8)
    box(root, 0xbfb6a3, d * 10.91, 14, 1.4, 0.96, 25.4, 3.1)
    for (let k = 0; k < 12; k++) {
      let x = d * (13.48 + k * 4.18)
      for (let j = 0; j < 5; j++) {
        const y = 6.45 + j * 4.06
        box(root, 0x50483f, x, y, 0.66, 2.71, 3.04, 0.41)
        box(root, mirror, x, y, 0.88, 2.22, 2.72, 0.045)
        box(root, 0x373b3b, x, y, 0.94, 0.089, 2.75, 0.07)
        box(root, 0x434c4b, x, y + 0.59, 0.94, 2.27, 0.072, 0.09)
        box(root, 0xd3cab9, x, y - 1.51, 1.1, 2.74, 0.11, 0.88)
      }
      box(root, 0x9b9385, x + d * 2.08, 14.5, 0.5, 1.55, 21.1, 1.29)
    }
    box(root, 0x989183, d * 37, 14.3, 0.19, 52, 21.95, 0.43)
    box(root, 0x484e4e, d * 37, 2.28, 0.33, 54, 4.4, 0.36)
  }
  box(root, 0xcac4b5, 0, h + 0.48, 7.67, 133.4, 1.51, 1.07)
  for (let j = -48; j <= 48; j++) box(root, 0xbdbbb2, j * 1.36, h + 0.15, 3.73, 0.32, 0.89, 7.65)
  outdoorSteps(root,{width:112,back:.1,front:11.45,count:21,tread:.39,rise:.176,library:true})
  for (let d of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      let z = 6 + k * 2.27
      box(root, 0x78756c, d * 32, 1.63 - k * 0.38, z, 41, 2.5 - k * 0.27, 2.35)
      box(
        root,
        [0x3e532b, 0x782c28, 0x859032, 0x284127][k],
        d * 32,
        3 - k * 0.52,
        z,
        40.8,
        0.88,
        2.21,
        0.18,
      )
    }
    for (let k = 0; k < 6; k++)
      box(root, 0x9b9686, d * 11.1, 2.11 - 0.31 * k, 2.8 + 1.53 * k, 0.52, 3.97 - 0.6 * k, 1.55)
  }
  const rock = new T.SphereGeometry(1, 48, 32)
  const pts = rock.attributes.position
  for (let i = 0; i < pts.count; i++) {
    const x = pts.getX(i),
      y = pts.getY(i),
      z = pts.getZ(i)
    const v = 1 + 0.045 * Math.sin(8 * x + z) * Math.cos(5 * y) + 0.023 * Math.sin(21 * z + 5 * y)
    const round = (a) => Math.sign(a) * Math.pow(Math.abs(a), 0.65)
    pts.setXYZ(i, 5.12 * round(x) * v, Math.max(-1.37, 1.71 * round(y) * v + 0.28 * x), 1.89 * round(z) * v)
  }
  rock.computeVertexNormals()
  const granite = paint(512, 256, (c, w, h) => {
    const im = c.createImageData(w, h)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v =
          139 +
          rand() * 49 +
          10 * Math.cos(x * 0.29 + Math.sin(y * 0.15 + x)) +
          15 * Math.sin(x * 0.113 + Math.cos(y * 0.087))
        im.data.set([v, v * 0.905, v * 0.765, 255], (y * w + x) * 4)
      }
    c.putImageData(im, 0, 0)
  })
  mesh(root, rock, new T.MeshStandardMaterial({ map: granite, roughness: 0.88 }), 0, 4.33, 6.57)
  // Central planting follows the stepped slope below the engraved boulder.
  const buds = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial(), 5200)
  const bud = new T.Object3D()
  for (let k = 0; k < buds.count; k++) {
    const t = rand(),
      x = (rand() - 0.5) * (10.5 + 6 * t)
    const y = Math.max(0.16, 2.91 - t * 2.89)
    bud.position.set(x, y + rand() * 0.36, 7.1 + 9 * t)
    bud.rotation.set(rand() * 3, rand() * 3, rand() * 3)
    bud.scale.set(0.17 + rand() * 0.14, 0.235, 0.21)
    bud.updateMatrix()
    buds.setMatrixAt(k, bud.matrix)
    buds.setColorAt(
      k,
      new T.Color(
        [0x731f29, 0x781e26, 0x768529, 0x4c6f26, 0xbe4031, 0xc84637, 0x345625][Math.floor(t * 7)],
      ).multiplyScalar(0.65 + rand() * 0.84),
    )
  }
  buds.receiveShadow = buds.castShadow = true
  root.add(buds)
  // South forecourt
  const paving = paint(1024, 1024, (c) => {
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 8; j++) {
        const v = 119 + rand() * 30
        c.fillStyle = 'rgb(' + v + ',' + (v - 3) + ',' + (v - 10) + ')'
        c.fillRect(j * 128, i * 64, 127, 63)
      }
  })
  paving.wrapS = paving.wrapT = T.RepeatWrapping
  paving.repeat.set(15, 10)
  box(root, new T.MeshLambertMaterial({ map: paving }), 0, 0.004, 29, 115, 0.017, 38)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      let x = d * (16 + 12 * j)
      box(root, 0x8e8980, x, 0.27, 23, 10, 0.56, 10)
      box(root, 0x445928, x, 0.74, 23, 9.62, 0.63, 9.61, 0.16)
      box(root, 0x81796e, x, 0.3, 37, 10, 0.56, 4)
      box(root, 0x624232, x, 0.7, 37, 9.64, 0.62, 3.67, 0.16)
    }
    for (let j = 0; j < 5; j++) {
      let x = d * 9,
        z = 14 + j * 8
      cyl(root, 0x494c4a, x, 0.64, z, 0.096, 1.28)
      cyl(root, 0xd2c397, x, 1.19, z, 0.098, 0.1)
    }
  }
  const script = paint(1024, 220, (c) => {
    c.fillStyle = '#862512'
    c.font = 'bold 159px STKaiti, KaiTi, serif'
    c.textAlign = 'center'
    c.fillText('振华图书馆', 512, 163)
  })
  mesh(
    root,
    new T.PlaneGeometry(8.5, 1.76),
    new T.MeshBasicMaterial({ map: script, transparent: true }),
    0,
    4.33,
    8.606,
  )
  batch(root)
}
function gym(s) {
  const o = group(s, -457, 0, 90)
  o.rotation.y = -0.36
  box(o, 0x303238, 0, 12, 0, 49, 24, 90, 3)
  for (let i = -29; i <= 29; i++) {
    const z = i * 1.5
    for (let j = 0; j < 5; j++)
      box(
        o,
        rand() < (z + 50) / 107 + 0.21 ? 0xa12424 : rand() < 0.5 ? 0x51565c : 0x8b9291,
        24.5,
        3.5 + 4 * j,
        z,
        1.37,
        3.91,
        1.46,
      )
  }
  box(o, 0x393e42, 0, 23, 0, 52, 1.85, 92, 0.86)
  box(o, 0x525456, 0, 9, 76, 40, 18, 61)
  for (let j = 0; j <= 10; j++) box(o, 0xbbbcb8, 21, 9, 46 + 5.7 * j, 3, 18, 0.76)
  for (let k = -7; k <= 7; k++) {
    const x = k * 3.16
    box(o, 0x98a0a6, x, 12, -45.42, 0.59, 20, 0.86)
    box(o, 0x98a0a6, x, 23.99, 0, 0.59, 0.52, 85)
  }
  batch(o)
}

// The narrow entrance link runs above the pedestrian court.
function lectureHall(scene, p) {
  const outline = p.filter((_, i) => i !== 39 && i !== 40 && i !== 41)
  const h = volume(scene, outline, [], 'hall', 4)
  const roof = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))
  const m = mesh(
    scene,
    new T.ExtrudeGeometry(roof, { depth: 0.91, bevelEnabled: false }),
    0x3685b4,
    0,
    h,
    0,
  )
  m.rotation.x = -pi / 2
  const o = group(scene)
  for (let i = 1; i < outline.length; i++) {
    const a = outline[i - 1],
      b = outline[i],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    const f = edge(o, a, b)
    box(f, 0x76a1b3, 0, h + 0.51, 0, w + 0.15, 0.44, 2)
    for (let j = 1; j <= 3; j++) box(f, 0xd3c7ac, 0, 4.65 * j, 0, w + 0.18, 0.71, 1.3)
    if (i % 2 === 0) box(f, 0xd4cfc0, 0, h / 2, 0, 0.61, h, 0.92)
  }
  const link = edge(o, p[40], p[39])
  box(link, 0xddd5be, 0, 9, 0, 59, 3.32, 4.57)
  box(link, 0x4e5c60, 0, 9.49, 0, 58.9, 1.53, 4.65)
  for (let k = -17; k < 18; k++) box(link, 0x8f9592, k * 1.62, 9.49, 2.38, 0.062, 1.53, 0.07)
  for (let k = 0; k < 38; k++) {
    const a = outline[k],
      b = outline[k + 1]
    const w = Math.hypot(b[0] - a[0], b[1] - a[1])
    const front = edge(o, a, b)
    box(front, 0x467fa0, 0, h + 0.06, -1.23, w + 0.46, 0.31, 4.3)
    box(front, 0xd8d4c4, 0, h - 0.2, -2.95, w + 0.24, 0.16, 0.31)
  }
  for (let k = -2; k < 3; k++) box(link, 0xdbd2bb, 11 * k, 5.1, 0, 1, 10.2, 1)
  box(link, 0xd9d1bc, 28, 10.35, 0, 6.8, 20.7, 7)
  box(link, 0x43565c, 28, 18.38, 3.54, 4, 2.06, 0.13)
  cyl(link, 0x877d6c, 1, 0.28, -42, 6, 0.56)
  cyl(link, 0x4c6936, 1, 0.64, -42, 5.84, 0.24)
  for (let i = -4; i <= 4; i++)
    for (let k = 0; k < 7; k++) {
      box(link, 0x8e867c, i * 6, 0.026, 6 * k + 4, 5.95, 0.046, 5.95)
      box(link, 0xbdb4a9, i * 6, 0.056, 6 * k + 4, 5.51, 0.019, 5.51)
      box(link, 0x7d6b5b, i * 6, 0.07, 6 * k + 4, 0.81, 0.012, 0.81)
    }
  batch(o)
}
