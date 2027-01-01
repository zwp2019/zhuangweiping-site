import { group, cyl, ball, box, batch, pi } from './art.js'

// Centre of the two rings visible in the overhead view, aligned with the
// forecourt axis and the space between the two flanking carriageways.
export const gardens = [
  { x: 425.5, z: 374.2, r: 6.3 },
  { x: 484.12, z: 247.11, r: 5.92 },
]
export function gardenMap(ctx, solid) {
  for (const { x, z, r } of gardens) {
    ctx.fillStyle = solid ? 'black' : '#699354'
    ctx.beginPath()
    ctx.arc(x, z, r + 0.18, 0, pi * 2)
    ctx.fill()
  }
}
export function lectureGardens(scene) {
  let seed = 164
  const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const [index, { x, z, r }] of gardens.entries()) {
    const root = group(scene, x, 0, z)
    const height = index ? 0.46 : 0.27
    cyl(root, 0x72685b, 0, height / 2, 0, r, height, r, 72)
    cyl(root, 0xc0b9aa, 0, height, 0, r + 0.04, 0.081, r + 0.04, 72)
    cyl(root, 0x574638, 0, height + 0.052, 0, r - 0.24, 0.06, r - 0.24, 72)
    cyl(root, 0x607736, 0, height + 0.108, 0, r - 0.64, 0.073, r - 0.64, 72)
    for (let i = 0; i < 48; i++) {
      const a = (i * pi) / 24
      box(
        root,
        0x776e66,
        Math.sin(a) * (r - 0.1),
        height + 0.041,
        Math.cos(a) * (r - 0.1),
        0.022,
        0.004,
        0.26,
      ).rotation.y = a
    }
    for (let i = 0; i < 610; i++) {
      const a = i * 2.39996,
        rad = Math.sqrt(i / 610) * (r - 0.74)
      const y = height + 0.12 + noise() * 0.14 + 0.42 * (1 - rad / r)
      ball(
        root,
        [0x52662c, 0x73853c, 0x435d26, 0x78883a][i % 4],
        rad * Math.cos(a),
        y,
        rad * Math.sin(a),
        0.47,
        0.31,
        0.43,
        true,
      )
    }
    for (let i = 0; i < 520; i++) {
      const a = i * 2.39996,
        rad = r - 0.38 - noise() * 0.65
      const px = rad * Math.cos(a),
        pz = rad * Math.sin(a)
      ball(root, 0x3e612e, px, height + 0.23, pz, 0.21, 0.17, 0.19, true)
      const flower = rad > r - 0.7 ? 0xe5aa38 : 0xbb3949
      ball(root, flower, px, height + 0.4 + noise() * 0.08, pz, 0.095, 0.064, 0.097, true)
    }
    if (index) {
      // Pruned central evergreen visible through the link.
      cyl(root, 0x51402c, 0, 2.23, 0, 0.28, 4.46, 0.12)
      for (let j = 0; j < 3; j++) {
        const radius = 1.6 - j * 0.34
        for (let k = 0; k < 68; k++) {
          const a = 2.4 * k,
            b = Math.acos(2 * noise() - 1)
          ball(
            root,
            k % 2 ? 0x30502d : 0x496a37,
            radius * Math.sin(b) * Math.cos(a),
            2.25 + 1.31 * j + 0.53 * Math.cos(b),
            radius * Math.sin(b) * Math.sin(a),
            0.55,
            0.54,
            0.57,
            true,
          )
        }
      }
    }
    batch(root)
  }
}
