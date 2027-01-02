import * as T from 'three'
import { actor } from './people.js'
import { bicycle } from './bike.js'
import { scooter } from './scooter.js'
import { maskSensitiveText } from './contentFilter.js'

const AVATAR_LOOKS = [0, 1, 2, 6, 8, 4]
const BIKE_PALETTE = [0xd98f32, 0x4b9fd4, 0xd45b4a, 0x5ab372, 0x8a6fd1, 0xd66f98]
const SCOOTER_PALETTE = [0x6fc4b8, 0xe09562, 0x7aa4df, 0xc789cf, 0x86c478, 0xe07b8f]
const STORAGE_NAME = 'ahut_mp_name_v1'
const SEND_INTERVAL_MS = 60
const IDLE_HEARTBEAT_MS = 950
const BUBBLE_DURATION = 6.5

export const EMOTES = [
  { kind: 'wave', label: '👋 打招呼', bubble: '👋 嗨，校友你好！' },
  { kind: 'bike', label: '🚲 一起骑车', bubble: '🚲 走，骑车逛校园！' },
  { kind: 'photo', label: '📸 合个影', bubble: '📸 来合个影吧！' },
  { kind: 'coffee', label: '☕ 去图书馆', bubble: '☕ 去振华图书馆吗？' },
  { kind: 'cheer', label: '🎓 秀山重聚', bubble: '🎓 久违了，安工大！' },
  { kind: 'heart', label: '❤️ 比心', bubble: '❤️ 怀念秀山校区' },
]

const EMOTE_MAP = Object.fromEntries(EMOTES.map((e) => [e.kind, e]))

const { sin, cos, abs, hypot } = Math
const approach = (current, target, k) =>
  current + Math.atan2(sin(target - current), cos(target - current)) * k

function storageGet(key) {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

function storageSet(key, val) {
  try {
    if (val) localStorage.setItem(key, val)
    else localStorage.removeItem(key)
  } catch {}
}

function resolveServerUrl() {
  const params = new URLSearchParams(location.search)
  const fromQuery = params.get('ws')?.trim()
  if (fromQuery) return fromQuery
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${proto}//${location.host}/ahut-ws`
  }
  return 'wss://zhuangweiping.cn/ahut-ws'
}

function initialRequestedChannel() {
  const params = new URLSearchParams(location.search)
  const line = params.get('line')?.trim()
  if (line) return line.slice(0, 24)
  const room = params.get('room')?.trim()
  if (room) return room.slice(0, 24)
  return ''
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function buildNameTag(name, color) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const font = '600 32px "PingFang SC","Microsoft YaHei",system-ui,sans-serif'
  ctx.font = font
  const textWidth = Math.ceil(ctx.measureText(name).width)
  const padX = 24
  const dotSpace = 24
  const w = Math.max(120, Math.min(540, textWidth + padX * 2 + dotSpace))
  const h = 64
  canvas.width = w
  canvas.height = h

  ctx.font = font
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'

  drawRoundedRect(ctx, 3, 3, w - 6, h - 6, 30)
  ctx.fillStyle = 'rgba(13, 24, 30, 0.84)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)'
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(padX + 6, h / 2, 7.5, 0, Math.PI * 2)
  ctx.fillStyle = color || '#ffd391'
  ctx.fill()

  ctx.fillStyle = '#fff9ec'
  ctx.fillText(name, padX + dotSpace, h / 2 + 1, w - padX * 2 - dotSpace)

  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.minFilter = T.LinearFilter
  tex.magFilter = T.LinearFilter
  return { tex, aspect: w / h }
}

function wrapText(ctx, text, maxWidth) {
  const lines = []
  let line = ''
  for (const ch of text) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = ch
      if (lines.length === 2) break
    } else {
      line = test
    }
  }
  if (line && lines.length < 3) lines.push(line)
  return lines.slice(0, 2)
}

