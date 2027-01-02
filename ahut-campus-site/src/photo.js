// Campus photo capture, shutter sound, film/Polaroid postcard composition, and export.

export const PHOTO_FRAMES = [
  { id: 'film', label: '胶片水印' },
  { id: 'polaroid', label: '拍立得' },
  { id: 'clean', label: '纯净原图' },
]

export const PHOTO_FILTERS = [
  { id: 'none', label: '原色' },
  { id: 'warm', label: '胶片暖调' },
  { id: 'fresh', label: '清新通透' },
  { id: 'mono', label: '怀旧黑白' },
]

let audioCtx = null
export function playShutterSound() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    audioCtx ??= new Ctx()
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {})
    const now = audioCtx.currentTime

    // Mechanical mirror click + crisp shutter burst.
    const len = Math.floor(audioCtx.sampleRate * 0.06)
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      const t = i / len
      const env = Math.exp(-t * 16) + (t > 0.42 ? Math.exp(-(t - 0.42) * 28) * 0.55 : 0)
      data[i] = (Math.random() * 2 - 1) * env * 0.45
    }
    const noise = audioCtx.createBufferSource()
    noise.buffer = buf
    const filter = audioCtx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(2100, now)
    filter.Q.setValueAtTime(1.1, now)
    const gain = audioCtx.createGain()
    gain.gain.setValueAtTime(0.45, now)
    noise.connect(filter)
    filter.connect(gain)
    gain.connect(audioCtx.destination)
    noise.start(now)

    const osc = audioCtx.createOscillator()
    const og = audioCtx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(210, now)
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.04)
    og.gain.setValueAtTime(0.18, now)
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.045)
    osc.connect(og)
    og.connect(audioCtx.destination)
    osc.start(now)
    osc.stop(now + 0.05)
  } catch {}
}

export function captureCanvasFrame(glCanvas) {
  const copy = document.createElement('canvas')
  copy.width = glCanvas.width || 1280
  copy.height = glCanvas.height || 720
  const ctx = copy.getContext('2d')
  ctx.drawImage(glCanvas, 0, 0, copy.width, copy.height)
  return copy
}

function applyPixelFilter(canvas, filterId) {
  if (filterId === 'none') return canvas
  const w = canvas.width
  const h = canvas.height
  const out = document.createElement('canvas')
  out.width = w
  out.height = h
  const ctx = out.getContext('2d')

  const cssMap = {
    warm: 'contrast(1.06) saturate(1.14) sepia(0.18) brightness(1.02)',
    fresh: 'contrast(1.05) saturate(1.18) brightness(1.05)',
    mono: 'grayscale(1) contrast(1.14) brightness(1.02)',
  }

  let usedNative = false
  if ('filter' in ctx && cssMap[filterId]) {
    ctx.filter = cssMap[filterId]
    ctx.drawImage(canvas, 0, 0)
    ctx.filter = 'none'
    // Safari < 17 ignores ctx.filter silently without throwing; verify support safely.
    usedNative = ctx.filter === 'none' && filterId !== 'mono'
  }
  if (!usedNative) {
    ctx.drawImage(canvas, 0, 0)
    if (filterId === 'mono') {
      const img = ctx.getImageData(0, 0, w, h)
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        const y = Math.min(255, Math.max(0, (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114 - 128) * 1.12 + 131))
        d[i] = d[i + 1] = d[i + 2] = y
      }
      ctx.putImageData(img, 0, 0)
    }
  }

  if (filterId === 'warm') {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.72)
    grad.addColorStop(0, 'rgba(255, 224, 178, 0.06)')
    grad.addColorStop(1, 'rgba(26, 18, 12, 0.22)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  } else if (filterId === 'fresh') {
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, 'rgba(175, 232, 255, 0.07)')
    grad.addColorStop(1, 'rgba(255, 245, 225, 0.06)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  }

  return out
}

