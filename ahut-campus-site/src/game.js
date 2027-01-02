import { inHallZone, underCanopy } from './lectureHall.js'
import { gardens } from './lectureGarden.js'
import { kfc, kfcName, nearShop } from './retail.js'
import { places } from './street.js'
import { inGallery, kEntry } from './dormLinks.js'
import { photoStop, portraitPhoto } from './lakeside.js'
import { dorms, residenceAt } from './residences.js'
import { arrival } from './gate.js'
import { breeze, loadSkyBuffer } from './landscape.js'
import { walkway } from './atmosphere.js'
import * as T from 'three'
import { create, chart, open, cameraClear, closest, mapPoint, labels } from './real.js'
import {
  elevation,
  stairSurface,
  stairwell,
  stairwellHeight,
  stairwellTop,
  libraryFoot,
  northGate,
  diningEast,
  approachGate,
  diningWest,
  eightStair,
  eightDoors,
} from './stairs.js'
import { group, pi } from './art.js'
import { loadPeople, hasHero, ensureHero, preloadExtraHeroes, actor, campusLife } from './people.js'
import { createMultiplayer, EMOTES } from './multiplayer.js'
import {
  PHOTO_FRAMES,
  PHOTO_FILTERS,
  playShutterSound,
  captureCanvasFrame,
  composePhoto,
  buildPhotoFilename,
  downloadCanvasPng,
  copyCanvasPng,
} from './photo.js'
import { scooter } from './scooter.js'
import { bicycle } from './bike.js'
import { dorm, dormClear, onBalcony } from './k1.js'
import { studyRoom, classRoom, canStudyAt, refectory, canDineAt, roomLight } from './rooms.js'
import { isMobile } from './device.js'

const $ = (id) => document.getElementById(id)
const { sin, cos, abs, hypot } = Math,
  clamp = T.MathUtils.clamp
const approach = (current, target, k) =>
  current + Math.atan2(sin(target - current), cos(target - current)) * k
const renderer = new T.WebGLRenderer({
  canvas: $('world'),
  antialias: !isMobile,
  powerPreference: isMobile ? 'default' : 'high-performance',
})
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.07
renderer.shadowMap.enabled = true
renderer.shadowMap.type = isMobile ? T.PCFShadowMap : T.PCFSoftShadowMap
if (isMobile) {
  $('plan').width = 1248
  $('plan').height = 864
}
$('world').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  showToast('图形上下文暂时重置，正在恢复画面…', 4500)
})
const camera = new T.PerspectiveCamera(55, 1, 0.145, 565)
camera.layers.enable(1)
import { librarySurface, buildLibrary } from './library.js'
const campus = new T.Scene(),
  hall = buildLibrary(campus),
  hero = group(campus),
  pos = hero.position,
  pedalBike = bicycle(campus),
  electricBike = scooter(campus, pedalBike.beam)
let bike = pedalBike,
  braking = false
let world = null
const westLanding = approachGate(diningWest, 3.24)
const upperDining = approachGate(diningEast, 3.24)
const doors = [
  [247, -314, 'K1 四人寝', dorm],
  [-34.57, 272.61, '数理楼四楼', classRoom],
  [-34.57, 272.61, '数理楼楼梯间', stairwell],
  [319.4, -45, '第六食堂', refectory],
  [355, -21.74, '第六食堂', refectory],
  [upperDining[0], upperDining[1], '第六食堂 · 二楼', () => refectory(true)],
  [westLanding[0], westLanding[1], '第六食堂 · 二楼'],
  [...approachGate(eightStair, 3.24).slice(0, 2), '第八食堂 · 二楼', () => refectory(true, '第八食堂')],
  [...approachGate(kfc, 2.24).slice(0, 2), kfcName, () => refectory(false, kfcName)],
  ...eightDoors.map((g) => [
    ...approachGate(g, 2.84).slice(0, 2),
    '第八食堂 · 一楼',
    () => refectory(false, '第八食堂'),
  ]),
]
const inDorm = () => indoor === doors[0]
const dining = () => doors.indexOf(indoor) >= 3
const inStairs = () => indoor === doors[2]
const groundHeight = (x, z, previous = 0) => Math.max(walkway(x, z), stairSurface(x, z, previous)?.height ?? 0)
let viewY = 0,
  stairStop = 0
const destinations = [
  arrival,
  ['K1', ...kEntry],
  ['G1', ...dorms.find((d) => d.id === 'G1').approach],
  ['西篮球场', 271, -12, 0.06, 0.07],
  ['六食堂', 311.6, -45, -pi / 2, -0.082],
  ['慧中路', 104, 4, pi / 2, 0],
  ['六食堂西梯', ...approachGate(diningWest, 17)],
  ['六食堂东梯', ...approachGate(diningEast, 21)],
  ['八食堂北门', ...approachGate(eightDoors[0], 14).slice(0, 3), 0.045],
  ['八食堂外梯', ...approachGate(eightStair, 20.5).slice(0, 3), 0.02],
  ...places.map(({ label, view }) => [label[2], ...view]),
  ['图书馆北门', northGate.x + 0.32, northGate.z - 37, pi, -0.15],
  ['振华图书馆', 48, 245, -0.446, -0.108],
  ['图书馆南门', ...libraryFoot],
  photoStop,
  ['湖桥', 4, 104, -2.35, 0.02],
  ['西田径场', -349, 126, 1.21, 0.03],
  ['数理楼', -37 + Math.sin(2.35) * 10, 275 + Math.cos(2.35) * 10, 2.35, -0.086],
  ['阶梯教室花坛', 418, 393, -0.38, 0.16],
  ['东区阶梯教室', 432, 326, -0.5, -0.094],
]
let scene = campus,
  indoor = null,
  exitPos = null,
  student,
  life,
  avatar = 0,
  mode = '',
  yaw = -0.95,
  pitch = -0.07,
  first = false,
  flying = false,
  riding = false
let speed = 0,
  steer = 0,
  reverseDelay = 0,
  phase = 0,
  time = 14 * 60 + 32,
  skyMode = 'clear',
  rate = 1,
  clock = 0,
  portrait = false,
  zoom = 4.24,
  altitude = 106
const keys = new Set(),
  stick = new T.Vector2()