function buildChatBubble(text, accentColor) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const font = '600 30px "PingFang SC","Microsoft YaHei",system-ui,sans-serif'
  ctx.font = font
  const lines = wrapText(ctx, text, 420)
  const lineWidths = lines.map((l) => Math.ceil(ctx.measureText(l).width))
  const contentW = Math.max(96, ...lineWidths)
  const padX = 28
  const padY = 18
  const lineH = 40
  const tailH = 14
  const boxW = contentW + padX * 2
  const boxH = lines.length * lineH + padY * 2
  canvas.width = boxW + 8
  canvas.height = boxH + tailH + 8

  ctx.font = font
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'

  drawRoundedRect(ctx, 4, 4, boxW, boxH, 24)
  ctx.fillStyle = 'rgba(255, 250, 238, 0.96)'
  ctx.fill()
  ctx.lineWidth = 3.5
  ctx.strokeStyle = accentColor || '#ffd391'
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(canvas.width / 2 - 11, boxH + 2)
  ctx.lineTo(canvas.width / 2 + 11, boxH + 2)
  ctx.lineTo(canvas.width / 2, boxH + tailH + 2)
  ctx.closePath()
  ctx.fillStyle = 'rgba(255, 250, 238, 0.96)'
  ctx.fill()

  ctx.fillStyle = '#182428'
  const startY = 4 + padY + lineH / 2
  lines.forEach((line, idx) => {
    ctx.fillText(line, canvas.width / 2, startY + idx * lineH)
  })

  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.minFilter = T.LinearFilter
  tex.magFilter = T.LinearFilter
  return { tex, aspect: canvas.width / canvas.height, lines: lines.length }
}

function disposeSprite(sprite) {
  if (!sprite) return
  sprite.parent?.remove(sprite)
  sprite.material?.map?.dispose()
  sprite.material?.dispose()
}

function hashIndex(str, mod) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h % mod
}

class RemotePeer {
  constructor(info) {
    this.id = info.id
    this.name = info.name || '校友'
    this.color = info.color || '#ffd391'
    this.avatar = Number.isInteger(info.avatar) ? info.avatar : 0
    this.state = {
      scene: 'campus',
      x: 424,
      y: 0,
      z: 277,
      ox: 424,
      oz: 277,
      ry: 0,
      rz: 0,
      sp: 0,
      ride: 0,
      ph: 0,
      st: 0,
      br: 0,
      fly: 0,
      umb: 0,
      place: '东南门',
      ...(info.s || {}),
    }

    this.anchor = new T.Group()
    this.anchor.position.set(this.state.x, this.state.y, this.state.z)
    this.body = new T.Group()
    this.body.rotation.set(0, this.state.ry, this.state.rz, 'YXZ')
    this.anchor.add(this.body)

    this.actor = null
    this.bike = null
    this.scooter = null
    this.ry = this.state.ry
    this.rz = this.state.rz
    this.steer = this.state.st
    this.phase = this.state.ph
    this.speed = this.state.sp
    this.seedIdx = hashIndex(this.id, 6)

    this.nameSprite = null
    this.nameAspect = 2
    this.bubbleSprite = null
    this.bubbleAspect = 2
    this.bubbleLines = 1
    this.bubbleUntil = 0

    this.ensureActor()
    this.rebuildNameTag()
  }

  ensureActor() {
    if (this.actor) {
      this.body.remove(this.actor.root)
      this.actor = null
    }
    const modelIdx = this.avatar % 3
    const look = AVATAR_LOOKS[this.avatar % AVATAR_LOOKS.length]
    this.actor = actor(this.body, modelIdx, false, look)
    this.actor.animate(0, 0, 0, false, 0, 0, false, this.seedIdx, 0)
  }

  ensureVehicle(kind) {
    if (kind === 1 && !this.bike) {
      this.bike = bicycle(this.body, BIKE_PALETTE[this.seedIdx % BIKE_PALETTE.length])
      this.bike.root.visible = false
    } else if (kind === 2 && !this.scooter) {
      this.scooter = scooter(this.body, null, SCOOTER_PALETTE[this.seedIdx % SCOOTER_PALETTE.length])
      this.scooter.root.visible = false
    }
  }

