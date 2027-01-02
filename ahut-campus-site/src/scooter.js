import * as T from 'three'
import { group, mesh, box, rod, cyl, ball, batch, blob, pi, sign } from './art.js'

// The origin is between the axles. Forward is local +Z, as for the rider rig.
export function scooter(scene, beam, color = 0x77c8bc) {
  const root = group(scene),
    body = group(root),
    fork = group(root, 0, 0, 0.58)
  root.name = beam ? 'player-scooter' : 'student-scooter'
  const paint = new T.MeshStandardMaterial({ color, metalness: 0.22, roughness: 0.29 })
  const chrome = new T.MeshStandardMaterial({ color: 0xb3c0c6, metalness: 0.78, roughness: 0.24 })
  const dark = 0x20252a,
    trim = 0x383f42,
    seat = 0x4a332c
  const tail = new T.MeshBasicMaterial({ color: 0xa41913 }),
    light = new T.MeshBasicMaterial()
  const wheels = []
  for (const d of [-1, 1]) {
    const rear = d < 0,
      axle = rear ? body : fork
    const z = rear ? -0.54 : 0
    const wheel = group(rear ? root : fork, 0, 0.235, z)
    wheels.push(wheel)
    const tire = mesh(wheel, new T.TorusGeometry(0.184, 0.052, 12, 48), 0x181a1b, 0, 0, 0)
    tire.rotation.y = pi / 2
    tire.scale.z = 1.12
    const hub = (r, width, mat) => {
      cyl(wheel, mat, 0, 0, 0, r, width, r, 36).rotation.z = pi / 2
    }
    hub(0.15, 0.083, chrome)
    hub(0.135, 0.086, dark)
    hub(rear ? 0.104 : 0.063, 0.1, trim)
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3
      box(wheel, 0x9ba8ac, 0, 0.101 * Math.cos(a), 0.101 * Math.sin(a), 0.094, 0.09, 0.016).rotation.x =
        a + 0.23
    }
    batch(wheel)
    // Half-shell mudguards following the circumference of the tyres.
    const guard = mesh(
      axle,
      new T.CylinderGeometry(0.267, 0.267, 0.15, 32, 1, true, -1.32, 2.64),
      paint,
      0,
      0.235,
      z,
    )
    guard.rotation.set(-pi / 2, 0, pi / 2, 'XYZ')
    for (const s of [-1, 1]) {
      const x = s * 0.081
      rod(axle, chrome, [x, 0.233, z], [x, 0.522, z - 0.07], 0.022)
      rod(axle, dark, [x, 0.373, z - 0.035], [x, 0.6, z - 0.094], 0.032)
      if (rear) rod(body, trim, [x, 0.237, z], [x, 0.234, -0.11], 0.037)
    }
    blob(root, 0, z + axle.position.z, 0.116, 0.24)
  }
  blob(root, 0, 0, 0.38, 1.16)
  box(body, paint, 0, 0.192, 0.02, 0.42, 0.134, 0.88, 0.062)
  box(body, dark, 0, 0.259, 0.036, 0.395, 0.043, 0.77, 0.02)
  for (let i = -3; i <= 3; i++) box(body, trim, 0, 0.282, 0.117 + i * 0.054, 0.362, 0.007, 0.018)
  // Battery enclosure, upholstered bench, rear rack and lamp cluster.
  box(body, trim, 0, 0.42, -0.253, 0.34, 0.41, 0.41, 0.085)
  box(body, paint, 0, 0.574, -0.387, 0.433, 0.281, 0.77, 0.133)
  box(body, dark, 0, 0.716, -0.364, 0.398, 0.082, 0.724, 0.04)
  box(body, seat, 0, 0.763, -0.354, 0.39, 0.113, 0.721, 0.055)
  box(body, seat, 0, 0.813, -0.544, 0.385, 0.078, 0.335, 0.039)
  box(body, dark, 0, 0.634, -0.757, 0.327, 0.129, 0.062, 0.031)
  box(body, tail, 0, 0.643, -0.795, 0.273, 0.069, 0.03, 0.014)
  box(body, trim, 0, 0.434, -0.774, 0.191, 0.288, 0.028).rotation.x = -0.17
  if (beam) sign(body, '秀山  ·  01', 0, 0.433, -0.806, 0.218, 0.103, '#245e59', '#f6f5db').rotation.y = pi
  for (const d of [-1, 1]) {
    rod(body, chrome, [d * 0.17, 0.694, -0.547], [d * 0.173, 0.84, -0.794], 0.014)
    box(body, 0xe79c42, d * 0.17, 0.621, -0.752, 0.043, 0.05, 0.048, 0.018)
    box(body, trim, d * 0.217, 0.58, -0.389, 0.009, 0.035, 0.33).rotation.x = 0.1
  }
  rod(body, chrome, [-0.173, 0.84, -0.794], [0.173, 0.84, -0.794], 0.014)
  box(body, dark, 0, 0.551, 0.353, 0.409, 0.708, 0.132, 0.059).rotation.x = 0.095
  box(body, paint, 0, 0.65, 0.433, 0.453, 0.58, 0.159, 0.078).rotation.x = 0.1
  box(body, trim, 0, 0.719, 0.525, 0.104, 0.275, 0.044, 0.02)
  rod(fork, trim, [0, 0.56, -0.081], [0, 1.075, -0.197], 0.05)
  rod(fork, chrome, [-0.32, 1.081, -0.201], [0.32, 1.081, -0.201], 0.017)
  box(fork, paint, 0, 1.084, -0.164, 0.416, 0.166, 0.203, 0.08)
  box(fork, dark, 0, 1.125, -0.254, 0.17, 0.08, 0.029, 0.014).rotation.x = -0.63
  box(fork, 0x72b5c2, 0, 1.137, -0.27, 0.133, 0.056, 0.01).rotation.x = -0.63
  for (const d of [-1, 1]) {
    rod(fork, dark, [d * 0.213, 1.081, -0.2], [d * 0.353, 1.081, -0.2], 0.024)
    rod(fork, chrome, [d * 0.207, 1.086, -0.16], [d * 0.344, 1.092, -0.131], 0.008)
    rod(fork, chrome, [d * 0.176, 1.121, -0.17], [d * 0.316, 1.32, -0.139], 0.009)
    ball(fork, dark, d * 0.33, 1.336, -0.135, 0.08, 0.057, 0.027)
    ball(fork, chrome, d * 0.33, 1.336, -0.149, 0.071, 0.049, 0.021)
    ball(fork, 0xffa643, d * 0.177, 0.808, -0.063, 0.036, 0.077, 0.021)
  }
  ball(fork, trim, 0, 1.077, -0.065, 0.141, 0.071, 0.041)
  ball(fork, light, 0, 1.077, -0.046, 0.119, 0.056, 0.037)
  batch(body)
  fork.remove(wheels[1])
  batch(fork)
  fork.add(wheels[1])
  // Keep the swivelling fork and wheel separate from the rigid body.
  root.visible = false
  const source = new T.Vector3(),
    target = new T.Vector3()
  function animate(distance, phase, turn, night, braking) {
    fork.rotation.y = turn
    for (const wheel of wheels) wheel.rotation.x += distance / 0.235
    tail.color.setHex(braking ? 0xff3420 : night > 0.1 ? 0xef230c : 0x8a1711)
    light.color.setHex(night > 0.1 ? 0xfff8dd : 0xc7d3d5)
    if (!beam) return
    beam.intensity = root.visible ? night * 92 : 0
    if (beam.intensity > 0) {
      beam.position.copy(fork.localToWorld(source.set(0, 1.075, 0.05)))
      beam.target.position.copy(fork.localToWorld(target.set(0, 0, 6.5)))
    }
  }
  return { root, animate }
}