let drag, joy
let needsDraw = true
function resize() {
  needsDraw = true
  const w = innerWidth,
    h = innerHeight
  portrait = w / h < 0.9
  camera.aspect = w / h
  const maxDpr = isMobile ? 1.25 : 1.65
  const maxPixels = isMobile ? 1150000 : 2500000
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr, Math.sqrt(maxPixels / (w * h))))
  renderer.setSize(w, h, false)
  camera.updateProjectionMatrix()
}
resize()
addEventListener('resize', resize)
const avatars = []
const avatarLooks = [0, 1, 2, 6, 8, 4]
function changePerson() {
  if (student) hero.remove(student.root)
  avatar = student ? (avatar + 1) % 6 : 0
  const selected = avatar
  const modelIdx = selected % 3
  const look = avatarLooks[selected]
  student = avatars[selected] ??= actor(hero, modelIdx, true, look)
  if (student.root.parent !== hero) hero.add(student.root)
  student.animate(0, clock, 0, riding, phase, steer)
  mp?.setProfile(undefined, avatar)
  if (!hasHero(modelIdx)) {
    ensureHero(modelIdx)
      .then(() => {
        const upgraded = actor(hero, modelIdx, true, look)
        avatars[selected] = upgraded
        if (avatar === selected && student) {
          hero.remove(student.root)
          student = upgraded
          student.animate(0, clock, speed, riding, phase, steer)
          needsDraw = true
        } else {
          hero.remove(upgraded.root)
        }
      })
      .catch(() => {})
  }
}
function standBike() {
  const a = hero.rotation.y
  for (const d of [1, -1]) {
    const x = pos.x + cos(a) * d * 1.27,
      z = pos.z - sin(a) * d * 1.27
    if (open(x, z) && !stairSurface(x, z)) {
      bike.root.position.set(x, Math.max(walkway(x, z), elevation(x, z)), z)
      bike.root.rotation.set(0, a + 1.03, -0.07, 'YXZ')
      bike.root.visible = true
      return
    }
  }
  bike.root.visible = false
}
function vehicleControls() {
  const unavailable = !!indoor || flying || !!librarySurface(pos.x, pos.z) || (pos.y > 0.4 && inHallZone(pos.x, pos.z))
  $('ride').hidden = unavailable
  $('scoot').hidden = unavailable || !!riding
}
function controls() {
  vehicleControls()
  $('view').hidden = flying
  $('fly').hidden = !!indoor
  $('ride').querySelector('span').textContent = riding ? '下车' : '骑车'
  $('ride')
    .querySelector('use')
    .setAttribute('href', riding === 'electric' ? '#scooterIcon' : '#bikeIcon')
  $('throttle').textContent = riding === 'electric' ? '加速' : '蹬车'
  $('vehicleName').textContent = riding === 'electric' ? '电驴' : '自行车'
  $('fly').querySelector('span').textContent = flying ? '落地' : '俯瞰'
  $('view').querySelector('span').textContent = first ? '第三人称' : '视角'
  $('run').textContent = flying ? '快速' : '跑步'
  $('walkingKeys').hidden = !!riding
  $('cyclingKeys').hidden = !riding
  $('radar').hidden = !!indoor
  $('speed').hidden = !riding
  hero.visible = !first && !flying
  if (world) world.markers.visible = flying
}
function ride(electric = false) {
  if (flying || indoor || (!riding && librarySurface(pos.x, pos.z))) return
  if (!riding && stairSurface(pos.x, pos.z, pos.y)) {
    stairStop = clock + 2
    return
  }
  stairStop = 0
  if (!riding) {
    bike.root.visible = false
    bike = electric ? electricBike : pedalBike
    riding = electric ? 'electric' : 'bicycle'
  } else riding = false
  braking = false
  speed = steer = reverseDelay = 0
  if (riding) {
    hero.rotation.y = pi + yaw
    if (abs(pos.z + 292.6) < 2.7 && pos.x > 227 && pos.x < 335 && abs(cos(yaw)) < 0.47)
      hero.rotation.y = sin(yaw) < 0 ? pi / 2 : -pi / 2
    bike.root.visible = true
    pitch = Math.max(0.11, pitch)
  } else {
    hero.rotation.z = 0
    standBike()
  }
  controls()
}
function fly() {
  if (indoor) return
  if (riding) ride()
  flying = !flying
  speed = 0
  if (!flying) {
    const [x, z] = closest(pos.x, pos.z) || [259, -288]
    pos.set(x, groundHeight(x, z), z)
    viewY = pos.y
  }
  controls()
}
function doorway() {
  if (indoor || flying || riding) return
  return doors.find(([x, z], i) => {
    if (i === 2) return false
    if (i === 0) return inGallery(pos.x, pos.z) && hypot(pos.x - x, pos.z - z) < 3.5
    if (i >= 5) return pos.y >= elevation(x, z) - 0.05 && hypot(pos.x - x, pos.z - z) < 3.64
    return hypot(pos.x - x, pos.z - z) < 4.5
  })
}
function leave() {
  if (!indoor) return
  scene = campus
  scene.add(hero)
  pos.copy(exitPos.pos)
  viewY = pos.y
  speed = 0
  lastMap = -1
  hero.scale.setScalar(1)
  yaw = exitPos.yaw
  pitch = exitPos.pitch
  indoor = null
  hero.rotation.y = yaw + pi
  controls()
}
function ensureIndoorRoom(d) {
  const room = doors.find((entry) => entry[2] === d[2])
  const roomScene = (room[4] ??= room[3]())
  if (doors.indexOf(d) >= 3 && !roomScene.userData.diners) {
    roomScene.userData.diners = roomScene.userData.seats.map(([x, z, i]) => {
      const person = actor(roomScene, [1, 2, 1, 0, 2][i], false, [7, 3, 6, 0, 8][i])
      person.root.position.set(x, 0, z)
      person.root.rotation.y = pi
      person.root.scale.setScalar(0.92)
      person.study(0.59)
      return person
    })
  }
  if (d === doors[1] && !roomScene.userData.readers) {
    roomScene.userData.readers = []
    for (const [x, z, i] of roomScene.userData.readingSeats) {
      const reader = actor(roomScene, [2, 3, 0, 1, 2, 5][i % 6], false, (i * 5 + 1) % 9)
      reader.root.position.set(x, 0, z)
      reader.root.scale.setScalar(0.95)
      reader.root.rotation.y = pi
      reader.study(0.595)
      roomScene.userData.readers.push(reader)
    }
  }
  return roomScene
}
function enter(alternate = false) {
  let d = doorway()
  const fromRoom = indoor === doors[1]
  if (inStairs()) {
    if (alternate || (pos.y >= stairwellTop - 0.01 && pos.z > 1.74)) d = doors[1]
    else if (pos.y < 0.01 && pos.z > 1.74) return leave()
    else return
  } else if (indoor) {
    if (alternate && fromRoom) d = doors[2]
    else if (!alternate) return leave()
    else return
  } else if (!d) return
  else if (d === doors[1] && !alternate) d = doors[2]
  else if (alternate && d !== doors[1]) return
  if (!indoor) exitPos = { pos: pos.clone(), yaw, pitch }
  speed = 0
  lastMap = -1
  indoor = d
  // Doors sharing a floor use one interior. Keep d for the return position and HUD.
  scene = ensureIndoorRoom(d)
  scene.add(hero)
  hero.scale.setScalar(1)
  if (inDorm()) pos.set(0.255, 0, 2.58)
  else if (inStairs()) pos.set(fromRoom ? 1.38 : -1.38, fromRoom ? stairwellTop : 0, 2.82)
  else if (dining()) pos.set(0, 0, 6.68)
  else pos.set(...studyRoom.spawn)
  viewY = pos.y
  yaw = 0
  pitch = 0.06
  hero.rotation.y = pi
  controls()
}
function teleportToPeer(peer) {
  if (!peer) return
  if (peer.scene && peer.scene !== 'campus') {
    const targetDoor = doors.find((entry) => entry[2] === peer.scene)
    if (targetDoor) {
      if (flying) fly()
      if (riding) ride()
      if (indoor) leave()
      stop()
      const outside = closest(targetDoor[0], targetDoor[1]) || [targetDoor[0], targetDoor[1]]
      exitPos = { pos: new T.Vector3(outside[0], groundHeight(outside[0], outside[1]), outside[1]), yaw: 0, pitch: 0.06 }
      indoor = targetDoor
      scene = ensureIndoorRoom(targetDoor)
      scene.add(hero)
      hero.scale.setScalar(1)
      let spawnX = peer.x,
        spawnY = peer.y || 0,
        spawnZ = peer.z
      let placed = false
      for (const [dx, dz] of [
        [0.9, 0.9],
        [-0.9, 0.9],
        [0.9, -0.9],
        [-0.9, -0.9],
        [0, 1.1],
        [0, -1.1],
        [0, 0],
      ]) {
        const tx = peer.x + dx,
          tz = peer.z + dz
        if (inStairs()) {
          const h = stairwellHeight(tx, tz, spawnY)
          if (h !== null) {
            spawnX = tx
            spawnY = h
            spawnZ = tz
            placed = true
            break
          }
        } else if (pass(tx, tz)) {
          spawnX = tx
          spawnY = 0
          spawnZ = tz
          placed = true
          break
        }
      }
      if (!placed) {
        if (inDorm()) [spawnX, spawnY, spawnZ] = [0.255, 0, 2.58]
        else if (inStairs()) [spawnX, spawnY, spawnZ] = [-1.38, 0, 2.82]
        else if (dining()) [spawnX, spawnY, spawnZ] = [0, 0, 6.68]
        else [spawnX, spawnY, spawnZ] = studyRoom.spawn
      }
      pos.set(spawnX, spawnY, spawnZ)
      viewY = pos.y
      yaw = Math.atan2(spawnX - peer.x, spawnZ - peer.z)
      if (!Number.isFinite(yaw)) yaw = 0
      pitch = 0.06
      hero.rotation.y = pi + yaw
      speed = steer = reverseDelay = 0
      lastMap = -1
      close()
      controls()
      hud()
      showToast(`已传送到 ${peer.name} 身边（${peer.scene}）`)
      return
    }
  }
  const baseX = peer.scene === 'campus' ? peer.x : peer.ox
  const baseZ = peer.scene === 'campus' ? peer.z : peer.oz
  let targetPt = null
  for (const ang of [0.6, 2.1, -0.9, -2.4, 0]) {
    const tx = baseX + Math.sin(ang) * 1.9
    const tz = baseZ + Math.cos(ang) * 1.9
    if (open(tx, tz)) {
      targetPt = [tx, tz]
      break
    }
  }
  targetPt ||= closest(baseX, baseZ)
  if (!targetPt) {
    showToast(`暂时无法传送到 ${peer.name} 的位置`)
    return
  }
  if (flying) fly()
  const faceYaw = Math.atan2(targetPt[0] - baseX, targetPt[1] - baseZ)
  teleport(targetPt[0], targetPt[1], Number.isFinite(faceYaw) ? faceYaw : yaw, 0.06)
  showToast(`已传送到 ${peer.name} 身边`)
}
function teleport(x, z, a = yaw, p = 0.043) {
  const pt = closest(x, z)
  if (!pt) {
    $('note').textContent = '请选择校园范围内的空地'
    return
  }
  leave()
  stop()
  pos.set(pt[0], groundHeight(...pt), pt[1])
  viewY = pos.y
  if (riding && stairSurface(...pt)) {
    riding = false
    hero.rotation.z = 0
  }
  stairStop = 0
  yaw = a
  pitch = p
  hero.rotation.y = pi + yaw
  speed = steer = reverseDelay = 0
  if (!riding) bike.root.visible = false
  lastMap = -1
  close()
  controls()
  // Refresh interaction prompts before any input at the new destination.
  hud()
}
function stop() {
  keys.clear()
  reverseDelay = 0
  braking = false
  stick.set(0, 0)
  drag = joy = null
  $('stick').querySelector('i').style.transform = ''
}
function close() {
  mode = ''
  $('overlay').hidden = true
  stop()
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}
function show(id) {
  if (mode === id) {
    close()
    return
  }
  stop()
  mode = id
  $('overlay').hidden = false
  $('panel').className = id === 'planner' ? 'map' : id === 'photo' ? 'photo' : ''
  $('title').textContent = {
    guide: '秀山漫游',
    clock: '时间与天气',
    planner: '秀山校区 · 校园地图',
    multiplayer: '秀山校园 · 在线校友',
    photo: '秀山留念 · 校园拍照',
  }[id]
  for (const k of ['guide', 'clock', 'planner', 'multiplayer', 'photoStudio']) {
    $(k).hidden = (id === 'photo' ? 'photoStudio' : id) !== k
  }
  if (id === 'planner') {
    const p = indoor ? exitPos.pos : pos
    chart($('plan').getContext('2d'), p.x, p.z, yaw, false, mp?.getMapPeers())
    $('note').textContent = '点击校内空地或地名传送'
  }
  if (id === 'clock') displayTime()
  if (id === 'multiplayer' && mp) renderMpPanel(mp.getSnapshot(), true)
}
$('close').onclick = $('back').onclick = $('resume').onclick = close
$('overlay').onclick = (e) => {
  if (e.target === $('overlay')) close()
}
$('ride').onclick = () => ride()
$('scoot').onclick = () => {
  if (!riding || riding === 'electric') ride(true)
}
$('fly').onclick = fly
$('door').onclick = () => enter()
$('shortcut').onclick = () => enter(true)
$('view').onclick = () => {
  if (!flying) {
    first = !first
    pitch = clamp(pitch, -0.165, 0.5)
    controls()
  }
}
$('pause').onclick = () => show('guide')
$('online').onclick = () => show('multiplayer')
$('time').onclick = () => show('clock')
$('atlas').onclick = $('radar').onclick = () => show('planner')
$('person').onclick = () => {
  changePerson()
  close()
}
$('reset').onclick = () => {
  if (flying) fly()
  if (riding) ride()
  first = false
  teleport(...destinations[0].slice(1))
}
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
    close()
  } catch {
    $('full').textContent = '当前无法全屏'
  }
}
for (const [name, ...args] of destinations) {
  const b = document.createElement('button')
  b.textContent = name
  b.onclick = () => teleport(...(portrait && name === photoStop[0] ? portraitPhoto(first) : args))
  $('destinations').append(b)
}
$('plan').onclick = (e) => {
  const rect = $('plan').getBoundingClientRect(),
    p = mapPoint((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height)
  if (p) teleport(...p)
  else $('note').textContent = '请选择校区内的位置'
}
function displayTime() {
  const str = [Math.floor(time / 60), Math.floor(time % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
  $('hour').textContent = $('preview').textContent = str
  $('period').textContent =
    time < 330
      ? '深夜'
      : time < 450
        ? '清晨'
        : time < 720
          ? '上午'
          : time < 840
            ? '正午'
            : time < 1030
              ? '午后'
              : time < 1120
                ? '傍晚'
                : '夜晚'
  for (const option of $('skies').children) {
    option.classList.toggle('active', option.dataset.sky === skyMode)
    option.setAttribute('aria-pressed', String(option.dataset.sky === skyMode))
  }
  $('weather').setAttribute(
    'href',
    skyMode === 'rain' ? '#rainIcon' : time < 357 || time >= 1085 ? '#moon' : '#sun',
  )
  $('slider').value = Math.floor(time)
  for (const b of $('rates').children) b.classList.toggle('active', +b.dataset.rate === rate)
}
$('slider').oninput = (e) => {
  time = +e.target.value
  displayTime()
}
for (const b of $('periods').children)
  b.onclick = () => {
    time = +b.dataset.minute
    displayTime()
  }
for (const b of $('rates').children)
  b.onclick = () => {
    rate = +b.dataset.rate
    displayTime()
  }
for (const option of $('skies').children)
  option.onclick = () => {
    skyMode = option.dataset.sky
    displayTime()
  }
const shortcuts = {
  KeyV: 'view',
  KeyB: 'ride',
  KeyQ: 'scoot',
  KeyT: 'time',
  KeyM: 'atlas',
  KeyF: 'fly',
  KeyC: 'person',
  KeyE: 'door',
  KeyR: 'shortcut',
  KeyO: 'online',
  KeyP: 'camera',
}
addEventListener('keydown', (e) => {
  if (!student) return
  const active = document.activeElement
  const typing = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')
  const k = e.code
  if (typing) {
    if (k === 'Escape' && !e.repeat) {
      active.blur()
      if (!mode) setChatOpen(false)
    }
    return
  }
  if (k === 'Escape' && !e.repeat) {
    if (mode) close()
    else if (photoMode) setPhotoMode(false)
    else if (!$('chatBox').classList.contains('collapsed')) setChatOpen(false)
    else show('guide')
    return
  }
  if (mode) {
    if (
      !e.repeat &&
      ((mode === 'clock' && k === 'KeyT') ||
        (mode === 'planner' && k === 'KeyM') ||
        (mode === 'multiplayer' && k === 'KeyO'))
    )
      close()
    return
  }
  if (photoMode && (k === 'Space' || k === 'KeyP') && !e.repeat) {
    e.preventDefault()
    takeSnapshot()
    return
  }
  if (!photoMode && (k === 'Enter' || k === 'NumpadEnter') && !e.repeat) {
    e.preventDefault()
    stop()
    setChatOpen(true)
    $('chatInput').focus()
    return
  }
  if (shortcuts[k] && !e.repeat) $(shortcuts[k]).click()
  if (/^(Key[WASD]|Arrow|Shift|Space)/.test(k)) {
    e.preventDefault()
    keys.add(k)
  }
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', stop)
$('world').onpointerdown = (e) => {
  if (mode) return
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  e.target.setPointerCapture(e.pointerId)
}
$('world').onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return
  yaw -= (e.clientX - drag.x) * 0.0054
  if (flying) altitude = clamp(altitude + (e.clientY - drag.y) * 0.33, 45, 245)
  else pitch = clamp(pitch + (e.clientY - drag.y) * 0.0038, first ? -1.39 : -0.182, first ? 1.39 : 1.16)
  drag.x = e.clientX
  drag.y = e.clientY
}
$('world').onwheel = (e) => {
  if (flying) altitude = clamp(altitude + e.deltaY * 0.24, 45, 245)
  else zoom = clamp(zoom + e.deltaY * 0.005, 2.66, 7.4)
}
function joystick(e) {
  if (e.pointerId !== joy) return
  const r = $('stick').getBoundingClientRect()
  stick
    .set(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
    .multiplyScalar(3 / r.width)
    .clampLength(0, 1)
  $('stick').querySelector('i').style.transform = 'translate(' + stick.x * 32 + 'px,' + stick.y * 32 + 'px)'
}
$('stick').onpointerdown = (e) => {
  joy = e.pointerId
  e.currentTarget.setPointerCapture(joy)
  joystick(e)
}
$('stick').onpointermove = joystick
function release(e) {
  if (e.pointerId === joy) {
    joy = null
    stick.set(0, 0)
    $('stick').querySelector('i').style.transform = ''
  }
  if (e.pointerId === drag?.id) drag = null
}
addEventListener('pointerup', release)
addEventListener('pointercancel', release)
function pass(x, z) {
  if (dining()) return canDineAt(x, z)
  if (inStairs()) return stairwellHeight(x, z, pos.y) !== null
  if (inDorm()) return dormClear(x, z)
  if (indoor) return canStudyAt(x, z)
  if (flying) return abs(x) < 788 && z > -474 && z < 565
  if (!open(x, z)) return false
  const surface = stairSurface(x, z, pos.y)
  if (surface?.blocked) return false
  if (riding && surface) {
    stairStop = clock + 1.8
    return false
  }
  return Math.abs(pos.y - (surface?.height ?? walkway(x, z))) < 0.195
}
function advance(x, z) {
  if (!pass(x, z)) return
  const y = inStairs() ? stairwellHeight(x, z, pos.y) : indoor || flying ? 0 : groundHeight(x, z, pos.y)
  pos.set(x, y, z)
}
function move(dt) {
  const key = (a, b) => +(keys.has('Key' + a) || keys.has('Arrow' + b))
  const x = clamp(key('D', 'Right') - key('A', 'Left') + stick.x, -1, 1),
    z = clamp(key('S', 'Down') - key('W', 'Up') + stick.y, -1, 1)
  const fast = keys.has('ShiftLeft') || keys.has('ShiftRight') || stick.length() > 0.91
  let dx, dz
  if (riding) {
    // Opposite input brakes to zero before engaging the other direction.
    const reverse = z > 0.12
    const forward = z < -0.08
    const motor = riding === 'electric'
    braking = keys.has('Space') || (reverse && speed > 0) || (forward && speed < 0)
    const decelerate = (rate) => Math.sign(speed) * Math.max(0, abs(speed) - dt * rate)
    if (!reverse) reverseDelay = 0
    if (keys.has('Space')) {
      speed = decelerate(8.6)
      reverseDelay = 0
    } else if (reverse && speed > 0) {
      speed = decelerate(7.2)
      reverseDelay = 0.18
    } else if (reverse) {
      reverseDelay = Math.max(0, reverseDelay - dt)
      if (!reverseDelay) speed = Math.max(-1.65, speed - dt * (2.4 * z + speed * 0.5))
    } else if (forward && speed < 0) speed = decelerate(6.2)
    else if (forward && motor) speed = Math.min(8.8, speed + dt * (-z * 4.6 - speed * 0.32))
    else if (forward) speed = Math.min(fast ? 10.6 : 7.15, speed + dt * (-z * 3.42 - speed * 0.31))
    else speed = decelerate(speed < 0 ? 3.1 : 0.63 + speed * 0.095)
    steer = T.MathUtils.damp(steer, -x * (motor ? 0.49 : 0.53), 9, dt)
    const direction = speed < 0 ? -1 : 1
    hero.rotation.y += direction * steer * (1.7 + Math.min(1, abs(speed) * 0.43)) * dt
    if (!drag && abs(speed) > 0.05) yaw = approach(yaw, hero.rotation.y - pi, 1 - Math.exp(-dt * 6))
    hero.rotation.z = T.MathUtils.damp(hero.rotation.z, -steer * speed * 0.055, 8, dt)
    dx = sin(hero.rotation.y) * speed * dt
    dz = cos(hero.rotation.y) * speed * dt
  } else {
    const len = hypot(x, z)
    speed =
      Math.min(1, len) * (flying ? (fast ? 94 : 42) : inDorm() ? 1.55 : indoor ? 2.68 : fast ? 5.46 : 1.96)
    if (inStairs()) speed = Math.min(speed, fast ? 2.43 : 1.56)
    else if (!flying && !indoor && stairSurface(pos.x, pos.z, pos.y)) speed = Math.min(speed, fast ? 2.42 : 1.52)
    dx = ((x * cos(yaw) + z * sin(yaw)) * speed * dt) / Math.max(0.001, len)
    dz = ((z * cos(yaw) - x * sin(yaw)) * speed * dt) / Math.max(0.001, len)
    if (speed > 0.01)
      hero.rotation.y = approach(hero.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-dt * 15))
  }
  const ox = pos.x,
    oz = pos.z
  const steps = flying ? 1 : Math.max(1, Math.ceil((abs(speed) * dt) / 0.14))
  for (let i = 0; i < steps; i++) {
    const xx = pos.x + dx / steps,
      zz = pos.z + dz / steps
    if (dx) advance(xx, pos.z)
    if (dz) advance(pos.x, zz)
  }
  viewY = T.MathUtils.damp(viewY, pos.y, 13, dt)
  const dist = hypot(pos.x - ox, pos.z - oz)
  if (dist < 0.0001 && dt > 0) speed = 0
  if (riding) {
    const travel = dist * Math.sign(speed)
    phase += travel / 1.03
    $('reverse').hidden = speed >= 0
    $('speed').querySelector('b').textContent = (abs(speed) * 3.6).toFixed(1)
    return travel
  }
  return dist
}
const aim = new T.Vector3()
function locate() {
  hero.visible = !first && !flying
  let fov = portrait ? 68 : 54
  if (flying) {
    camera.position.set(pos.x + altitude * 0.51 * sin(yaw), altitude, pos.z + altitude * 0.51 * cos(yaw))
    camera.lookAt(pos.x, 0, pos.z)
    fov = 67
  } else if (first) {
    camera.position.copy(pos)
    camera.position.y = viewY + (riding ? 1.51 : 1.598)
    if (riding) {
      camera.position.x += 0.09 * sin(hero.rotation.y)
      camera.position.z += 0.09 * cos(hero.rotation.y)
    }
    camera.rotation.set(-pitch, yaw, 0, 'YXZ')
    fov = portrait ? 81 : 72
  } else if (inDorm()) {
    // Ease the camera towards eye level in the doorway and tight spaces.
    let r = 2.44
    for (let d = 0.06; d <= r; d += 0.06) {
      if (!dormClear(pos.x + d * sin(yaw), pos.z + d * cos(yaw), true)) {
        r = Math.max(0, d - 0.09)
        break
      }
    }
    const blend = T.MathUtils.smoothstep(r, 0.82, 1.91) * T.MathUtils.smoothstep(pos.z, -2.59, -1.65)
    r *= blend
    hero.visible = r > 1.19
    camera.position.set(
      pos.x + sin(yaw) * r,
      clamp(1.598 + 0.33 * blend + r * sin(pitch), 1.44, 2.81),
      pos.z + cos(yaw) * r,
    )
    camera.lookAt(
      pos.x - sin(yaw) * 1.73,
      1.598 - 0.31 * blend - 1.73 * Math.tan(pitch),
      pos.z - cos(yaw) * 1.73,
    )
    fov = portrait ? 84 : 72
  } else if (dining()) {
    const r = 3.24
    camera.position.set(
      clamp(pos.x + sin(yaw) * r, -9.4, 9.4),
      2.11 + r * sin(pitch),
      clamp(pos.z + cos(yaw) * r, -5.6, 9.41),
    )
    camera.position.y = clamp(camera.position.y, 1.35, 3.95)
    camera.lookAt(pos.x - sin(yaw) * 1.48, 1.31, pos.z - cos(yaw) * 1.48)
    hero.visible = Math.hypot(camera.position.x - pos.x, camera.position.z - pos.z) > 1
    fov = portrait ? 76 : 64
  } else if (inStairs()) {
    // Pull the camera in near a wall or the lower edge of the flight overhead.
    let r = 2.68
    for (let d = 0.18; d < r; d += 0.09) {
      const x = pos.x + d * sin(yaw),
        z = pos.z + d * cos(yaw)
      if (abs(x) > 2.49 || abs(z) > 4.19 || (abs(z) < 1.86 && x * pos.x <= 0)) {
        r = Math.max(0.04, d - 0.18)
        break
      }
    }
    hero.visible = r > 1.01
    const near = hero.visible ? 0 : 1
    camera.position.set(
      pos.x + r * sin(yaw),
      viewY + (near ? 1.57 : 1.66 + r * 0.19) + r * clamp(sin(pitch), -0.12, 0.24),
      pos.z + r * cos(yaw),
    )
    camera.lookAt(pos.x - sin(yaw) * 2, viewY + (near ? 1.57 : 1.08) - 2 * sin(pitch), pos.z - cos(yaw) * 2)
    fov = portrait ? 84 : 71
  } else if (indoor) {
    const { width, depth } = studyRoom
    // Keep a clear sight line above the rows. The rear wall is one-sided.
    const a = sin(yaw),
      b = cos(yaw)
    let r = 3.46
    if (abs(a) > 0.001) r = Math.min(r, (width / 2 - 0.39 - Math.sign(a) * pos.x) / abs(a))
    if (b < -0.001) r = Math.min(r, (pos.z + depth / 2 - 0.36) / -b)
    r = Math.max(0.03, r)
    hero.visible = r > 1.04
    if (!hero.visible) r = 0
    camera.position.set(pos.x + a * r, clamp(1.598 + r * (0.298 + sin(pitch)), 1.54, 3.21), pos.z + b * r)
    camera.lookAt(pos.x - a * 1.61, (hero.visible ? 1.21 : 1.598) - 1.61 * sin(pitch), pos.z - b * 1.61)
    fov = portrait ? 81 : 66
  } else {
    const a = cos(pitch) * sin(yaw),
      b = cos(pitch) * cos(yaw)
    let r = zoom + (riding ? 1.14 : 0) + (portrait ? 0.76 : 0)
    for (let d = 0.34; d <= r; d += 0.21)
      if (!cameraClear(pos.x + a * d, pos.z + b * d)) {
        r = Math.max(0.22, d - 0.28)
        break
      }
    if (r < 0.94) hero.visible = false
    const lift = Math.max(0, 2.54 - r) * 0.21
    aim.set(pos.x, viewY + 1.16 + lift, pos.z)
    camera.position.set(pos.x + a * r, Math.max(0.35, aim.y + r * sin(pitch) + 0.09), pos.z + b * r)
    if (!flying && (inGallery(pos.x, pos.z) || inGallery(camera.position.x, camera.position.z)))
      camera.position.y = clamp(camera.position.y, 0.5, 2.87)
    if (!flying && librarySurface(pos.x, pos.z)) {
      const floor = librarySurface(camera.position.x, camera.position.z)?.height ?? pos.y
      camera.position.y = clamp(camera.position.y, floor + 0.48, Math.min(pos.y, floor) + 2.94)
    }
    camera.lookAt(aim)
    fov += abs(speed) * 0.71
  }
  // Keep centimetre-thick markings distinct from the ground at aerial distances.
  if (photoMode) {
    if (photoHideSelf) hero.visible = false
    fov = clamp(fov + photoFovOffset, 24, 88)
  }
  camera.near = flying ? altitude * 0.075 : 0.145
  camera.fov = fov
  camera.updateProjectionMatrix()
}
const compass = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
for (let i = -12; i <= 84; i++) {
  const label = document.createElement('span')
  if (i % 9 === 0) label.textContent = compass[(8 + i / 9) % 8]
  $('bearing').append(label)
}
let lastMinute = -1,
  lastMap = -1
function hud() {
  if (lastMinute !== Math.floor(time)) {
    lastMinute = Math.floor(time)
    displayTime()
  }
  if (clock - lastMap < 0.08 && lastMap >= 0) return
  lastMap = clock
  const heading = ((((-yaw * 180) / pi) % 360) + 360) % 360
  $('bearing').style.transform = 'translateX(' + (-175 - heading * 2.8) + 'px)'
  $('needle').style.left = 50 + sin(yaw) * 43 + '%'
  $('needle').style.top = 50 - cos(yaw) * 43 + '%'
  if (!indoor) chart($('map').getContext('2d'), pos.x, pos.z, yaw, true, mp?.getMapPeers())
  vehicleControls()
  const near = doorway()
  const stairs = inStairs(),
    atTop = stairs && pos.y > stairwellTop - 0.01 && pos.z >= 1.75
  $('door').hidden = stairs ? !atTop && !(pos.y < 0.01 && pos.z >= 1.75) : !indoor && !near
  $('door').textContent = atTop
    ? '进自习室 E'
    : indoor
      ? '出楼 E'
      : near === doors[1]
        ? '走楼梯 E'
        : near?.[2].includes('食堂')
          ? '进食堂 E'
          : '进楼 E'
  if (near?.[2].endsWith('二楼')) $('door').textContent = '进二楼 E'

  if (near?.[2] === kfcName) $('door').textContent = '进肯德基 E'
  if (near === doors[0]) $('door').textContent = '进寝室 E'
  $('shortcut').hidden = atTop || !(near === doors[1] || indoor === doors[1] || stairs)
  $('shortcut').textContent = indoor === doors[1] ? '走楼梯 R' : '直达四楼 R'
  const libraryHint =
    !indoor && !flying && librarySurface(pos.x, pos.z)?.label === '图书馆南门' && pos.z > 137
  const turn = stairs && abs(pos.z) > 1.9 && pos.y > 0 && !atTop
  const atK = !indoor && !flying && pos.x > 224 && pos.x < 243 && abs(pos.z - kEntry[1]) < 4
  $('notice').hidden = !atK && !libraryHint && !turn && !(stairStop > clock && !indoor && !flying)
  $('notice').textContent = atK
    ? 'K 区西门 · 进门右转，沿连廊往南到 K1'
    : libraryHint
      ? '沿平台绕到题名石两侧上下台阶'
      : turn
        ? '沿平台绕过扶手，换到另一侧楼梯'
        : riding
          ? '前方有台阶，按 B 下车步行'
          : '走下台阶后可以骑车'
  if (inDorm()) {
    $('where').textContent = onBalcony(pos.z) ? 'K1 · 阳台' : 'K1 四人寝'
    return
  }
  if (stairs) {
    const level = pos.y / 3.6
    $('where').textContent =
      '数理楼 · ' +
      (Math.abs(level - Math.round(level)) < 0.001
        ? 1 + Math.round(level) + ' 楼'
        : Math.floor(level) + 1 + '–' + (Math.floor(level) + 2) + ' 楼楼梯间')
    return
  }
  let min = 109 ** 2,
    name = '秀山校区'
  for (const [x, z, l] of labels) {
    const dist = (pos.x - x) ** 2 + (pos.z - z) ** 2
    if (dist < min) {
      name = l
      min = dist
    }
  }
  let nearestStop = 22
  for (const [l, x, z] of destinations) {
    const distance = hypot(pos.x - x, pos.z - z)
    if (distance < nearestStop) {
      name = l
      nearestStop = distance
    }
  }
  name = residenceAt(pos.x, pos.z) ?? name
  if (!flying && pos.x > 56 && pos.x < 101 && pos.z > -119 && pos.z < -101) name = '八食堂南门'
  if (!flying && pos.x > 54 && pos.x < 97 && pos.z > -198 && pos.z < -175)
    name = abs(pos.x - eightStair.x) < 5 ? '八食堂外梯' : '八食堂北门'
  if (!flying && pos.x > -174 && pos.x < 315 && abs(pos.z - (2.55 - pos.x * 0.0048)) < 4.5) name = '慧中路'
  if (!flying && pos.z < -187 && pos.z > -207 && pos.x > 38 && pos.x < 61)
    name = pos.x < 47 ? '肯悦咖啡' : '肯德基'
  if (!flying && pos.x >= 130 && pos.x < 145 && pos.z > -327 && pos.z < -270) name = 'H 区商铺'
  if (!flying && underCanopy(pos.x, pos.z)) name = '阶教外廊'
  if (!flying) name = nearShop(pos.x, pos.z) ?? name
  if (!flying && inHallZone(pos.x, pos.z) && pos.y > 0.4)
    name = pos.y >= 4.64 ? '阶教二楼外廊' : '阶教北梯'
  if (atK) name = 'K 区西门'
  if (hypot(pos.x - gardens[0].x, pos.z - gardens[0].z) < 25) name = '阶梯教室花坛'
  if (!flying && inGallery(pos.x, pos.z))
    name =
      pos.z < -374
        ? 'K3 门厅'
        : pos.z > -318
          ? 'K1 门厅'
          : pos.z > -360 && pos.z < -342
            ? 'K2 门厅'
            : 'K 区连廊'
  if (pos.x > 392 && pos.x < 416 && Math.abs(pos.z - diningEast.z) < 9) name = '六食堂东梯'
  if (!flying) name = librarySurface(pos.x, pos.z)?.label ?? name
  if (pos.x < 323 && pos.x > 304 && abs(pos.z - diningWest.z) < 5) name = '六食堂西梯'
  $('where').textContent = indoor ? indoor[2] : /^[A-Z]\d?$|号$/.test(name) ? name + ' 学生公寓' : name
  if (photoMode) $('photoPlaceTag').textContent = '取景中 · ' + $('where').textContent
}
let toastTimer = null
function showToast(text, duration = 3400) {
  const el = $('mpToast')
  if (!el || !text) return
  el.textContent = text
  el.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    el.hidden = true
  }, duration)
}

function setChatOpen(open) {
  const box = $('chatBox')
  box.classList.toggle('collapsed', !open)
  $('chatForm').hidden = !open
  $('emoteRow').hidden = !open
  $('chatToggle').querySelector('span').textContent = open ? '收起' : '聊天'
  if (open) {
    const feed = $('chatFeed')
    feed.scrollTop = feed.scrollHeight
  }
}

function appendChatLine({ name, color, text, sys = false }) {
  const feed = $('chatFeed')
  if (!feed || !text) return
  const row = document.createElement('div')
  row.className = 'chat-item' + (sys ? ' sys' : '')
  if (sys) {
    row.textContent = text
  } else {
    const author = document.createElement('span')
    author.className = 'chat-name'
    author.style.color = color || '#ffd391'
    author.textContent = name + ':'
    const body = document.createElement('span')
    body.textContent = text
    row.append(author, body)
  }
  feed.append(row)
  while (feed.children.length > 35) feed.firstChild.remove()
  feed.scrollTop = feed.scrollHeight
  setTimeout(() => row.classList.add('faded'), 9500)
}

for (const emote of EMOTES) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = emote.label
  btn.onclick = () => {
    mp?.sendEmote(emote.kind)
  }
  $('emoteRow').append(btn)
}

$('chatToggle').onclick = () => {
  const open = $('chatBox').classList.contains('collapsed')
  setChatOpen(open)
  if (open) $('chatInput').focus()
}

$('chatForm').onsubmit = (e) => {
  e.preventDefault()
  const input = $('chatInput')
  const text = input.value.trim()
  if (text) mp?.sendChat(text)
  input.value = ''
  input.blur()
  setChatOpen(false)
}

function buildLocalState(rainActive) {
  const anchor = indoor && exitPos ? exitPos.pos : pos
  const umb =
    rainActive &&
    !indoor &&
    !flying &&
    !riding &&
    !underCanopy(pos.x, pos.z) &&
    !inGallery(pos.x, pos.z) &&
    !librarySurface(pos.x, pos.z)
  return {
    scene: indoor ? indoor[2] : 'campus',
    x: pos.x,
    y: pos.y,
    z: pos.z,
    ox: anchor.x,
    oz: anchor.z,
    ry: hero.rotation.y,
    rz: riding ? hero.rotation.z : 0,
    sp: speed,
    ride: riding === 'electric' ? 2 : riding === 'bicycle' ? 1 : 0,
    ph: phase,
    st: steer,
    br: braking ? 1 : 0,
    fly: flying ? 1 : 0,
    umb: umb ? 1 : 0,
    place: $('where').textContent || '秀山校区',
  }
}

let lastPeersSig = ''
function renderMpPanel(snap, syncFields = false) {
  const dotCls = 'mp-dot ' + snap.status
  $('onlineDot').className = dotCls
  $('onlineLabel').textContent =
    snap.status === 'online'
      ? `在线 · ${snap.onlineCount}人`
      : snap.status === 'connecting'
        ? '连接中'
        : '单机'

  $('mpStatusDot').className = dotCls
  $('mpStatusText').textContent =
    snap.status === 'online'
      ? `已进入 ${snap.label}`
      : snap.status === 'connecting'
        ? '正在连接秀山校园…'
        : '单机漫游'
  const extraTotal = snap.totalOnline > snap.onlineCount ? `（全校 ${snap.totalOnline} 人）` : ''
  $('mpRoomMeta').textContent =
    snap.status === 'online'
      ? `当前同屏 ${snap.onlineCount} 人${extraTotal}${snap.latencyMs ? ` · 延迟 ${snap.latencyMs}ms` : ''}`
      : '点击「重连」即可加入全校联机'
  $('mpToggleConn').textContent = snap.status === 'offline' ? '重连' : '单机'

  if (syncFields || document.activeElement !== $('mpNameInput')) {
    $('mpNameInput').value = snap.selfName === '秀山校友' ? '' : snap.selfName
  }

  $('mpPeerCount').textContent = `当前 ${snap.onlineCount} 人`
  const selfPlace = $('where').textContent || '东南门'
  const selfRide = riding === 'electric' ? 2 : riding === 'bicycle' ? 1 : 0
  const peersSig =
    `${snap.status}|${snap.selfName}|${snap.selfColor}|${selfPlace}|${selfRide}|${flying}|` +
    snap.peers.map((p) => `${p.id}:${p.name}:${p.color}:${p.place}:${p.ride}:${p.fly}`).join(';')
  if (!syncFields && peersSig === lastPeersSig) return
  lastPeersSig = peersSig

  const list = $('mpPeers')
  list.textContent = ''

  const makeRow = (info, isSelf) => {
    const item = document.createElement('div')
    item.className = 'mp-peer'
    const left = document.createElement('div')
    left.className = 'mp-peer-info'
    const dot = document.createElement('span')
    dot.className = 'mp-dot'
    dot.style.background = info.color || '#ffd391'
    dot.style.boxShadow = `0 0 8px ${info.color || '#ffd391'}88`
    const meta = document.createElement('div')
    const nameEl = document.createElement('div')
    nameEl.className = 'mp-peer-name'
    nameEl.textContent = info.name
    if (isSelf) {
      const me = document.createElement('span')
      me.className = 'mp-badge'
      me.textContent = '我'
      nameEl.append(me)
    }
    const locEl = document.createElement('div')
    locEl.className = 'mp-peer-loc'
    const extra = info.fly ? ' · 俯瞰中' : info.ride === 2 ? ' · 骑电驴' : info.ride === 1 ? ' · 骑车' : ''
    locEl.textContent = (info.place || '秀山校区') + extra
    meta.append(nameEl, locEl)
    left.append(dot, meta)
    item.append(left)

    if (!isSelf) {
      const go = document.createElement('button')
      go.type = 'button'
      go.textContent = '找TA'
      go.onclick = () => teleportToPeer(info)
      item.append(go)
    }
    return item
  }

  list.append(
    makeRow(
      {
        name: snap.selfName,
        color: snap.selfColor,
        place: selfPlace,
        ride: selfRide,
        fly: flying,
      },
      true,
    ),
  )

  for (const peer of snap.peers) {
    list.append(makeRow(peer, false))
  }

  if (snap.peers.length === 0) {
    const empty = document.createElement('div')
    empty.className = 'mp-empty'
    empty.textContent =
      snap.status === 'online'
        ? '此刻校园里暂时只有你一位校友，点右上「邀请好友」发给同学一起重返秀山吧！'
        : '当前处于单机漫游模式，随时可点击「重连」加入在线校园。'
    list.append(empty)
  }
}

let lastWeather = { day: 1, dusk: 0, night: 0, rain: false }
const mp = createMultiplayer({
  getLocalState: () => ({
    avatar,
    state: buildLocalState(lastWeather.rain),
  }),
  onStatusChange: (snap) => {
    renderMpPanel(snap, false)
  },
  onChatHistory: (history) => {
    $('chatFeed').textContent = ''
    for (const msg of history) appendChatLine(msg)
  },
  onChatMessage: (msg) => {
    appendChatLine(msg)
  },
  onSystemMessage: (text) => {
    appendChatLine({ text, sys: true })
  },
  onSystemNotice: (text) => {
    showToast(text)
  },
})

$('mpToggleConn').onclick = () => {
  if (mp.getSnapshot().status === 'offline') mp.connect()
  else mp.disconnect()
}
$('mpSaveName').onclick = () => {
  const name = $('mpNameInput').value.trim().slice(0, 16)
  if (!name) {
    showToast('请输入昵称')
    return
  }
  mp.setProfile(name, avatar)
  showToast(`昵称已更新为「${name}」`)
}
$('mpNameInput').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    $('mpSaveName').click()
  }
}
$('mpSwapAvatar').onclick = () => {
  changePerson()
  showToast('已切换人物外观')
}
$('mpCopyInvite').onclick = async () => {
  const link = mp.getInviteUrl()
  try {
    await navigator.clipboard.writeText(link)
    showToast('已复制邀请链接，发给校友即可同屏逛秀山')
  } catch {
    showToast('请复制当前网址分享给校友')
  }
}