  rebuildNameTag() {
    disposeSprite(this.nameSprite)
    const { tex, aspect } = buildNameTag(this.name, this.color)
    this.nameAspect = aspect
    const mat = new T.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      fog: false,
    })
    this.nameSprite = new T.Sprite(mat)
    this.nameSprite.renderOrder = 60
    this.anchor.add(this.nameSprite)
  }

  showBubble(text, nowSec) {
    disposeSprite(this.bubbleSprite)
    const { tex, aspect, lines } = buildChatBubble(text, this.color)
    this.bubbleAspect = aspect
    this.bubbleLines = lines
    const mat = new T.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      fog: false,
    })
    this.bubbleSprite = new T.Sprite(mat)
    this.bubbleSprite.renderOrder = 65
    this.bubbleUntil = nowSec + BUBBLE_DURATION
    this.anchor.add(this.bubbleSprite)
  }

  applyProfile(name, avatar) {
    let changedName = false
    if (name && name !== this.name) {
      this.name = name
      changedName = true
    }
    if (Number.isInteger(avatar) && avatar >= 0 && avatar < 6 && avatar !== this.avatar) {
      this.avatar = avatar
      this.ensureActor()
    }
    if (changedName) this.rebuildNameTag()
  }

  applyState(nextState) {
    const prevScene = this.state.scene
    this.state = { ...this.state, ...nextState }
    const dist = hypot(this.state.x - this.anchor.position.x, this.state.z - this.anchor.position.z)
    if (prevScene !== this.state.scene || dist > 18) {
      this.anchor.position.set(this.state.x, this.state.y, this.state.z)
      this.ry = this.state.ry
      this.rz = this.state.rz
      this.phase = this.state.ph
      this.steer = this.state.st
      this.speed = this.state.sp
    }
  }

  update(dt, clock, activeScene, activeSceneKey, weather, cameraPos, heightAt, labelsVisible = true) {
    const s = this.state
    const visible = s.scene === activeSceneKey && !s.fly
    if (!visible) {
      if (this.anchor.parent) this.anchor.parent.remove(this.anchor)
      return
    }
    if (this.anchor.parent !== activeScene) activeScene.add(this.anchor)

    const ox = this.anchor.position.x
    const oz = this.anchor.position.z
    if (dt > 0) {
      this.anchor.position.x = T.MathUtils.damp(this.anchor.position.x, s.x, 12, dt)
      this.anchor.position.y = T.MathUtils.damp(this.anchor.position.y, s.y, 14, dt)
      this.anchor.position.z = T.MathUtils.damp(this.anchor.position.z, s.z, 12, dt)
      this.ry = approach(this.ry, s.ry, 1 - Math.exp(-dt * 14))
      this.rz = T.MathUtils.damp(this.rz, s.ride ? s.rz : 0, 10, dt)
      this.steer = T.MathUtils.damp(this.steer, s.ride ? s.st : 0, 10, dt)
      this.speed = T.MathUtils.damp(this.speed, s.sp, 10, dt)
    }

    this.body.rotation.set(0, this.ry, this.rz, 'YXZ')

    const moved = hypot(this.anchor.position.x - ox, this.anchor.position.z - oz)
    const remaining = hypot(s.x - this.anchor.position.x, s.z - this.anchor.position.z)
    const dir = s.sp < -0.05 ? -1 : 1
    if (s.ride) {
      this.phase += (moved * dir) / 1.03
      if (abs(s.ph - this.phase) > 2.5) this.phase = s.ph
    }

    const isIndoor = activeSceneKey !== 'campus'
    const ridingMode = isIndoor ? false : s.ride === 2 ? 'electric' : s.ride === 1 ? 'bicycle' : false
    const animSpeed =
      abs(s.sp) < 0.05 && remaining < 0.05 ? 0 : Math.max(abs(this.speed), dt > 0 ? moved / dt : 0)

    this.actor.animate(
      dt,
      clock + this.seedIdx * 0.7,
      animSpeed,
      ridingMode,
      this.phase,
      this.steer,
      !!s.umb && !isIndoor && !ridingMode,
      this.seedIdx,
      0,
    )

    if (!ridingMode && heightAt && (activeSceneKey === '数理楼楼梯间' || (!isIndoor && this.anchor.position.y > 0.05))) {
      const baseY = this.anchor.position.y
      this.actor.plantFeet((x, z) => {
        const g = heightAt(x, z, baseY)
        return g == null ? null : g - baseY
      })
    }

    if (ridingMode === 'bicycle') {
      this.ensureVehicle(1)
      this.bike.root.visible = true
      if (this.scooter) this.scooter.root.visible = false
      this.bike.animate(moved * dir, this.phase, this.steer, 0)
    } else if (ridingMode === 'electric') {
      this.ensureVehicle(2)
      this.scooter.root.visible = true
      if (this.bike) this.bike.root.visible = false
      this.scooter.animate(moved * dir, this.phase, this.steer, weather.night, !!s.br)
    } else {
      if (this.bike) this.bike.root.visible = false
      if (this.scooter) this.scooter.root.visible = false
    }

    const camDist = cameraPos.distanceTo(this.anchor.position)
    const tagVisible = labelsVisible && camDist < 95
    const fade = camDist < 68 ? 1 : Math.max(0, 1 - (camDist - 68) / 27)
    const baseY = ridingMode ? 2.24 : 2.04
    const distScale = T.MathUtils.clamp(0.24 + camDist * 0.0085, 0.25, 0.85)

    if (this.nameSprite) {
      this.nameSprite.visible = tagVisible
      if (tagVisible) {
        this.nameSprite.position.set(0, baseY, 0)
        this.nameSprite.scale.set(distScale * this.nameAspect, distScale, 1)
        this.nameSprite.material.opacity = fade
      }
    }

    if (this.bubbleSprite) {
      const left = this.bubbleUntil - clock
      if (left <= 0) {
        disposeSprite(this.bubbleSprite)
        this.bubbleSprite = null
      } else {
        const bubbleFade = Math.min(1, left / 0.8) * fade
        const h = distScale * (this.bubbleLines > 1 ? 1.55 : 1.15)
        this.bubbleSprite.visible = tagVisible
        if (tagVisible) {
          this.bubbleSprite.position.set(0, baseY + distScale * 0.55 + h * 0.48, 0)
          this.bubbleSprite.scale.set(h * this.bubbleAspect, h, 1)
          this.bubbleSprite.material.opacity = bubbleFade
        }
      }
    }
  }

  dispose() {
    this.anchor.parent?.remove(this.anchor)
    disposeSprite(this.nameSprite)
    disposeSprite(this.bubbleSprite)
    this.nameSprite = null
    this.bubbleSprite = null
  }
}

