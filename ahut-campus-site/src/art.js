import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { isMobile } from './device.js'
export const pi = Math.PI
let seed = 572
export function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function group(p, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  o.position.set(x, y, z)
  p.add(o)
  return o
}
export function paint(w, h, fn) {
  const scale = isMobile && w * h >= 768 * 768 ? 0.5 : 1
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w * scale))
  c.height = Math.max(1, Math.round(h * scale))
  const ctx = c.getContext('2d')
  if (scale !== 1) ctx.scale(scale, scale)
  fn(ctx, w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = isMobile ? 2 : 4
  return tex
}
const mats = new Map(),
  shapes = new Map()
function material(color) {
  if (color.isMaterial) return color
  if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({ color }))
  return mats.get(color)
}
export function mesh(p, geo, c, x, y, z) {
  let m = new T.Mesh(geo, material(c))
  p.add(m)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = !m.material.transparent
  return m
}
function geometry(k, fn) {
  if (!shapes.has(k)) shapes.set(k, fn())
  return shapes.get(k)
}
const cube = new T.BoxGeometry(),
  globe = new T.SphereGeometry(1, 24, 18),
  leaf = new T.DodecahedronGeometry(1, 0)
export function box(p, c, x, y, z, w, h, d, r = 0) {
  if (r)
    return mesh(
      p,
      geometry([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 3, r)),
      c,
      x,
      y,
      z,
    )
  const m = mesh(p, cube, c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function ball(p, c, x, y, z, w, h = w, d = w, low = false) {
  const m = mesh(p, low ? leaf : globe, c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function cyl(p, c, x, y, z, r, h, top = r, n = 24) {
  let k = top / r
  const m = mesh(
    p,
    geometry('c' + k + ':' + n, () => new T.CylinderGeometry(k, 1, 1, n)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(r, h, r)
  return m
}
export function rod(p, c, a, b, r, n = 8) {
  const v = new T.Vector3(...a),
    d = new T.Vector3(...b).sub(v)
  v.addScaledVector(d, 0.5)
  const m = cyl(p, c, ...v.toArray(), r, d.length(), r, n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  return m
}
export function sign(p, str, x, y, z, w, h, bg = '#18516a', fg = '#fff7ce') {
  const baseW = isMobile ? 384 : 768
  const tex = paint(baseW, Math.max(32, Math.round((baseW * h) / w)), (ctx, W, H) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '1000 ' + Math.min(H * 0.78, W / (str.length + 0.4)) + 'px "PingFang SC",sans-serif'
    ctx.fillText(str, W / 2, H * 0.54)
    ctx.strokeStyle = fg
    ctx.lineWidth = H * 0.006
    ctx.strokeText(str, W / 2, H * 0.54)
  })
  return mesh(p, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }), x, y, z)
}
// Batch repeated scenery, keeping a separate bounding volume for each block.
export function batch(p) {
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert(),
    by = new Map()
  p.traverse((m) => {
    if (!m.isMesh || m.material.map || m.material.transparent || m.isInstancedMesh) return
    // Lambert props can share vertex colours. Keep reflective metals, mapped
    // lighting and custom programs in a separate batch per actual material.
    const k = m.geometry.uuid + ':' + (m.material.isMeshLambertMaterial ? 'diffuse' : m.material.uuid)
    if (!by.has(k)) by.set(k, [])
    by.get(k).push(m)
  })
  for (const ms of by.values()) {
    if (ms.length < 3) continue
    const source = ms[0].material
    const tinted = source.isMeshLambertMaterial
    const a = new T.InstancedMesh(ms[0].geometry, tinted ? material(0xffffff) : source, ms.length)
    a.castShadow = a.receiveShadow = true
    ms.forEach((m, i) => {
      a.setMatrixAt(i, m.matrixWorld.clone().premultiply(inv))
      if (tinted) a.setColorAt(i, m.material.color)
      m.removeFromParent()
    })
    p.add(a)
  }
}
const shade = new T.MeshBasicMaterial({
  map: paint(64, 64, (ctx) => {
    let g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32)
    g.addColorStop(0, '#0d1010ed')
    g.addColorStop(0.65, '#1115106c')
    g.addColorStop(1, '#13161a00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
  }),
  transparent: true,
  depthWrite: false,
  opacity: 0.87,
})
export function blob(p, x, z, r, s = r) {
  const m = mesh(
    p,
    geometry('pl', () => new T.PlaneGeometry()),
    shade,
    x,
    0.018,
    z,
  )
  m.scale.set(r * 2, s * 2, 1)
  m.rotation.x = -pi / 2
  return m
}
