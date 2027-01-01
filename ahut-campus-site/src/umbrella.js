import * as T from 'three'
import { group, cyl, rod, batch, mesh, pi } from './art.js'

// Eight stitched gores. Bows descend from the hub to the tips; the fabric
// pulls inward and arches a little between consecutive tips.
const spokes = 8,
  slices = 6,
  rings = 5
function fabricPoint(u, v) {
  const a = (u * 2 * pi) / spokes
  const scallop = Math.sin(pi * (u % 1)) * v * v
  const r = 0.622 * v - 0.037 * scallop
  return [Math.cos(a) * r, 0.912 - 0.223 * v * v + 0.019 * scallop, Math.sin(a) * r]
}
function canopy() {
  const positions = [],
    indices = [],
    colors = []
  const stride = spokes * slices + 1
  for (let j = 0; j <= rings; j++) {
    for (let i = 0; i < stride; i++) {
      const k = j * stride + i
      positions.push(...fabricPoint(i / slices, j / rings))
      const c = i % slices === 0 ? 0.68 : 0.94 + 0.035 * Math.cos(i * 1.04)
      colors.push(c, c, c)
      if (i && j) indices.push(k - stride - 1, k - 1, k, k - stride - 1, k, k - stride)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}
const cloth = canopy()
const fabrics = [0x31556a, 0xb65743, 0x385954, 0xbd9765, 0x674d68, 0x878c88].map(
  (color) => new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 0.62, vertexColors: true }),
)
export function umbrella(parent, index) {
  const root = group(parent)
  mesh(root, cloth, fabrics[index % fabrics.length], 0, 0, 0)
  const frame = group(root),
    alloy = 0x424647
  cyl(frame, alloy, 0, 0.49, 0, 0.008, 0.93, 0.008, 8)
  cyl(frame, 0x392e25, 0, 0, 0, 0.019, 0.174, 0.019, 10)
  cyl(frame, alloy, 0, 0.923, 0, 0.021, 0.054, 0.014, 10)
  for (let j = 0; j < spokes; j++) {
    const edge = fabricPoint(j, 1),
      mid = fabricPoint(j, 0.52)
    mid[1] -= 0.012
    rod(frame, alloy, [0, 0.894, 0], mid, 0.005, 4)
    rod(frame, alloy, mid, edge, 0.004, 4)
    rod(frame, alloy, [0, 0.63, 0], mid, 0.004, 4)
  }
  batch(frame)
  return root
}
