const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { WebSocketServer, WebSocket } = require('ws')
const { createContentFilter } = require('./contentFilter.cjs')

function loadExtraWords() {
  const words = []
  if (process.env.EXTRA_SENSITIVE_WORDS) {
    words.push(...process.env.EXTRA_SENSITIVE_WORDS.split(/[,;\n]/))
  }
  const extraFile = path.join(__dirname, 'extra-words.txt')
  try {
    if (fs.existsSync(extraFile)) {
      words.push(...fs.readFileSync(extraFile, 'utf8').split(/\r?\n/))
    }
  } catch {}
  return words.map((w) => w.trim()).filter((w) => w && !w.startsWith('#'))
}

const contentFilter = createContentFilter(loadExtraWords())
const maskText = (str) => contentFilter.maskText(str)

const PORT = Number(process.env.PORT) || 5199
const HOST = process.env.HOST || '127.0.0.1'
const SHARD_SOFT_CAP = Number(process.env.SHARD_SOFT_CAP) || 45
const SHARD_HARD_CAP = Number(process.env.SHARD_HARD_CAP) || 60
const MAX_PER_IP = Number(process.env.MAX_PER_IP) || 16
const MAX_CHAT_HISTORY = 25
const MAX_NAME_LEN = 16
const MAX_CHANNEL_LEN = 24
const MAX_CHAT_LEN = 80
const MAX_PLACE_LEN = 24
const MAX_SCENE_LEN = 32
const SNAP_INTERVAL_MS = 50
const HEARTBEAT_MS = 25000

const BADGE_COLORS = [
  '#ff8a5b',
  '#4dd0e1',
  '#ffd166',
  '#81c784',
  '#ba8cff',
  '#ff7eb6',
  '#64b5f6',
  '#ffb74d',
  '#4db6ac',
  '#e57373',
  '#aed581',
  '#f06292',
]

const VALID_EMOTES = new Set(['wave', 'bike', 'photo', 'cheer', 'coffee', 'heart'])
const WS_PATHS = new Set(['/ahut-ws', '/ws'])
const startedAt = Date.now()

function cleanText(raw, maxLen) {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

function num(v, fallback = 0, min = -2000, max = 2000) {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, n))
}

function round(v, digits = 2) {
  const f = 10 ** digits
  return Math.round(v * f) / f
}

function sanitizeState(raw, prev) {
  const s = raw && typeof raw === 'object' ? raw : {}
  const p = prev || {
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
  }
  const scene = cleanText(s.scene, MAX_SCENE_LEN) || p.scene || 'campus'
  const ride = s.ride === 1 || s.ride === 2 ? s.ride : 0
  return {
    scene,
    x: round(num(s.x, p.x, -1200, 1200), 2),
    y: round(num(s.y, p.y, -20, 300), 2),
    z: round(num(s.z, p.z, -1200, 1200), 2),
    ox: round(num(s.ox, p.ox, -1200, 1200), 1),
    oz: round(num(s.oz, p.oz, -1200, 1200), 1),
    ry: round(num(s.ry, p.ry, -20, 20), 3),
    rz: round(num(s.rz, p.rz, -2, 2), 3),
    sp: round(num(s.sp, p.sp, -20, 120), 2),
    ride,
    ph: round(num(s.ph, p.ph, -100000, 100000), 2),
    st: round(num(s.st, p.st, -2, 2), 3),
    br: s.br ? 1 : 0,
    fly: s.fly ? 1 : 0,
    umb: s.umb ? 1 : 0,
    place: cleanText(s.place, MAX_PLACE_LEN) || p.place || '秀山校区',
  }
}

function makeId() {
  return crypto.randomBytes(4).toString('hex')
}

function defaultName(id) {
  const suffix = String((parseInt(id.slice(0, 4), 16) % 9000) + 1000)
  return '秀山校友' + suffix
}

function safeSend(ws, payload) {
  if (ws.readyState !== WebSocket.OPEN) return
  try {
    ws.send(typeof payload === 'string' ? payload : JSON.stringify(payload))
  } catch {}
}

function getClientIp(req) {
  const realIp = req.headers['x-real-ip']
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim()
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim()
  return req.socket?.remoteAddress || 'unknown'
}

const channels = new Map()
const ipCounts = new Map()
let colorCursor = 0

function isPublicShard(key) {
  return /^shard:\d+$/.test(key)
}

function getActivePublicShardCount() {
  let count = 0
  for (const key of channels.keys()) {
    if (isPublicShard(key)) count++
  }
  return count
}

function getTotalPlayers() {
  let sum = 0
  for (const ch of channels.values()) sum += ch.players.size
  return sum
}

function channelDisplayLabel(key) {
  if (isPublicShard(key)) {
    const idx = key.slice(6)
    return getActivePublicShardCount() > 1 ? `秀山${idx}线` : '秀山校区'
  }
  return key
}