export function createMultiplayer(hooks) {
  const peers = new Map()
  let ws = null
  let status = 'offline'
  let manualOffline = false
  let reconnectTimer = null
  let reconnectDelay = 2000
  let pingTimer = null
  let lastSendAt = 0
  let lastSentKey = ''
  let latencyMs = null

  let selfId = null
  let selfColor = '#ffd391'
  let selfName = storageGet(STORAGE_NAME).trim().slice(0, 16)
  let requestedChannel = initialRequestedChannel()
  let channelKey = ''
  let channelLabel = '秀山校区'
  let totalOnline = 1
  const serverUrl = resolveServerUrl()
  let latestClock = 0

  let localNameSprite = null
  let localNameAspect = 2
  let localNameKey = ''
  let localBubble = null
  let localBubbleAspect = 2
  let localBubbleLines = 1
  let localBubbleUntil = 0
  let labelsVisible = true

  function ensureLocalNameTag() {
    const label = (selfName || '').trim() || '秀山校友'
    const color = selfColor || '#ffd391'
    const key = label + '|' + color
    if (localNameSprite && localNameKey === key) return
    disposeSprite(localNameSprite)
    const { tex, aspect } = buildNameTag(label, color)
    localNameAspect = aspect
    localNameKey = key
    const mat = new T.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      fog: false,
    })
    localNameSprite = new T.Sprite(mat)
    localNameSprite.renderOrder = 60
  }

  function notify() {
    hooks.onStatusChange?.(getSnapshot())
  }

  function clearPeers() {
    for (const p of peers.values()) p.dispose()
    peers.clear()
  }

  function getSnapshot() {
    const list = []
    for (const p of peers.values()) {
      list.push({
        id: p.id,
        name: p.name,
        color: p.color,
        avatar: p.avatar,
        scene: p.state.scene,
        place: p.state.place,
        x: p.state.x,
        y: p.state.y,
        z: p.state.z,
        ox: p.state.ox,
        oz: p.state.oz,
        ride: p.state.ride,
        fly: p.state.fly,
      })
    }
    const localCount = status === 'online' ? peers.size + 1 : 1
    return {
      status,
      selfId,
      selfName: selfName || '秀山校友',
      selfColor,
      channel: channelKey,
      label: channelLabel || '秀山校区',
      onlineCount: localCount,
      totalOnline: status === 'online' ? Math.max(localCount, totalOnline) : 1,
      latencyMs,
      peers: list,
    }
  }

  function sendJson(obj) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return false
    try {
      ws.send(JSON.stringify(obj))
      return true
    } catch {
      return false
    }
  }

  function showLocalBubble(text) {
    disposeSprite(localBubble)
    const { tex, aspect, lines } = buildChatBubble(text, selfColor || '#ffd391')
    localBubbleAspect = aspect
    localBubbleLines = lines
    const mat = new T.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      fog: false,
    })
    localBubble = new T.Sprite(mat)
    localBubble.renderOrder = 65
    localBubbleUntil = latestClock + BUBBLE_DURATION
  }

  function scheduleReconnect() {
    if (manualOffline || reconnectTimer) return
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null
      connect()
    }, reconnectDelay)
    reconnectDelay = Math.min(15000, Math.round(reconnectDelay * 1.5))
  }

  function stopTimers() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    if (pingTimer) {
      clearInterval(pingTimer)
      pingTimer = null
    }
  }

  function handleMessage(msg) {
    if (!msg || typeof msg !== 'object') return

    switch (msg.t) {
      case 'welcome': {
        clearPeers()
        selfId = msg.id
        selfColor = msg.color || '#ffd391'
        if (!selfName && msg.name) selfName = msg.name
        ensureLocalNameTag()
        channelKey = msg.channel || 'shard:1'
        channelLabel = msg.label || '秀山校区'
        totalOnline = Number(msg.totalOnline) || 1
        status = 'online'
        reconnectDelay = 2000

        if (Array.isArray(msg.players)) {
          for (const info of msg.players) {
            if (info && info.id && info.id !== selfId) {
              peers.set(info.id, new RemotePeer(info))
            }
          }
        }
        hooks.onChatHistory?.(Array.isArray(msg.chat) ? msg.chat : [])
        hooks.onSystemNotice?.(msg.notice || `已进入 ${channelLabel}（在线 ${peers.size + 1} 人）`)
        notify()
        break
      }

      case 'join': {
        const info = msg.player
        if (!info || !info.id || info.id === selfId) return
        if (msg.label) channelLabel = msg.label
        if (msg.totalOnline) totalOnline = Number(msg.totalOnline)
        peers.get(info.id)?.dispose()
        peers.set(info.id, new RemotePeer(info))
        hooks.onSystemMessage?.(`${info.name} 来到了秀山校区`)
        notify()
        break
      }

      case 'leave': {
        const peer = peers.get(msg.id)
        if (peer) {
          peer.dispose()
          peers.delete(msg.id)
          hooks.onSystemMessage?.(`${peer.name} 离开了校园`)
        }
        if (msg.label) channelLabel = msg.label
        if (msg.totalOnline) totalOnline = Number(msg.totalOnline)
        notify()
        break
      }

      case 'profile': {
        if (msg.id === selfId) {
          if (msg.name) selfName = msg.name
          ensureLocalNameTag()
          notify()
          return
        }
        const peer = peers.get(msg.id)
        if (peer) {
          peer.applyProfile(msg.name, msg.avatar)
          notify()
        }
        break
      }

      case 'snap': {
        if (!Array.isArray(msg.p)) return
        let placeChanged = false
        for (const entry of msg.p) {
          if (!Array.isArray(entry) || entry.length < 2) continue
          const [id, st] = entry
          const peer = peers.get(id)
          if (!peer || !st) continue
          if (st.place !== peer.state.place || st.scene !== peer.state.scene) placeChanged = true
          peer.applyState(st)
        }
        if (placeChanged) notify()
        break
      }

      case 'chat': {
        const safeText = maskSensitiveText(msg.text || '')
        if (!safeText) return
        const safeMsg = { ...msg, text: safeText }
        if (msg.id === selfId) showLocalBubble(safeText)
        else peers.get(msg.id)?.showBubble(safeText, latestClock)
        hooks.onChatMessage?.(safeMsg)
        break
      }

      case 'emote': {
        const emote = EMOTE_MAP[msg.kind]
        if (!emote) return
        if (msg.id === selfId) showLocalBubble(emote.bubble)
        else peers.get(msg.id)?.showBubble(emote.bubble, latestClock)
        hooks.onChatMessage?.({
          id: msg.id,
          name: msg.name,
          color: msg.color,
          text: emote.bubble,
          ts: msg.ts,
          emote: true,
        })
        break
      }

      case 'pong': {
        if (typeof msg.ts === 'number') {
          latencyMs = Math.max(1, Math.round(Date.now() - msg.ts))
          notify()
        }
        break
      }
    }
  }

  function connect() {
    manualOffline = false
    stopTimers()
    if (ws) {
      try {
        ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null
        ws.close()
      } catch {}
      ws = null
    }
    clearPeers()
    selfId = null
    latencyMs = null
    status = 'connecting'
    notify()

    let socket
    try {
      socket = new WebSocket(serverUrl)
    } catch {
      status = 'offline'
      notify()
      return
    }
    ws = socket

    socket.onopen = () => {
      if (ws !== socket) return
      const local = hooks.getLocalState()
      sendJson({
        t: 'join',
        channel: requestedChannel,
        name: selfName,
        avatar: local.avatar,
        state: local.state,
      })
      sendJson({ t: 'ping', ts: Date.now() })
      pingTimer = setInterval(() => {
        sendJson({ t: 'ping', ts: Date.now() })
      }, 12000)
    }

    socket.onmessage = (event) => {
      if (ws !== socket) return
      let msg
      try {
        msg = JSON.parse(event.data)
      } catch {
        return
      }
      handleMessage(msg)
    }

    socket.onclose = () => {
      if (ws !== socket) return
      ws = null
      stopTimers()
      const wasOnline = status === 'online'
      status = 'offline'
      latencyMs = null
      clearPeers()
      notify()
      if (wasOnline && !manualOffline) {
        hooks.onSystemNotice?.('联机连接暂时断开，正在自动重连…')
      }
      scheduleReconnect()
    }

    socket.onerror = () => {}
  }

  function disconnect() {
    manualOffline = true
    stopTimers()
    if (ws) {
      try {
        ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null
        ws.close()
      } catch {}
      ws = null
    }
    clearPeers()
    selfId = null
    latencyMs = null
    status = 'offline'
    notify()
  }

  function setProfile(nextName, nextAvatar) {
    if (typeof nextName === 'string') {
      selfName = maskSensitiveText(nextName.trim().slice(0, 16))
      storageSet(STORAGE_NAME, selfName)
      ensureLocalNameTag()
    }
    sendJson({
      t: 'profile',
      name: selfName,
      avatar: nextAvatar,
    })
    notify()
  }

  function sendChat(text) {
    const clean = maskSensitiveText((text || '').trim().slice(0, 80))
    if (!clean) return false
    if (status !== 'online') {
      showLocalBubble(clean)
      hooks.onChatMessage?.({
        id: 'local',
        name: selfName || '我（单机）',
        color: '#ffd391',
        text: clean,
        ts: Date.now(),
      })
      return true
    }
    return sendJson({ t: 'chat', text: clean })
  }

  function sendEmote(kind) {
    const emote = EMOTE_MAP[kind]
    if (!emote) return false
    if (status !== 'online') {
      showLocalBubble(emote.bubble)
      hooks.onChatMessage?.({
        id: 'local',
        name: selfName || '我（单机）',
        color: '#ffd391',
        text: emote.bubble,
        ts: Date.now(),
        emote: true,
      })
      return true
    }
    return sendJson({ t: 'emote', kind })
  }

  function getInviteUrl() {
    try {
      const url = new URL(location.href)
      url.searchParams.delete('ws')
      if (channelKey && channelKey !== 'shard:1') {
        if (/^shard:\d+$/.test(channelKey)) {
          url.searchParams.set('line', channelKey.slice(6))
          url.searchParams.delete('room')
        } else {
          url.searchParams.set('room', channelKey)
          url.searchParams.delete('line')
        }
      } else {
        url.searchParams.delete('line')
        url.searchParams.delete('room')
      }
      return url.toString()
    } catch {
      return location.href
    }
  }

  function getMapPeers() {
    const list = []
    for (const p of peers.values()) {
      list.push({
        id: p.id,
        name: p.name,
        color: p.color,
        x: p.state.scene === 'campus' ? p.anchor.position.x : p.state.ox,
        z: p.state.scene === 'campus' ? p.anchor.position.z : p.state.oz,
        indoor: p.state.scene !== 'campus',
        fly: !!p.state.fly,
      })
    }
    return list
  }

  function update(dt, clock, ctx) {
    latestClock = clock
    const nowMs = performance.now()

    if (status === 'online' && ws && ws.readyState === WebSocket.OPEN) {
      const s = ctx.localState
      const key = `${s.scene}|${s.x.toFixed(2)}|${s.y.toFixed(2)}|${s.z.toFixed(2)}|${s.ry.toFixed(2)}|${s.ride}|${s.br}|${s.fly}|${s.umb}|${s.place}`
      const changed = key !== lastSentKey
      const interval = changed ? SEND_INTERVAL_MS : IDLE_HEARTBEAT_MS
      if (nowMs - lastSendAt >= interval) {
        lastSendAt = nowMs
        lastSentKey = key
        sendJson({ t: 'state', s })
      }
    }

    for (const peer of peers.values()) {
      peer.update(dt, clock, ctx.scene, ctx.sceneKey, ctx.weather, ctx.camera.position, ctx.heightAt, labelsVisible)
    }

    ensureLocalNameTag()
    const baseY = ctx.riding ? 2.24 : 2.04
    const camDist = ctx.camera.position.distanceTo(ctx.heroPos)
    const distScale = T.MathUtils.clamp(0.24 + camDist * 0.0085, 0.25, 0.85)
    const showLocalTag = !!(ctx.heroVisible && labelsVisible && localNameSprite)

    if (localNameSprite) {
      if (showLocalTag) {
        if (localNameSprite.parent !== ctx.scene) ctx.scene.add(localNameSprite)
        localNameSprite.visible = true
        localNameSprite.position.set(ctx.heroPos.x, ctx.heroPos.y + baseY, ctx.heroPos.z)
        localNameSprite.scale.set(distScale * localNameAspect, distScale, 1)
        localNameSprite.material.opacity = 1
      } else {
        localNameSprite.visible = false
      }
    }

    if (localBubble) {
      const left = localBubbleUntil - clock
      if (left <= 0) {
        disposeSprite(localBubble)
        localBubble = null
      } else if (ctx.heroVisible && labelsVisible) {
        if (localBubble.parent !== ctx.scene) ctx.scene.add(localBubble)
        const h = distScale * (localBubbleLines > 1 ? 1.55 : 1.15)
        localBubble.visible = true
        localBubble.position.set(
          ctx.heroPos.x,
          ctx.heroPos.y + baseY + distScale * 0.55 + h * 0.48,
          ctx.heroPos.z,
        )
        localBubble.scale.set(h * localBubbleAspect, h, 1)
        localBubble.material.opacity = Math.min(1, left / 0.8)
      } else {
        localBubble.visible = false
      }
    }
  }

  function setLabelsVisible(visible) {
    labelsVisible = !!visible
    for (const peer of peers.values()) {
      if (peer.nameSprite) peer.nameSprite.visible = labelsVisible && peer.nameSprite.visible
      if (peer.bubbleSprite) peer.bubbleSprite.visible = labelsVisible && peer.bubbleSprite.visible
    }
    if (localNameSprite && !labelsVisible) localNameSprite.visible = false
    if (localBubble && !labelsVisible) localBubble.visible = false
  }

  // Auto-reconnect immediately when network recovers or tab returns to foreground.
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      if (!manualOffline && status === 'offline') {
        reconnectDelay = 1000
        connect()
      }
    })
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !manualOffline && status === 'offline') {
        reconnectDelay = 1000
        connect()
      }
    })
  }

  function countNearbyPeers(sceneKey, originPos) {
    let count = 0
    for (const peer of peers.values()) {
      if (peer.state.scene !== sceneKey || peer.state.fly) continue
      if (sceneKey !== 'campus' || !originPos) {
        count++
      } else if (hypot(peer.anchor.position.x - originPos.x, peer.anchor.position.z - originPos.z) < 75) {
        count++
      }
    }
    return count
  }

  return {
    connect,
    disconnect,
    setProfile,
    sendChat,
    sendEmote,
    getInviteUrl,
    setLabelsVisible,
    countNearbyPeers,
    update,
    getSnapshot,
    getMapPeers,
  }
}