let photoMode = false,
  photoHideSelf = false,
  photoHideTags = false,
  photoGridOn = true,
  photoFovOffset = 0,
  photoSource = null,
  photoComposed = null,
  photoFrame = 'film',
  photoFilter = 'none',
  photoMeta = null

function updatePhotoButtons() {
  $('photoHideSelf').classList.toggle('active', photoHideSelf)
  $('photoHideTags').classList.toggle('active', photoHideTags)
  $('photoGridToggle').classList.toggle('active', photoGridOn)
  $('photoGrid').classList.toggle('no-lines', !photoGridOn)
  $('photoViewToggle').textContent = first ? '第三人称' : '第一人称'
}

function setPhotoMode(active) {
  photoMode = !!active
  if (photoMode) {
    setChatOpen(false)
    mp?.setLabelsVisible(!photoHideTags)
    $('photoPlaceTag').textContent = '取景中 · ' + ($('where').textContent || '秀山校区')
  } else {
    mp?.setLabelsVisible(true)
    photoFovOffset = 0
    $('photoFov').value = '0'
  }
  $('game').classList.toggle('photo-mode', photoMode)
  $('photoHud').hidden = !photoMode
  updatePhotoButtons()
  controls()
  needsDraw = true
}

function renderPhotoPreview() {
  if (!photoSource) return
  photoComposed = composePhoto(photoSource, {
    ...photoMeta,
    frame: photoFrame,
    filter: photoFilter,
    caption: $('photoCaption').value,
  })
  $('photoPreview').src = photoComposed.toDataURL('image/png')
  for (const b of $('photoFrameRow').children) b.classList.toggle('active', b.dataset.id === photoFrame)
  for (const b of $('photoFilterRow').children) b.classList.toggle('active', b.dataset.id === photoFilter)
}