function getOrCreateChannel(key) {
  let ch = channels.get(key)
  if (!ch) {
    ch = {
      key,
      players: new Map(),
      chat: [],
    }
    channels.set(key, ch)
  }
  return ch
}

function pickPublicShard() {
  for (let i = 1; i <= 50; i++) {
    const key = 'shard:' + i
    const existing = channels.get(key)
    if (!existing || existing.players.size < SHARD_SOFT_CAP) return key
  }
  return 'shard:1'
}

function publicPlayer(player) {
  return {
    id: player.id,
    name: player.name,
    color: player.color,
    avatar: player.avatar,
    s: player.state,
  }
}

function broadcast(channel, msg, excludeId = null) {
  const raw = JSON.stringify(msg)
  for (const peer of channel.players.values()) {
    if (peer.id !== excludeId) safeSend(peer.ws, raw)
  }
}

function leaveCurrentChannel(client) {
  const ch = client.channel
  if (!ch) return
  ch.players.delete(client.id)
  client.channel = null
  if (ch.players.size === 0) {
    channels.delete(ch.key)
    return
  }
  broadcast(ch, {
    t: 'leave',
    id: client.id,
    totalOnline: getTotalPlayers(),
    label: channelDisplayLabel(ch.key),
  })
}

function resolveTargetChannel(requested) {
  const clean = cleanText(requested, MAX_CHANNEL_LEN)
  if (!clean) return { key: pickPublicShard(), notice: '' }

  // Support invite links like ?line=1 / ?line=2 or ?room=shard:2 or custom room name
  const normalized = /^\d+$/.test(clean) ? `shard:${clean}` : clean
  const existing = channels.get(normalized)
  if (existing && existing.players.size >= SHARD_HARD_CAP) {
    const fallback = pickPublicShard()
    return {
      key: fallback,
      notice: `目标分线已满，已自动为你分配到 ${channelDisplayLabel(fallback)}`,
    }
  }
  return { key: normalized, notice: '' }
}

function joinChannel(client, msg) {
  const { key, notice } = resolveTargetChannel(msg.channel)
  const rawName = cleanText(msg.name, MAX_NAME_LEN)
  const nextName = (rawName ? maskText(rawName) : '') || client.name || defaultName(client.id)
  const avatar = Number.isInteger(msg.avatar) && msg.avatar >= 0 && msg.avatar < 6 ? msg.avatar : client.avatar

  if (client.channel && client.channel.key === key) {
    const changed = client.name !== nextName || client.avatar !== avatar
    client.name = nextName
    client.avatar = avatar
    if (msg.state) {
      client.state = sanitizeState(msg.state, client.state)
      client.dirty = true
    }
    if (changed) {
      broadcast(client.channel, {
        t: 'profile',
        id: client.id,
        name: client.name,
        avatar: client.avatar,
      })
    }
    return
  }

  leaveCurrentChannel(client)

  const target = getOrCreateChannel(key)
  client.name = nextName
  client.avatar = avatar
  client.state = sanitizeState(msg.state, client.state)
  client.dirty = false
  client.channel = target
  target.players.set(client.id, client)

  const peers = []
  for (const peer of target.players.values()) {
    if (peer.id !== client.id) peers.push(publicPlayer(peer))
  }

  const totalOnline = getTotalPlayers()
  const label = channelDisplayLabel(target.key)

  safeSend(client.ws, {
    t: 'welcome',
    id: client.id,
    channel: target.key,
    label,
    color: client.color,
    name: client.name,
    totalOnline,
    players: peers,
    chat: target.chat,
    notice,
  })

  broadcast(
    target,
    {
      t: 'join',
      player: publicPlayer(client),
      totalOnline,
      label,
    },
    client.id,
  )
}

function getStats() {
  const list = []
  let players = 0
  for (const ch of channels.values()) {
    players += ch.players.size
    list.push({ channel: ch.key, label: channelDisplayLabel(ch.key), count: ch.players.size })
  }
  list.sort((a, b) => b.count - a.count)
  return {
    ok: true,
    service: 'ahut-campus-server',
    players,
    channels: channels.size,
    uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
    list,
  }
}

const server = http.createServer((req, res) => {
  const pathname = (req.url || '/').split('?')[0]
  if (pathname === '/ahut-ws/health' || pathname === '/health' || pathname === '/api/rooms') {
    res.writeHead(200, {
      'Content-Type': 'application/json;charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    })
    res.end(JSON.stringify(getStats()))
    return
  }
  res.writeHead(404, { 'Content-Type': 'text/plain;charset=utf-8' })
  res.end('Not Found')
})

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 8192,
})

server.on('upgrade', (req, socket, head) => {
  const pathname = (req.url || '/').split('?')[0]
  if (!WS_PATHS.has(pathname)) {
    socket.write('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n')
    socket.destroy()
    return
  }
  const ip = getClientIp(req)
  const current = ipCounts.get(ip) || 0
  if (current >= MAX_PER_IP) {
    socket.write('HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\n\r\n')
    socket.destroy()
    return
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit('connection', ws, req, ip)
  })
})

