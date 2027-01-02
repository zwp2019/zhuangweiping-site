// Use metres along a route for both people in a pair. This keeps them together
// on bends and puts the return trip on the opposite side of the street.
export function path(points, lane, loop = false) {
  const segments = []
  let length = 0
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      dx = points[i][0] - x,
      dz = points[i][1] - z
    const size = Math.hypot(dx, dz)
    if (size < 0.005) continue
    segments.push({ x, z, dx: dx / size, dz: dz / size, start: length, end: length + size, size })
    length += size
  }
  const radius = loop ? 0 : Math.min(lane, length * 0.2)
  const straight = length - 2 * radius
  const half = straight + Math.PI * radius
  return { segments, length, lane, radius, straight, half, period: loop ? length : 2 * half, loop }
}

export function travel(path, distance, side) {
  const { segments, length, lane, radius, straight, half, period, loop } = path
  const t = distance % period,
    sign = !loop && t >= half ? -1 : 1
  const progress = sign === 1 ? t : t - half
  const along = radius + Math.min(progress, straight)
  const s = sign === 1 ? along : length - along
  let i = 0
  while (i < segments.length - 1 && segments[i].end < s) i++
  const h = segments[i]
  let x = h.x + h.dx * (s - h.start),
    z = h.z + h.dz * (s - h.start)
  let dx = sign * h.dx,
    dz = sign * h.dz
  const offset = lane + side
  if (progress > straight && radius > 0) {
    // A semicircle tangent to both lanes replaces instant about-faces.
    const angle = (progress - straight) / radius
    const u = Math.cos(angle),
      v = Math.sin(angle)
    return {
      x: x + offset * (dx * v - dz * u),
      z: z + offset * (dz * v + dx * u),
      dx: dx * u + dz * v,
      dz: dz * u - dx * v,
      turn: 1,
    }
  }
  // Round polyline joins using a quadratic whose tangents match the road.
  const j = s - h.start < h.end - s ? i - 1 : i
  if (j >= 0 && j + 1 < segments.length) {
    const a = segments[j],
      b = segments[j + 1],
      d = s - a.end
    const span = Math.min(5, a.size * 0.5, b.size * 0.5)
    if (Math.abs(d) < span) {
      const f = (d + span) / (2 * span),
        back = span * (1 - f) ** 2,
        ahead = span * f * f
      x = b.x - a.dx * back + b.dx * ahead
      z = b.z - a.dz * back + b.dz * ahead
      const ux = a.dx * (1 - f) + b.dx * f,
        uz = a.dz * (1 - f) + b.dz * f
      const norm = Math.hypot(ux, uz)
      if (norm > 0.01) {
        dx = (sign * ux) / norm
        dz = (sign * uz) / norm
      }
    }
  }
  return { x: x - dz * offset, z: z + dx * offset, dx, dz, turn: 0 }
}