function triggerShutterFlash() {
  const flash = $('shutterFlash')
  flash.hidden = false
  flash.classList.remove('flash')
  void flash.offsetWidth
  flash.classList.add('flash')
  setTimeout(() => {
    flash.hidden = true
    flash.classList.remove('flash')
  }, 380)
}

function takeSnapshot() {
  playShutterSound()
  triggerShutterFlash()
  const prevHeroVis = hero.visible
  const prevBikeVis = bike.root.visible
  if (photoHideSelf) {
    hero.visible = false
    if (riding) bike.root.visible = false
  }
  mp?.setLabelsVisible(!photoHideTags)
  renderer.render(scene, camera)
  photoSource = captureCanvasFrame(renderer.domElement)
  hero.visible = prevHeroVis
  bike.root.visible = prevBikeVis

  const place = $('where').textContent || '秀山校区'
  const peerCount = mp?.countNearbyPeers(indoor ? indoor[2] : 'campus', pos) || 0
  photoMeta = {
    place,
    campusTime: `${$('hour').textContent} ${$('period').textContent}`.trim(),
    skyLabel: { clear: '晴天', rain: '小雨', after: '雨后' }[skyMode] || '晴天',
    peerCount,
    siteTag: location.hostname.includes('zhuangweiping.cn')
      ? 'zhuangweiping.cn/ahut-campus'
      : '重返安工大 · 秀山漫游',
  }
  $('photoCaption').value = ''
  $('photoCaption').placeholder =
    peerCount > 0 ? `默认：在 ${place} 与 ${peerCount} 位校友合影` : `默认：重返安工大 · ${place}`
  renderPhotoPreview()
  show('photo')
}