wss.on('connection', (ws, _req, ip = 'unknown') => {
  ipCounts.set(ip, (ipCounts.get(ip) || 0) + 1)
  let released = false
  function releaseIp() {
    if (released) return
    released = true
    const left = (ipCounts.get(ip) || 1) - 1
    if (left <= 0) ipCounts.delete(ip)
    else ipCounts.set(ip, left)
  }

  const id = makeId()
  const client = {
    id,
    ws,
    name: defaultName(id),
    color: BADGE_COLORS[colorCursor++ % BADGE_COLORS.length],
    avatar: 0,
    channel: null,
    state: sanitizeState(null),
    dirty: false,
    alive: true,
    lastChatAt: 0,
    lastEmoteAt: 0,
  }

  ws.on('pong', () => {
    client.alive = true
  })

  ws.on('message', (raw) => {
    client.alive = true
    let msg
    try {
      msg = JSON.parse(raw.toString('utf8'))
    } catch {
      return
    }
    if (!msg || typeof msg !== 'object') return

    switch (msg.t) {
      case 'join':
        joinChannel(client, msg)
        break

      case 'state':
        if (!client.channel) return
        client.state = sanitizeState(msg.s, client.state)
        client.dirty = true
        break

      case 'profile': {
        if (!client.channel) return
        const rawName = cleanText(msg.name, MAX_NAME_LEN)
        if (rawName) client.name = maskText(rawName)
        if (Number.isInteger(msg.avatar) && msg.avatar >= 0 && msg.avatar < 6) {
          client.avatar = msg.avatar
        }
        broadcast(client.channel, {
          t: 'profile',
          id: client.id,
          name: client.name,
          avatar: client.avatar,
        })
        break
      }

      case 'chat': {
        if (!client.channel) return
        const now = Date.now()
        if (now - client.lastChatAt < 700) return
        const rawText = cleanText(msg.text, MAX_CHAT_LEN)
        if (!rawText) return
        const text = maskText(rawText)
        client.lastChatAt = now
        const entry = {
          id: client.id,
          name: client.name,
          color: client.color,
          text,
          ts: now,
        }
        client.channel.chat.push(entry)
        if (client.channel.chat.length > MAX_CHAT_HISTORY) client.channel.chat.shift()
        broadcast(client.channel, { t: 'chat', ...entry })
        break
      }

      case 'emote': {
        if (!client.channel) return
        const now = Date.now()
        if (now - client.lastEmoteAt < 900) return
        if (!VALID_EMOTES.has(msg.kind)) return
        client.lastEmoteAt = now
        broadcast(client.channel, {
          t: 'emote',
          id: client.id,
          name: client.name,
          color: client.color,
          kind: msg.kind,
          ts: now,
        })
        break
      }

      case 'ping':
        safeSend(ws, { t: 'pong', ts: Number(msg.ts) || Date.now() })
        break
    }
  })

  ws.on('close', () => {
    leaveCurrentChannel(client)
    releaseIp()
  })

  ws.on('error', () => {
    leaveCurrentChannel(client)
    releaseIp()
  })
})

const snapTimer = setInterval(() => {
  for (const ch of channels.values()) {
    if (ch.players.size < 2) {
      for (const p of ch.players.values()) p.dirty = false
      continue
    }
    const changed = []
    for (const p of ch.players.values()) {
      if (p.dirty) {
        changed.push(p)
        p.dirty = false
      }
    }
    if (!changed.length) continue
    for (const recipient of ch.players.values()) {
      const batch = []
      for (const mover of changed) {
        if (mover.id !== recipient.id) batch.push([mover.id, mover.state])
      }
      if (batch.length) safeSend(recipient.ws, { t: 'snap', p: batch })
    }
  }
}, SNAP_INTERVAL_MS)
snapTimer.unref?.()

const heartbeatTimer = setInterval(() => {
  for (const ch of channels.values()) {
    for (const p of ch.players.values()) {
      if (!p.alive) {
        try {
          p.ws.terminate()
        } catch {}
        continue
      }
      p.alive = false
      try {
        p.ws.ping()
      } catch {}
    }
  }
}, HEARTBEAT_MS)
heartbeatTimer.unref?.()

function shutdown() {
  clearInterval(snapTimer)
  clearInterval(heartbeatTimer)
  for (const ws of wss.clients) {
    try {
      ws.terminate()
    } catch {}
  }
  wss.close(() => {
    server.close(() => process.exit(0))
  })
  setTimeout(() => process.exit(0), 400).unref?.()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

server.listen(PORT, HOST, () => {
  console.log(`[ahut-campus-server] listening on http://${HOST}:${PORT} (WS: /ahut-ws, /ws)`)
})