function formatToday() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}.${m}.${day}`
}

export function composePhoto(sourceCanvas, options) {
  const {
    frame = 'film',
    filter = 'none',
    place = '秀山校区',
    caption = '',
    campusTime = '',
    skyLabel = '晴天',
    peerCount = 0,
    siteTag = '重返安工大 · 秀山漫游',
  } = options || {}

  const filtered = applyPixelFilter(sourceCanvas, filter)
  const sw = filtered.width
  const sh = filtered.height

  if (frame === 'clean') return filtered

  const today = formatToday()
  const titleLine = (caption || '').trim() || (peerCount > 0 ? `在 ${place} 与 ${peerCount} 位校友合影` : `重返安工大 · ${place}`)
  const metaRight = `${campusTime ? campusTime + ' · ' : ''}${skyLabel} · ${today}`

  if (frame === 'polaroid') {
    const pad = Math.max(24, Math.round(Math.min(sw, sh) * 0.044))
    const chin = Math.max(108, Math.round(sh * 0.175))
    const out = document.createElement('canvas')
    out.width = sw + pad * 2
    out.height = sh + pad + chin
    const ctx = out.getContext('2d')

    // Warm archival Polaroid paper background.
    ctx.fillStyle = '#f6f2e8'
    ctx.fillRect(0, 0, out.width, out.height)

    // Subtle photo recess shadow.
    ctx.save()
    ctx.shadowColor = 'rgba(20, 26, 28, 0.16)'
    ctx.shadowBlur = Math.max(8, Math.round(pad * 0.35))
    ctx.shadowOffsetY = 3
    ctx.drawImage(filtered, pad, pad, sw, sh)
    ctx.restore()

    ctx.strokeStyle = 'rgba(28, 36, 38, 0.12)'
    ctx.lineWidth = Math.max(1.5, Math.round(pad * 0.04))
    ctx.strokeRect(pad, pad, sw, sh)

    const centerX = out.width / 2
    const mainFont = Math.max(24, Math.round(chin * 0.255))
    const subFont = Math.max(15, Math.round(chin * 0.145))

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#1e2a2e'
    ctx.font = `700 ${mainFont}px "Songti SC","STSong","PingFang SC",serif`
    ctx.fillText(titleLine, centerX, pad + sh + chin * 0.42, sw - pad * 0.5)

    ctx.fillStyle = '#6d787a'
    ctx.font = `500 ${subFont}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`
    ctx.fillText(`安徽工业大学 · 秀山校区 · ${place}   |   ${metaRight}`, centerX, pad + sh + chin * 0.74, sw - pad * 0.4)

    return out
  }

  // Default: 'film' cinematic postcard strip at the bottom.
  const isPortrait = sw < sh
  const barH = isPortrait ? Math.max(96, Math.round(sw * 0.24)) : Math.max(88, Math.round(sh * 0.125))
  const out = document.createElement('canvas')
  out.width = sw
  out.height = sh + barH
  const ctx = out.getContext('2d')

  ctx.drawImage(filtered, 0, 0, sw, sh)

  // Subtle bottom vignette on the photo edge for seamless blend.
  const vig = ctx.createLinearGradient(0, sh - barH * 0.85, 0, sh)
  vig.addColorStop(0, 'rgba(13, 21, 26, 0)')
  vig.addColorStop(1, 'rgba(13, 21, 26, 0.36)')
  ctx.fillStyle = vig
  ctx.fillRect(0, sh - barH * 0.85, sw, barH * 0.85)

  // Dark slate film bar.
  ctx.fillStyle = '#111c22'
  ctx.fillRect(0, sh, sw, barH)

  // Warm gold top accent line.
  ctx.fillStyle = 'rgba(255, 211, 145, 0.45)'
  ctx.fillRect(0, sh, sw, Math.max(2, Math.round(barH * 0.02)))

  if (isPortrait) {
    const padX = Math.max(18, Math.round(sw * 0.06))
    const maxW = sw - padX * 2
    const mainSize = Math.max(18, Math.round(barH * 0.24))
    const subSize = Math.max(11, Math.round(barH * 0.145))
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff9ec'
    ctx.font = `700 ${mainSize}px "Songti SC","STSong","PingFang SC",serif`
    ctx.fillText(titleLine, sw / 2, sh + barH * 0.3, maxW)

    ctx.fillStyle = '#b4c5cb'
    ctx.font = `500 ${subSize}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`
    ctx.fillText(`安徽工业大学 · 秀山校区 · ${place}`, sw / 2, sh + barH * 0.58, maxW)

    ctx.fillStyle = '#ffd391'
    ctx.font = `500 ${subSize}px system-ui,"PingFang SC",sans-serif`
    ctx.fillText(`${metaRight}  ·  ${siteTag}`, sw / 2, sh + barH * 0.82, maxW)
    return out
  }

  const padX = Math.max(26, Math.round(sw * 0.032))
  const mainSize = Math.max(22, Math.round(barH * 0.31))
  const subSize = Math.max(13, Math.round(barH * 0.19))

  // Left: gold pill indicator + caption + campus subtitle.
  const accentW = Math.max(4, Math.round(barH * 0.045))
  const accentH = Math.round(barH * 0.52)
  ctx.fillStyle = '#ffd391'
  ctx.fillRect(padX, sh + Math.round((barH - accentH) / 2), accentW, accentH)

  const textX = padX + accentW + Math.max(14, Math.round(barH * 0.16))
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fff9ec'
  ctx.font = `700 ${mainSize}px "Songti SC","STSong","PingFang SC",serif`
  ctx.fillText(titleLine, textX, sh + barH * 0.38, sw * 0.54)

  ctx.fillStyle = '#b4c5cb'
  ctx.font = `500 ${subSize}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`
  ctx.fillText(`安徽工业大学 · 秀山校区 · ${place}`, textX, sh + barH * 0.72, sw * 0.54)

  // Right: timestamp, weather & signature badge.
  ctx.textAlign = 'right'
  ctx.fillStyle = '#ffd391'
  ctx.font = `600 ${Math.round(subSize * 1.05)}px "PingFang SC","Microsoft YaHei",system-ui,sans-serif`
  ctx.fillText(siteTag, sw - padX, sh + barH * 0.38, sw * 0.34)

  ctx.fillStyle = '#9db0b7'
  ctx.font = `500 ${subSize}px system-ui,"PingFang SC",sans-serif`
  ctx.fillText(metaRight, sw - padX, sh + barH * 0.72, sw * 0.34)

  return out
}

export function buildPhotoFilename(place = '秀山校区') {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  const safePlace = String(place || '秀山校区').replace(/[\\/:*?"<>|\s]+/g, '-')
  return `重返安工大-${safePlace}-${stamp}.png`
}

export function downloadCanvasPng(canvas, filename) {
  return new Promise((resolve) => {
    const finish = (url, revoke = false) => {
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.append(a)
      a.click()
      a.remove()
      if (revoke) setTimeout(() => URL.revokeObjectURL(url), 1500)
      resolve(true)
    }
    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (blob) finish(URL.createObjectURL(blob), true)
        else finish(canvas.toDataURL('image/png'), false)
      }, 'image/png')
    } else {
      finish(canvas.toDataURL('image/png'), false)
    }
  })
}

export async function copyCanvasPng(canvas) {
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') return false
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'))
  if (!blob) return false
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
  return true
}