for (const item of PHOTO_FRAMES) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.dataset.id = item.id
  btn.textContent = item.label
  btn.onclick = () => {
    photoFrame = item.id
    renderPhotoPreview()
  }
  $('photoFrameRow').append(btn)
}

for (const item of PHOTO_FILTERS) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.dataset.id = item.id
  btn.textContent = item.label
  btn.onclick = () => {
    photoFilter = item.id
    renderPhotoPreview()
  }
  $('photoFilterRow').append(btn)
}

$('camera').onclick = () => setPhotoMode(!photoMode)
$('photoExit').onclick = () => setPhotoMode(false)
$('shutterBtn').onclick = () => takeSnapshot()
$('photoHideSelf').onclick = () => {
  photoHideSelf = !photoHideSelf
  updatePhotoButtons()
  needsDraw = true
}
$('photoHideTags').onclick = () => {
  photoHideTags = !photoHideTags
  mp?.setLabelsVisible(!photoHideTags)
  updatePhotoButtons()
  needsDraw = true
}
$('photoGridToggle').onclick = () => {
  photoGridOn = !photoGridOn
  updatePhotoButtons()
}
$('photoViewToggle').onclick = () => {
  if (!flying) {
    first = !first
    pitch = clamp(pitch, -0.165, 0.5)
    controls()
    updatePhotoButtons()
    needsDraw = true
  }
}
$('photoFov').oninput = (e) => {
  photoFovOffset = +e.target.value
  needsDraw = true
}
$('photoResetFov').onclick = () => {
  photoFovOffset = 0
  $('photoFov').value = '0'
  zoom = 4.24
  needsDraw = true
}
$('photoCaption').oninput = () => renderPhotoPreview()
$('photoDownload').onclick = async () => {
  if (!photoComposed) return
  await downloadCanvasPng(photoComposed, buildPhotoFilename(photoMeta?.place))
  showToast('照片已保存到本地')
}
$('photoCopy').onclick = async () => {
  if (!photoComposed) return
  try {
    const ok = await copyCanvasPng(photoComposed)
    showToast(ok ? '已复制到剪贴板，可直接粘贴到微信/QQ' : '当前浏览器不支持复制图片，请点保存图片')
  } catch {
    showToast('当前环境不支持复制图片，请点保存图片或长按保存')
  }
}
$('photoRetake').onclick = () => {
  close()
  if (!photoMode) setPhotoMode(true)
}

