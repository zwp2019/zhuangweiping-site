import * as T from 'three'
import { group, ball, rod, mesh, cyl, blob, pi, batch } from './art.js'

// Drills are local to each court. A positive facing direction looks down +Z.
// Tennis is a volley drill. Basketball passes bounce once on the centre line.
const drills = [
  ['tennis', -270.81, 63.43, 5.7, 0.86, 1.29],
  ['volleyball', -260.46, 121.5, 4.2, 1.36, 1.78],
  ['badminton', -260.49, 145.44, 3.8, 0.99, 1.48],
  ['basketball', -254.06, 183.47, 3.55, 0.75, 1.05],
  ['basketball', -273.13, 215.84, 3.2, 0.8, 1.08],
]
function racket(o, tennis) {
  const r = tennis ? 0.123 : 0.095,
    len = tennis ? 0.49 : 0.51
  const frame = mesh(o, new T.TorusGeometry(r, 0.009, 5, 26), tennis ? 0x276d94 : 0xc45c33, -len, 0, 0)
  frame.scale.x = 1.32
  rod(o, 0x333333, [0.065, 0, 0], [-0.16, 0, 0], 0.019)
  for (const d of [-1, 1]) rod(o, 0xe5e7da, [-0.16, 0, 0], [-len + 1.2 * r, d * 0.4 * r, 0], 0.008)
  for (let j = -5; j <= 5; j++) {
    const a = (j * r) / 6,
      b = Math.sqrt(r * r - a * a)
    rod(o, 0xfffbe9, [-len + a * 1.32, -b, 0], [-len + a * 1.32, b, 0], 0.0019, 4)
    rod(o, 0xfffbe9, [-len - b * 1.32, a, 0], [-len + b * 1.32, a, 0], 0.0019, 4)
  }
  batch(o)
}
function equipment(o, kind) {
  const b = group(o)
  if (kind === 'badminton') {
    cyl(b, 0xfbf7e9, 0, 0, 0, 0.012, 0.07, 0.034)
    ball(b, 0xf6ecd8, 0, -0.034, 0, 0.014)
  } else if (kind === 'tennis') ball(b, 0xe3fa39, 0, 0, 0, 0.037)
  else {
    const basket = kind === 'basketball',
      r = basket ? 0.121 : 0.105
    ball(b, basket ? 0xd45e1f : 0xffdb55, 0, 0, 0, r)
    const seam = new T.TorusGeometry(r, basket ? 0.0035 : 0.009, 4, 26)
    for (let j = 0; j < 3; j++) mesh(b, seam, basket ? 0x33231a : 0x1d509e, 0, 0, 0).rotation.y = (j * pi) / 3
  }
  return b
}
function pair(scene, actor, [kind, x, z, distance, period, y], id) {
  const o = group(scene, x, 0, z)
  const bat = kind === 'tennis' || kind === 'badminton',
    basket = kind === 'basketball'
  const players = [1, -1].map((d, i) => {
    const a = actor(o, (id + i) % 2 ? 4 : 5, false, (id * 3 + i + 2) % 9)
    a.root.rotation.y = i * pi
    a.root.position.set(d * (bat ? 0.86 : 0), 0.025, -d * (distance + (bat ? 0.34 : 0.53)))
    const grip = group(a.root)
    if (bat) racket(grip, kind === 'tennis')
    return { a, grip }
  })
  const b = equipment(o, kind),
    shadow = blob(o, 0, 0, 0.17)
  shadow.position.y = 0.035
  return {
    o,
    play(t, pos, obscures) {
      const phase = (t / period + 0.31 * id) % 2
      const f = phase % 1,
        dir = phase < 1 ? 1 : -1
      const height = basket
        ? 0.147 + (y - 0.147) * (1 - 4 * Math.min(f, 1 - f) ** 2)
        : y + 4.905 * period ** 2 * f * (1 - f)
      b.position.set(0, height, (2 * f - 1) * dir * distance)
      b.rotation.x =
        kind === 'badminton' ? Math.atan2(-dir * distance * 2, 9.81 * period ** 2 * (f - 0.5)) : t * 5
      shadow.position.z = b.position.z
      shadow.visible = height < 2.2
      for (const [i, { a, grip }] of players.entries()) {
        const dx = x + a.root.position.x,
          dz = z + a.root.position.z
        a.root.visible = Math.hypot(dx - pos.x, dz - pos.z) > 0.77 && !obscures(dx, dz, 0.52)
        if (!a.root.visible) continue
        const delta = (((phase + 3 - i) % 2) - 1) * period
        const hit = Math.exp(-delta * delta * 25)
        const swing = delta * hit * 3.8
        const reach = bat ? 0.32 + swing : 0.27 + 0.16 * hit
        const height = bat ? y - 0.19 * (1 - hit) : y - 0.39 * (1 - hit)
        grip.position.set(-0.37, height, reach)
        grip.rotation.y = swing
        grip.rotation.z = -0.61 * (1 - hit)
        a.practice(t + i, bat, height, reach, swing)
      }
    },
  }
}
export function practice(scene, actor) {
  const sessions = []
  return (t, pos, obscures, active) => {
    drills.forEach((drill, i) => {
      const near = active && Math.hypot(pos.x - drill[1], pos.z - drill[2]) < 42
      if (near) sessions[i] ??= pair(scene, actor, drill, i)
      if (!sessions[i]) return
      sessions[i].o.visible = near
      if (near) sessions[i].play(t, pos, obscures)
    })
  }
}
