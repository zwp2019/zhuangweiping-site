import * as T from 'three'
import { group, mesh, box, rod, ball, batch, pi, blob } from './art.js'

export function bicycle(scene, paint = 0xe8a13a) {
  const root = group(scene),
    frame = group(root),
    fork = group(root, 0, 0, 0.52)
  const tires = [],
    pedals = []
  const dark = 0x1c2226,
    silver = 0xb9bdbe
  function ring(parent, r, tube, color, y, z, x = 0) {
    const part = mesh(parent, new T.TorusGeometry(r, tube, 8, 52), color, x, y, z)
    part.rotation.y = pi / 2
  }
  for (const d of [-1, 1]) {
    const wheel = group(d < 0 ? root : fork, 0, 0.342, d < 0 ? -0.52 : 0)
    ring(wheel, 0.32, 0.026, dark, 0, 0)
    ring(wheel, 0.291, 0.011, silver, 0, 0)
    for (let j = 0; j < 28; j++) {
      const a = (j * pi) / 14
      rod(
        wheel,
        0x999ea1,
        [j % 2 ? 0.036 : -0.036, 0, 0],
        [0, 0.29 * Math.cos(a), 0.29 * Math.sin(a)],
        0.0027,
        4,
      )
    }
    rod(wheel, dark, [-0.075, 0, 0], [0.075, 0, 0], 0.026)
    box(wheel, 0xf8bd61, 0, 0.21, 0, 0.019, 0.035, 0.075)
    batch(wheel)
    tires.push(wheel)
    rod(frame, paint, [d * 0.064, 0.34, -0.52], [d * 0.03, 0.314, 0], 0.014)
    rod(frame, paint, [d * 0.064, 0.34, -0.52], [d * 0.02, 0.713, -0.134], 0.012)
    rod(fork, dark, [d * 0.063, 0.341, 0], [d * 0.04, 0.693, -0.094], 0.019)
    rod(fork, dark, [0.163 * d, 1.065, -0.094], [0.319 * d, 1.065, -0.094], 0.023)
    rod(fork, silver, [0.16 * d, 1.083, -0.094], [0.266 * d, 1.087, -0.051], 0.007)
    const crank = group(root)
    rod(crank, dark, [d * 0.081, 0.31, 0], [d * 0.081, 0.31 + d * 0.153, 0], 0.013)
    const platform = group(crank, d * 0.12, 0.31 + d * 0.153, 0)
    box(platform, dark, 0, 0, 0, 0.111, 0.025, 0.084)
    box(platform, 0xdb8e27, 0, 0, -0.044, 0.067, 0.012, 0.006)
    crank.position.y = -0.31
    const axle = group(root, 0, 0.31, 0)
    axle.add(crank)
    pedals.push([axle, platform])
  }
  rod(frame, paint, [0, 0.31, 0], [0, 0.741, -0.139], 0.026)
  rod(frame, silver, [0, 0.72, -0.132], [0, 0.847, -0.164], 0.017)
  ball(frame, dark, 0, 0.845, -0.148, 0.107, 0.039, 0.138)
  rod(frame, paint, [0, 0.31, 0], [0, 0.687, 0.403], 0.03)
  rod(frame, paint, [0, 0.708, -0.124], [0, 0.825, 0.38], 0.02)
  rod(frame, dark, [0, 0.684, 0.422], [0, 0.9, 0.375], 0.032)
  rod(fork, silver, [0, 0.886, -0.14], [0, 1.065, -0.093], 0.015)
  rod(fork, silver, [-0.285, 1.065, -0.094], [0.285, 1.065, -0.094], 0.014)
  ring(frame, 0.091, 0.011, 0x5b6063, 0.31, 0, -0.066)
  for (let d of [-1, 1])
    rod(frame, dark, [-0.065, 0.31 + d * 0.09, 0], [-0.065, 0.34 + d * 0.043, -0.52], 0.006)
  box(frame, 0xb72720, 0, 0.775, -0.202, 0.063, 0.044, 0.027, 0.01)
  batch(frame)
  batch(fork)
  blob(root, 0, 0, 0.32, 1.1)
  for (const d of [-1, 1]) blob(root, 0, d * 0.52, 0.098, 0.26)

  const headlight = new T.MeshBasicMaterial({ color: 0xffefca })
  ball(fork, headlight, 0, 1.054, -0.043, 0.041, 0.036, 0.037)
  const beam = new T.SpotLight(0xffefc8, 0, 19, 0.46, 0.74, 1.7)
  beam.position.set(0, 1.055, 0.58)
  beam.target.position.set(0, 0, 5.8)
  if (paint === 0xe8a13a) scene.add(beam, beam.target)
  function animate(distance, phase, turn, night) {
    fork.rotation.y = turn
    for (const wheel of tires) wheel.rotation.x += distance / 0.346
    for (const [axis, p] of pedals) {
      axis.rotation.x = phase
      p.rotation.x = -phase
    }
    beam.intensity = root.visible ? night * 66 : 0
    if (beam.intensity > 0) {
      beam.position.copy(root.localToWorld(new T.Vector3(0, 1.06, 0.56)))
      beam.target.position.copy(root.localToWorld(new T.Vector3(turn * 3, 0, 5.7)))
    }
  }
  return { root, animate, beam }
}
