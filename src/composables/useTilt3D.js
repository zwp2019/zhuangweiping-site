/**
 * Restrained 3D perspective tilt + specular sheen for spatial gallery cards.
 * Skips touch devices and respects prefers-reduced-motion.
 */
export function createTilt3D({
  maxTilt = 4.5,
  perspective = 1100,
  scale = 1.01,
  lift = 4
} = {}) {
  let prefersReduced = null

  function isDisabled(e) {
    if (e?.pointerType === 'touch') return true
    if (prefersReduced === null && typeof window !== 'undefined') {
      prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
    }
    return Boolean(prefersReduced)
  }

  function onPointerMove(e) {
    const el = e.currentTarget
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    el.style.setProperty('--mouse-x', `${x}px`)
    el.style.setProperty('--mouse-y', `${y}px`)

    if (isDisabled(e) || window.innerWidth <= 768) return

    const px = Math.max(-1, Math.min(1, (x / rect.width - 0.5) * 2))
    const py = Math.max(-1, Math.min(1, (y / rect.height - 0.5) * 2))
    const rx = (-py * maxTilt).toFixed(2)
    const ry = (px * maxTilt).toFixed(2)

    el.style.setProperty('--glare-x', `${((px + 1) * 50).toFixed(1)}%`)
    el.style.setProperty('--glare-y', `${((py + 1) * 50).toFixed(1)}%`)
    el.style.setProperty('--glare-opacity', '1')
    el.style.transform = `perspective(${perspective}px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0, -${lift}px, 0) scale3d(${scale}, ${scale}, 1)`
  }

  function onPointerLeave(e) {
    const el = e.currentTarget
    if (!el) return
    el.style.transform = ''
    el.style.setProperty('--glare-opacity', '0')
  }

  return { onPointerMove, onPointerLeave }
}