let lastPlanRefresh = 0
let last = performance.now()
function frame(now) {
  const elapsed = Math.min((now - last) / 1000, 0.45),
    simDt = Math.min(0.095, elapsed),
    dt = mode ? 0 : simDt
  last = now
  const mpOnline = mp.getSnapshot().status === 'online'
  if (!mode || mpOnline) {
    clock += simDt
    if (!mode) time = (time + elapsed * rate) % 1440
  }
  const shouldRender = !mode || mode === 'clock' || mode === 'multiplayer' || needsDraw
  if (!shouldRender) {
    if (mpOnline) {
      mp.update(simDt, clock, {
        scene,
        sceneKey: indoor ? indoor[2] : 'campus',
        weather: lastWeather,
        camera,
        heroPos: pos,
        heroVisible: hero.visible,
        riding,
        localState: buildLocalState(lastWeather.rain),
        heightAt: (x, z, y) => (inStairs() ? stairwellHeight(x, z, y) : groundHeight(x, z, y)),
      })
      if (mode === 'planner' && clock - lastPlanRefresh > 0.25) {
        lastPlanRefresh = clock
        const p = indoor ? exitPos.pos : pos
        chart($('plan').getContext('2d'), p.x, p.z, yaw, false, mp.getMapPeers())
      }
    }
    requestAnimationFrame(frame)
    return
  }
  needsDraw = false
  const dist = mode ? 0 : move(dt)
  breeze(clock)
  hall.update(pos, clock, !indoor && !flying)
  const weather = world.update(time / 60, clock, indoor ? exitPos.pos : pos, flying, skyMode)
  lastWeather = weather
  locate()
  if (!mode || mode === 'clock' || mode === 'multiplayer') {
    const animDt = mode === 'multiplayer' ? simDt : dt
    life(animDt, pos, weather.day, flying || !!indoor, camera.position, weather.rain, time / 60)
    student.animate(
      animDt,
      clock,
      mode ? 0 : speed,
      riding,
      phase,
      steer,
      weather.rain &&
        !indoor &&
        !flying &&
        !underCanopy(pos.x, pos.z) &&
        !inGallery(pos.x, pos.z) &&
        !librarySurface(pos.x, pos.z),
    )
    if (
      !riding &&
      !flying &&
      (inStairs() || (!indoor && (stairSurface(pos.x, pos.z, pos.y) || abs(viewY - pos.y) > 0.002)))
    ) {
      student.plantFeet((x, z) => (inStairs() ? stairwellHeight(x, z, pos.y) : groundHeight(x, z, pos.y)))
    }
    if (riding) {
      bike.root.position.copy(pos)
      bike.root.rotation.copy(hero.rotation)
      bike.root.visible = !(photoMode && photoHideSelf)
    }
    bike.animate(riding && !mode ? dist : 0, phase, steer, riding ? weather.night : 0, braking)
    mp.update(animDt, clock, {
      scene,
      sceneKey: indoor ? indoor[2] : 'campus',
      weather,
      camera,
      heroPos: pos,
      heroVisible: hero.visible,
      riding,
      localState: buildLocalState(weather.rain),
      heightAt: (x, z, y) => (inStairs() ? stairwellHeight(x, z, y) : groundHeight(x, z, y)),
    })
  }
  if (indoor) {
    scene.userData.setClock?.(time)
    roomLight(weather.day, weather.dusk, weather.rain)
    scene.userData.updateDorm?.(clock, weather)
    const seated = scene.userData.diners ?? scene.userData.readers
    seated?.forEach((person, i) => person.seatedMotion(clock + i * 1.7, !!scene.userData.diners))
  }
  hud()
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
const TOTAL_BOOT_BYTES = isMobile ? 15_200_000 : 24_200_000
let loadedBytes = 0
function reportProgress(delta) {
  loadedBytes += delta
  const pct = Math.min(96, Math.round((loadedBytes / TOTAL_BOOT_BYTES) * 100))
  const mb = (loadedBytes / 1048576).toFixed(1)
  $('status').textContent = `正在载入校园场景与角色 · ${pct}% (${mb} MB)`
  const bar = $('loadbar')
  if (bar) bar.style.width = `${pct}%`
}

async function bootCampus() {
  let skyBuffer
  if (isMobile) {
    // Load HDR and lightweight models sequentially on mobile to keep peak RAM well below iOS Jetsam limits.
    skyBuffer = await loadSkyBuffer(reportProgress)
    await loadPeople(reportProgress)
  } else {
    ;[skyBuffer] = await Promise.all([loadSkyBuffer(reportProgress), loadPeople(reportProgress)])
  }
  $('status').textContent = '正在构建秀山校区三维世界…'
  const bar = $('loadbar')
  if (bar) bar.style.width = '99%'
  // Yield a frame so mobile browsers paint 99% and let GC reclaim temporary fetch buffers before GPU upload.
  await new Promise((r) => setTimeout(r, 40))
  world = create(campus, skyBuffer)
  skyBuffer = null
  changePerson()
  hall.populate(actor)
  life = campusLife(campus)
  teleport(...arrival.slice(1))
  $('game').hidden = false
  last = performance.now()
  frame(last)
  $('loading').hidden = true
  preloadExtraHeroes()
  mp.connect()
}

bootCampus().catch((err) => {
  console.error(err)
  $('status').textContent = '载入失败，请使用支持 WebGL 2 的浏览器重新打开'
})
