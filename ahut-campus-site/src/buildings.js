import { shopfronts } from './retail.js'
import { streetFronts } from './street.js'
import { dormLinks, splitK2, overPassage } from './dormLinks.js'
import {
  eightDoors,
  eightStair,
  outdoorSteps,
  libraryYaw,
  northGate,
  diningWest,
  diningEast,
} from './stairs.js'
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
  color: 0x45606b,
  metalness: 0.68,
  roughness: 0.105,
  envMapIntensity: 1.08,
})
const vestibuleLight = { value: 0 }
const entryGlass = new T.MeshPhysicalMaterial({
  color: 0x789396,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  metalness: 0.23,
  roughness: 0.15,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
  envMapIntensity: 1.34,
})
const lobbyWall = paint(1024, 512, (ctx, w, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#564e40')
  bg.addColorStop(0.3, '#d5cdb9')
  bg.addColorStop(0.75, '#adab9b')
  bg.addColorStop(1, '#79766e')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  const rect = (c, x, y, a, b) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, a, b)
  }
  for (let i = 0; i < 18; i++) rect('#23292633', i * 60, 0, 2, h)
  for (let i = 0; i < 6; i++) rect('#23292633', 0, i * 90, w, 1)
  rect('#536662', 0, 383, w, 98)
  rect('#3d453d', 0, 480, w, 32)
  for (const d of [0, 1]) {
    const x = 48 + 688 * d
    rect('#283a39', x, 117, 238, 193)
    rect('#72958e', x + 6, 123, 226, 181)
    for (let k = 0; k < 4; k++) {
      rect(k === 2 ? '#ebcba6' : '#ece7d5', x + 14 + k * 54, 156, 46, 79)
      for (let i = 0; i < 9; i++) rect('#656961', x + 18 + k * 54, 165 + i * 6, 34 - (i % 3) * 5, 2)
    }
    rect('#544b46', x + 29, 346, 187, 163)
    rect('#897961', x + 33, 349, 179, 158)
    rect('#494741', x + 116, 346, 4, 163)
  }
  rect('#213133', 352, 72, 320, 440)
  rect('#5e7071', 362, 84, 300, 417)
  for (let i = 0; i < 4; i++) {
    rect('#a0b8ba', 371 + i * 73, 91, 64, 259)
    rect('#617678', 371 + i * 73, 164, 64, 6)
    rect('#2e464a', 371 + i * 73, 365, 64, 122)
  }
  rect('#215448', 466, 23, 92, 33)
  ctx.fillStyle = '#efffc9'
  ctx.font = 'bold 19px sans-serif'
  ctx.fillText('安全出口', 474, 47)
})
// Shallow parallax lobby behind the glass. Intersect each view ray with the
// back wall, floor or ceiling in local metres, keeping all doors aligned.
function vestibule(o, w, food, interior = false, backdrop = lobbyWall) {
  const mat = new T.ShaderMaterial({
    uniforms: { wall: { value: backdrop }, widthM: { value: w }, night: vestibuleLight },
    vertexShader: `varying vec2 st; varying vec3 ray;
   void main(){
    st=uv;
    vec4 p=modelMatrix*vec4(position,1.);
    ray=(p.xyz-cameraPosition)*mat3(modelMatrix);
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
    fragmentShader: `uniform sampler2D wall;uniform float widthM,night;
    varying vec2 st;varying vec3 ray;
    void main(){
      vec2 size=vec2(widthM,2.94);
      vec2 p=st*size;
      vec2 d=ray.xy/max(.001,-ray.z);
      vec2 edges=(mix(vec2(0.),size,step(vec2(0.),d))-p)/(d+.000001);
      float t=min(3.85,min(abs(edges.x),abs(edges.y)));
      vec2 h=p+d*t;
      vec3 color=texture2D(wall,clamp(h/size,.0,1.)).rgb;
      if(t<3.849){
        if(abs(edges.x)<abs(edges.y)){
          color=mix(vec3(.085,.12,.115),vec3(.42,.4,.335),step(.97,h.y));
          if(h.y<.14)color*=.24;
        }else{
          vec2 tile=vec2(h.x,t)/.68;
          vec2 grout=abs(fract(tile)-.5);
          color=vec3(.275,.269,.233)*(1.-.26*smoothstep(.47,.497,max(grout.x,grout.y)));
          if(h.y>1.){
            vec2 panel=abs(fract(tile*vec2(.35,.48))-.5);
            if(panel.x<.27&&panel.y<.086)color=vec3(2.6,2.35,1.97);
          }
        }
      }
      color*=.36+.54*night;
      color*=.74+.26*smoothstep(0.,.6,t);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const wall = mesh(o, new T.PlaneGeometry(w, 2.94), mat, 0, 1.51, 0.938)
  wall.castShadow = false
  box(o, 0x32383a, 0, 1.58, 0.7, w, 3.16, 0.44)
  const glass = mesh(o, new T.PlaneGeometry(w, 2.94), entryGlass, 0, 1.51, 0.984)
  glass.castShadow = false
  for (let i = -3; i <= 3; i++) {
    const x = (w * i) / 6
    box(o, 0x313d3e, x, 1.51, 1, 0.054, 2.98, 0.084)
    box(o, 0x758184, x - 0.021, 1.52, 1.045, 0.008, 2.96, 0.009)
  }
  for (let j of [0.1, 2.39, 2.91]) box(o, 0x333b3b, 0, j, 1.001, w, 0.082, 0.09)
  for (let d of [-1, 1]) {
    const x = d * 0.093
    cyl(o, 0xc1b9a9, x, 1.34, 1.128, 0.019, 0.68, 0.019, 12)
    for (let y of [1.06, 1.62]) rod(o, rail, [x, y, 1.02], [x, y, 1.128], 0.016)
    for (let i = 0; i < 3; i++)
      box(
        o,
        food ? 0x8e3928 : 0x587978,
        d * w * 0.25,
        0.88 + 0.05 * i,
        1.008,
        w * 0.493,
        i === 1 ? 0.047 : 0.01,
        0.009,
      )
    for (let y of [0.27, 2.21]) box(o, 0x91938c, d * (w / 6 - 0.06), y, 1.038, 0.093, 0.155, 0.042)
  }
  if (interior) return
  for (let i = -3; i <= 3; i++) box(o, 0x787466, (i * w) / 6, 3.233, 1.55, 0.025, 0.029, 2.64)
  if (!food) {
    sign(o, '入 口', -0.44, 1.53, 1.038, 0.286, 0.167, '#2b5557', '#eef1eb')
    sign(o, '出 口', 0.44, 1.53, 1.038, 0.286, 0.167, '#2b5557', '#eef1eb')
    for (let d of [-1, 1]) box(o, 0xffebc7, d * w * 0.275, 3.209, 1.88, 0.91, 0.028, 0.21)
  }
}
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
  vestibuleLight.value = on
  for (const facade of Object.values(palette)) facade.emissiveIntensity = on * 0.54
}
function volume(scene, p, holes, style, levels, k2 = false) {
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
    // Leave the upper storeys above the two portals and the shared wing seam.
    if (k2) {
      const xs = Array.from({ length: 6 }, (_, j) => position.getX(i + j))
      if (overPassage(Math.min(...xs), Math.max(...xs)))
        for (let k = i; k < i + 6; k++) if (position.getZ(k) < 1) position.setZ(k, dy)
    }
    if (style === 'library') {
      const xs = Array.from({ length: 6 }, (_, j) => position.getX(i + j))
      if (Math.min(...xs) < 100 && Math.max(...xs) > 109)
        for (let k = i; k < i + 6; k++) if (position.getZ(k) < 1) position.setZ(k, 9)
    }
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
    const m = box(o, 0x515a70, 0, h + 1, j * d * 0.25, w + 0.7, 0.21, Math.hypot(d / 2, 2) + 0.6)
    m.rotation.x = j * Math.atan(4 / d)
  }
  box(o, 0x32373b, 0, h + 2, 0, w + 0.83, 0.2, 0.25)
}
export function architecture(scene, houses) {
  for (const [name, n, outline, holes] of houses) {
    const k2 = name.includes('K2'),
      p = k2 ? splitK2(outline) : outline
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
    const diningHall = name === '第六、第七学生食堂' || name === '第八学生食堂'
    const levels =
      name === '东区大学生活动中心'
        ? 4
        : name.includes('创业服务中心')
          ? 2
          : diningHall
            ? 2
            : modern
              ? 5
              : style === 'library'
                ? 6
                : +n || (/食堂|餐厅|澡堂/.test(name) ? 2 : /门/.test(name) ? 1 : 6)
    if (name === '东区阶梯教室') {
      lectureHall(scene, p)
      continue
    }
    const height = volume(scene, p, holes, style, levels, k2),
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
      if (k2 && overPassage(a[0], b[0])) {
        for (let j = 1; j <= levels; j++) box(f, 0xb7b6b0, 0, j * dy - 0.07, 0, w, 0.2, 0.55)
        continue
      }
      box(f, 0x717170, 0, 0.36, 0, w, 0.72, 0.23)
      if (name === '电气楼' && p.length > 40 && i <= 20) {
        // The curved connector has narrow recessed bays, with a continuous projecting cornice.
        for (let j = 0; j < levels; j++) {
          box(f, 0xdad4c5, -w * 0.46, dy * (j + 0.5), -sense * 0.16, 0.195, dy, 0.42)
          box(f, 0xdad4c5, 0, dy * j + 0.82, -sense * 0.17, w + 0.08, 0.17, 0.5)
          box(f, 0x868279, 0, dy * (j + 1) - 0.51, -sense * 0.27, w + 0.095, 0.124, 0.62)
        }
        box(f, 0xcac3b4, 0, height + 0.44, -sense * 0.18, w + 0.19, 0.21, 1.31)
      }
      if (style === 'library' && Math.min(a[0], b[0]) < 100 && Math.max(a[0], b[0]) > 109) continue
      if (w < 9) continue
      const side = -sense
      if (diningHall) {
        // The projecting eastern bay has its own stair portal and glazing.
        if (Math.min(a[0], b[0]) < diningEast.x - 0.1) hallBays(f, w, side, Math.min(a[0], b[0]) > 386)
        continue
      }
      if (style === 'class' && w > 24) {
        box(f, 0x696961, 0, height + 1.38, side * 0.42, w + 0.64, 0.17, 2.57)
        for (let k = 0; k <= count; k++)
          box(f, 0xa5a399, w * (k / count - 0.5), height + 0.76, 0.12 * side, 0.22, 1.5, 0.4)
        for (let j = 1; j <= levels; j++) {
          box(f, 0x928979, 0, j * dy - 0.39, side * 0.42, w, 0.103, 0.89)
          box(f, 0xd2d0c5, 0, j * dy - 3.01, side * 0.17, w, 0.13, 0.53)
        }
      }
      if (modern && w > 20) {
        const bay = w / count
        for (let j = 0; j < levels; j++) {
          const y = j * dy
          box(f, 0xe7e3d8, 0, y + dy - 0.09, side * 0.46, w, 0.22, 1.04)
          for (let k = 0; k < count; k++) {
            const x = bay * (k + 0.5) - w * 0.5
            for (const d of [-1, 1]) {
              box(f, 0xeee9de, x + d * (bay * 0.5 - 0.109), y + dy * 0.5, side * 0.43, 0.225, dy, 0.9)
              box(f, 0x424750, x + d * bay * 0.367, y + 1.99, side * 0.18, 0.096, 1.92, 0.4)
            }
            box(f, 0x3e454e, x, y + 1.024, side * 0.223, bay * 0.76, 0.118, 0.52)
            box(f, 0xf0eadf, x, y + 0.36, side * 0.76, bay - 0.32, 0.65, 0.21)
            box(f, 0x5d6162, x, y + 1.005, side * 0.8, bay - 0.41, 0.058, 0.09)
            for (let d = -3; d <= 3; d++)
              box(f, rail, x + d * bay * 0.107, y + 0.83, side * 0.8, 0.022, 0.34, 0.04)
          }
        }
      }
      if (w > 20 && style === 'dorm') {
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
    if (name === '第六、第七学生食堂') {
      for (const ring of holes) {
        for (let j = 1; j < ring.length; j++) {
          const a = ring[j - 1],
            b = ring[j],
            w = Math.hypot(a[0] - b[0], a[1] - b[1])
          const f = edge(o, a, b)
          box(f, limestone, 0, height + 0.19, 0, w, 0.48, 0.31)
          for (const y of [dy, height]) box(f, 0x968575, 0, y - 0.12, 0, w, 0.24, 0.45)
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
            // Dark collector rows visible on the south slopes across the canal.
            if (d === 1 && /G[1-4]|J[1-3]/.test(name) && length > 36) {
              const bank = group(base, 0, height + 1.33, depth / 4)
              bank.rotation.x = roof.rotation.x
              const count = Math.floor((length - 13) / 2.35)
              for (let j = 0; j < 3; j++) {
                const z = (j - 1) * 2.07
                box(bank, 0x9a9b98, 4, 0.195, z, count * 2.35, 0.105, 1.99)
                for (let k = 0; k < count; k++) {
                  const x = 4 + (k - (count - 1) / 2) * 2.35
                  box(bank, (k + j) % 4 ? 0x344d64 : 0x405d71, x, 0.266, z, 2.26, 0.068, 1.89)
                  box(bank, 0x829097, x, 0.305, z, 0.035, 0.015, 1.89)
                }
              }
            }
          }
          box(base, 0x514646, 0, height + 2.4, 0, length + 0.58, 0.19, 0.2)
          box(base, 0xbfbdb0, -length * 0.39, height + 1.65, 0, 3.3, 3.4, 4.8)
        }
      }
    } else if (maxX - minX > 25 && style !== 'library') {
      for (let k = 0.22; k < 1; k += 0.54) {
        let x = minX + (maxX - minX) * k,
          z = (minZ + maxZ) / 2
        if (maxZ - minZ < 41 && !(name === '电气楼' && p.length > 40)) {
          box(o, limestone, x, height + 1.24, z, 5, 2.5, 5)
          box(o, rail, x, height + 2.53, z, 5.49, 0.2, 5.42)
        }
      }
    }
    batch(o)
  }
  library(scene)
  northLibrary(scene)
  streetFronts(scene, vestibule)
  shopfronts(scene, vestibule)
  dormLinks(scene, vestibule)
  diningEntrance(scene)
  gym(scene)
  for (let [x, z, a, label, w] of [
    ...eightDoors.map(({ x, z, yaw }) => [
      x,
      z,
      yaw,
      Math.cos(yaw) < 0 ? '第八食堂 · 北门' : '第八食堂 · 南门',
      7,
    ]),
    [355, -24.9, 0, '第六 · 第七食堂', 11],
    [322.5, -45, -pi / 2, '第六食堂', 8],
    [-37, 275, 2.35, '数理楼', 6],
    [278, -248, -pi / 2, '第九食堂', 7],
    [-284, -19.7, 0.0048, '研究生食堂', 10],
  ]) {
    const o = group(scene, x, 0, z)
    o.rotation.y = a
    const count = label === '数理楼' ? 6 : label.includes('食堂') ? 4 : 3
    const lift = outdoorSteps(o, {
      width: w + 0.16,
      count,
      front: 2.94 + (count - 1) * 0.36,
      tread: 0.36,
      rails: count >= 4,
    })
    const raised = group(o, 0, lift, 0)
    vestibule(raised, w, label.includes('食堂'))
    box(raised, 0x716c63, 0, 3.39, 1, w + 1.3, 0.28, 3.8)
    box(raised, 0x454743, 0, 3.51, 2.93, w + 1.28, 0.59, 0.09)
    const food = label.includes('食堂')
    sign(raised, label, 0, 3.51, 2.99, w * 0.66, 0.493, food ? '#7b3826' : '#414542', '#fcf1d5')
    if (food) {
      for (const d of [-1, 1]) {
        box(raised, 0x7b3826, w * 0.415 * d, 3.51, 2.99, w * 0.17, 0.49, 0.032)
        sign(
          raised,
          d < 0 ? '节约粮食' : '文明用餐',
          w * 0.383 * d,
          1.62,
          1.036,
          0.895,
          0.28,
          '#9a3c26',
          '#fff9eb',
        )
      }
      for (let k = -6; k <= 6; k++)
        box(raised, 0x895134, (k * (w + 0.97)) / 13, 3.94, 1.12, 0.09, 0.215, 3.47)
      for (let k = -2; k <= 2; k++) box(raised, 0xffecbd, k * w * 0.178, 3.23, 2.05, 1.02, 0.047, 0.194)
    }
    if (label === '数理楼') {
      box(o, 0xbbb6a7, 0, 11.51, -0.95, 5.93, 15.32, 2.92)
      box(o, 0x3a515d, 0, 10.86, 0.59, 4.32, 13.56, 0.22)
      for (let j = 0; j < 9; j++) box(o, 0x939d9b, 0, 4.87 + 1.49 * j, 0.782, 4.32, 0.105, 0.26)
      for (let k = -2; k <= 2; k++) box(o, 0x839290, k * 0.718, 10.89, 0.746, 0.063, 13.51, 0.12)
      for (let j = 1; j <= 4; j++) box(o, 0xddd7c7, 0, 3.9 * j, 0.76, 5.69, 0.4, 0.84)
      box(o, 0x9c998d, 0, 19.22, -0.95, 6.21, 0.19, 3.18)
      const title = sign(o, '数 理 楼', 0, 16.98, 1.29, 6.03, 2.37, 'transparent', '#123b86')
      title.material.alphaTest = 0.3
      for (let k = -1; k <= 1; k++) box(o, 0x67696b, k * 2, 16.14, 1, 0.054, 1.24, 0.059)
    }
    for (let d of [-1, 1]) {
      box(o, 0x525759, d * (w / 2 + 0.26), 0.59 + lift / 2, 2.59, 0.45, 1.18 + lift, 0.42)
      if (label === '第八食堂 · 北门' && x < 70) continue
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
    box(raised, 0x403d35, -w * 0.3, 0.865, 2.35, 0.11, 1.73, 0.123)
    box(raised, 0x222a2d, -w * 0.3, 1.67, 2.35, 0.26, 0.33, 0.138, 0.03)
    box(raised, 0x718a8a, -w * 0.3, 1.684, 2.424, 0.212, 0.215, 0.011)
    box(raised, 0x74c4a3, -w * 0.3, 1.544, 2.426, 0.087, 0.012, 0.012)
    for (let d of [-1, 1]) box(raised, limestone, (w / 2 + 0.27) * d, 1.66, 2.6, 0.29, 3.31, 0.3)
    for (let d of [-1, 1]) {
      if (label === '第八食堂 · 北门' && x < 70) continue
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
// The east end of the dining hall projects beyond the long classroom-facing wall.
function diningEntrance(scene) {
  for (const [gate, title] of [
    [diningWest, '第六食堂'],
    [eightStair, '第八食堂'],
  ]) {
    const west = group(scene, gate.x, 0, gate.z)
    west.rotation.y = gate.yaw
    const level = outdoorSteps(west, {
      width: 7.6,
      count: gate === eightStair ? 27 : 30,
      front: gate === eightStair ? 12.4 : 13.42,
      tread: 0.34,
      rise: gate === eightStair ? 4.65 / 27 : 0.175,
      parapet: true,
    })
    const porch = group(west, 0, level, 0)
    box(porch, 0x533d34, 0, 1.58, 0.47, 8, 3.16, 0.84)
    vestibule(porch, 6.9, true)
    for (const d of [-1, 1]) box(porch, 0x984d39, d * 3.65, 1.59, 1.1, 0.58, 3.2, 1.58)
    box(porch, 0xd2c6ae, 0, 3.39, 1.8, 8.6, 0.52, 3.7)
    sign(porch, title + '   ·   二楼', 0, 3.39, 3.67, 4.8, 0.47, '#644337')
    batch(west)
  }
  const east = group(scene, diningEast.x, 0, diningEast.z)
  east.rotation.y = diningEast.yaw
  const top = outdoorSteps(east, {
    width: 8.6,
    count: 30,
    front: 13.42,
    tread: 0.34,
    rise: 0.175,
    parapet: true,
  })
  const landing = group(east, 0, top, 0)
  const brick = paint(1536, 768, (c, w, h) => {
    c.fillStyle = '#a87a69'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 96; j++)
      for (let i = -1; i < 64; i++) {
        const tone = (i * 13 + j * 23 + i * j) % 18
        c.fillStyle = 'rgb(' + (158 + tone) + ',' + (90 + tone) + ',' + (67 + tone) + ')'
        c.fillRect(24 * i + 12 * (j % 2), 8 * j, 23.3, 7.45)
      }
  })
  brick.anisotropy = 4
  box(east, new T.MeshLambertMaterial({ map: brick }), 0, 4.74, 0.15, 18.37, 9.41, 0.64)
  box(east, 0xe5dbca, 0, 9.42, 0.45, 18.56, 0.72, 0.81)
  box(east, 0x5d5b55, 0, 9.86, 0.49, 18.68, 0.16, 0.94)
  box(east, 0x312e2a, 0, 6.86, 0.57, 10, 3.32, 0.27)
  vestibule(landing, 8.54, true)
  for (const d of [-1, 1]) {
    box(east, 0xa06047, d * 4.98, 4.29, 0.64, 0.72, 8.58, 1.34)
    for (const h of [2.68, 6.99]) {
      const x = d * 6.96
      box(east, 0x4f423d, x, h, 0.51, 1.67, 2.24, 0.12)
      box(east, mirror, x, h, 0.59, 1.49, 2.09, 0.061)
      box(east, 0xb4aa97, x, h, 0.64, 0.053, 2.11, 0.076)
      box(east, 0xb4aa97, x, h + 0.49, 0.64, 1.52, 0.06, 0.076)
      box(east, 0xe0d9c9, x, h - 1.16, 0.68, 1.88, 0.105, 0.53)
    }
    cyl(east, 0x898579, d * 8.65, 4.65, 0.62, 0.077, 9.29)
  }
  box(landing, 0x807e75, 0, 3.31, 1.78, 10.56, 0.24, 3.82)
  box(landing, 0xc3bdb1, 0, 3.62, 3.65, 10.62, 0.85, 0.17)
  sign(landing, '第 六 学 生 食 堂', 0, 3.64, 3.75, 6.5, 0.71, '#bcb6aa', '#382c26')
  for (let k = -4; k <= 4; k++) box(landing, 0x524e4a, k * 1.06, 3.17, 1.84, 0.053, 0.095, 3.23)
  for (const x of [-3, 0, 3]) box(landing, 0xffe7b1, x, 3.09, 2.76, 1.42, 0.052, 0.23)
  batch(east)
}
function hallBays(f, width, side, narrow) {
  const count = Math.round(width / 4.45),
    bay = width / count
  for (const y of [4.57, 9.39]) {
    box(f, 0xddd4c4, 0, y, side * 0.32, width, 0.39, 0.87)
    box(f, rail, 0, y + 0.238, side * 0.36, width, 0.072, 0.96)
  }
  for (let k = 0; k < count; k++) {
    const x = bay * (k + 0.5) - width / 2
    for (const y of [2.48, 7.08]) {
      box(f, 0x9e604a, x, y, side * 0.12, bay, 4.26, 0.29)
      if (narrow) {
        box(f, 0x473a34, x, y, side * 0.28, 1.77, 2.13, 0.13)
        box(f, mirror, x, y, side * 0.38, 1.55, 1.94, 0.087)
        box(f, 0xb2afa6, x, y, side * 0.44, 0.064, 1.94, 0.08)
        box(f, 0x978d80, x, y + 0.38, side * 0.44, 1.68, 0.07, 0.08)
        box(f, 0xe0d7ca, x, y - 1.09, side * 0.45, 1.88, 0.092, 0.52)
        continue
      }
      box(f, 0x493a34, x, y, side * 0.28, bay * 0.78, 2.91, 0.14)
      for (const j of [-1, 0, 1]) {
        const u = x + j * bay * 0.24
        box(f, mirror, u, y, side * 0.36, bay * 0.234, 2.7, 0.06)
        box(f, 0xafa99c, u, y + 0.7, side * 0.42, bay * 0.24, 0.061, 0.071)
      }
      box(f, 0xe5dace, x, y - 1.47, side * 0.48, bay * 0.81, 0.11, 0.6)
    }
    box(f, 0x864735, x - bay / 2, 4.64, side * 0.26, 0.48, 9.24, 0.73)
  }
}
function libraryPortal(root, height, depth) {
  const gate = group(root, 0, height, depth)
  for (const d of [-1, 1]) box(gate, 0x496477, d * 3.1, 1.6, 0.8, 1.5, 3.2, 0.12)
  for (const d of [-1, 1]) {
    for (const x of [2.43, 3.69]) {
      box(gate, 0x563831, d * x, 1.93, 1.35, 0.35, 3.86, 0.69)
      box(gate, 0xe7e2d5, d * x, 4.09, 1.35, 0.26, 0.47, 0.26)
    }
    box(gate, 0x50403b, d * 3.09, 3.3, 1.35, 1.4, 0.32, 0.71)
  }
  box(gate, 0x5f4438, 0, 3.56, 1.35, 5.29, 0.71, 1.29)
  sign(gate, '振 华 图 书 馆', 0, 3.55, 2.007, 4.16, 0.53, '#614438', '#f4e4bb')
}
// The north elevation faces the straight approach road. The lakeside wing sits at a different angle.
function portalWall(root, mat, z, w, yMax, depth, lintel) {
  for (const d of [-1, 1]) box(root, mat, (d * (w + 4.6)) / 4, yMax / 2, z, (w - 4.6) / 2, yMax, depth)
  box(root, mat, 0, (lintel + yMax) / 2, z, 4.6, yMax - lintel, depth)
}
function northLibrary(scene) {
  const root = group(scene, northGate.x, 0, northGate.z)
  root.rotation.y = northGate.yaw
  const top = outdoorSteps(root, {
    width: 18,
    count: 28,
    tread: 0.37,
    rise: 0.17,
    front: 14.86,
    parapet: true,
  })
  const stone = 0xdad3c5
  portalWall(root, 0x38414a, 0.49, 125.7, 26.3, 1.24, 8.15)
  box(root, stone, 0, 24.61, 2.52, 126.13, 4.57, 5.42)
  for (let k = -12; k <= 12; k++) {
    box(root, 0x706f69, k * 4, 24.6, 5.27, 2.82, 2.9, 0.15)
    box(root, mirror, k * 4, 24.6, 5.37, 2.51, 2.62, 0.12)
    box(root, 0xb1aea7, k * 4, 24.6, 5.45, 0.075, 2.64, 0.1)
  }
  for (const d of [-1, 1]) {
    box(root, stone, 57.36 * d, 13.3, 2.47, 11.5, 26.62, 5.58)
    box(root, 0x494744, 58 * d, 13.7, 5.272, 1.17, 22.85, 0.2)
    for (let j = 0; j < 6; j++) box(root, stone, 58 * d, 3.96 * j + 3.44, 5.38, 1.21, 0.81, 0.24)
    for (let i = 0; i < 5; i++) {
      const y = 2.08 + 3.93 * i
      box(root, 0x746e68, 46 * d, y - 1.91, 1.47, 10.97, 0.46, 1.42)
      for (let j = 0; j < 4; j++) box(root, rail, (45.51 + j * 1.65) * d, y, 1.27, 0.086, 3.8, 0.18)
    }
    const wing = group(root, 28 * d, 0, 1.55)
    box(wing, 0xa1998e, 0, 10.01, 0.19, 34, 20, 0.9)
    for (let i = -3; i <= 3; i++)
      for (let k = 0; k < 5; k++) {
        const x = i * 4.72,
          y = 2.14 + k * 3.91
        box(wing, 0x534f49, x, y, 0.72, 3.24, 2.97, 0.17)
        box(wing, mirror, x, y, 0.832, 2.92, 2.76, 0.054)
        box(wing, rail, x, y, 0.92, 0.075, 2.78, 0.09)
        box(wing, rail, x, y + 0.63, 0.92, 2.91, 0.074, 0.09)
        box(wing, stone, x, y - 1.52, 1.02, 3.29, 0.096, 0.54)
      }
    box(root, 0xbcb6aa, d * 10.91, 10.2, 1.95, 0.91, 20.41, 2.03)
  }
  const blueGlass = new T.MeshStandardMaterial({
    color: 0x57879e,
    metalness: 0.47,
    roughness: 0.14,
    envMapIntensity: 1.7,
    emissive: 0x102834,
  })
  portalWall(root, blueGlass, 1.18, 21, 14.2, 0.1, 8.15)
  for (let i = -5; i <= 5; i++) box(root, 0x394850, i * 1.98, 11.2, 1.27, 0.078, 6, 0.08)
  for (let i = 2; i < 6; i++) box(root, 0x394850, 0, 5.23 + i * 1.73, 1.28, 21, 0.068, 0.09)
  for (const h of [13.96, 17.14, 20.3]) {
    box(root, 0x989389, 0, h, 1.84, 21.68, 0.74, 2.28)
    for (let k = -6; k <= 6; k++) box(root, rail, k * 1.58, h + 1.71, 1.41, 0.09, 2.68, 0.14)
  }
  libraryPortal(root, top, 1.03)
  const banner = new T.MeshLambertMaterial({
    map: paint(128, 384, (c, w, h) => {
      c.fillStyle = '#b02e22'
      c.fillRect(0, 0, w, h)
      c.font = 'bold 39px serif'
      c.textAlign = 'center'
      c.fillStyle = '#fff1d9'
      Array.from('安徽工业大学').forEach((letter, i) => c.fillText(letter, w / 2, 76 + i * 51))
    }),
  })
  const cloth = new T.PlaneGeometry(0.87, 2.24)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = 12.6 * d,
        z = 14 + j * 6
      cyl(root, 0x727577, x, 3.37, z, 0.084, 6.75)
      cyl(root, 0xdad7c9, x, 6.78, z, 0.53, 0.072)
      cyl(root, 0xfff5da, x, 6.69, z, 0.42, 0.091)
      for (const side of [-1, 1]) {
        mesh(root, cloth, banner, x + d * 0.54, 4.12, z + side * 0.01).rotation.y = side < 0 ? pi : 0
      }
    }
  }
  batch(root)
}
const yaw = libraryYaw
function library(scene) {
  const root = group(scene, 104.51, 0, 136.02)
  root.rotation.y = yaw
  const h = 26.28
  libraryPortal(root, 3.696, 1.36)
  // The central curtain wall and the recessed side bays sit behind the full-width brise-soleil.
  portalWall(root, mirror, 1.42, 21, 25.3, 0.46, 7.04)
  for (let j = -6; j <= 6; j++) box(root, 0x5d7480, j * 1.74, 16.2, 1.68, 0.053, 18.3, 0.11)
  for (let j = 3; j <= 14; j++) box(root, 0x75909e, 0, 3.07 + j * 1.58, 1.71, 21, 0.054, 0.09)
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
  outdoorSteps(root, {
    width: 112,
    back: 0.1,
    front: 11.45,
    count: 21,
    tread: 0.35,
    rise: 0.176,
    library: true,
  })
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
  for (let i = -4; i <= 4; i++)
    for (let k = 0; k < 7; k++) {
      box(link, 0x8e867c, i * 6, 0.026, 6 * k + 4, 5.95, 0.046, 5.95)
      box(link, 0xbdb4a9, i * 6, 0.056, 6 * k + 4, 5.51, 0.019, 5.51)
      box(link, 0x7d6b5b, i * 6, 0.07, 6 * k + 4, 0.81, 0.012, 0.81)
    }
  batch(o)
}
