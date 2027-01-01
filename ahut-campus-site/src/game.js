import { dorms, residenceAt } from './residences.js'
import { arrival } from './gate.js'
import { breeze, loadSkyBuffer } from './landscape.js'
import { walkway } from './atmosphere.js'
import * as T from 'three'
import { create, chart, open, cameraClear, closest, mapPoint, labels } from './real.js'
import { elevation } from './stairs.js'
import { group, pi } from './art.js'
import { loadPeople, hasHero, ensureHero, preloadExtraHeroes, actor, campusLife } from './people.js'
import { bicycle } from './bike.js'
import { dorm, classRoom } from './rooms.js'

const $ = (id) => document.getElementById(id)
const { sin, cos, abs, hypot } = Math,
  clamp = T.MathUtils.clamp
const approach = (current, target, k) =>
  current + Math.atan2(sin(target - current), cos(target - current)) * k
const renderer = new T.WebGLRenderer({
  canvas: $('world'),
  antialias: true,
  powerPreference: 'high-performance',
})
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.07
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const camera = new T.PerspectiveCamera(55, 1, 0.145, 565)
const campus = new T.Scene(),
  hero = group(campus),
  pos = hero.position,
  bike = bicycle(campus)
let world = null
const doors = [
  [267, -292, 'K1 四人寝', dorm],
  [-32, 268, '数理楼四楼', classRoom],
]
const destinations = [
  arrival,
  ['K1', 261.58, -291.38, -1.22, -0.047],
  ['G1', ...dorms.find((d) => d.id === 'G1').approach],
  ['西篮球场', 271, -12, 0.06, 0.07],
  ['六食堂', 303, -39, -1.76, -0.11],
  ['慧中路', 104, 4, pi / 2, 0],
  ['振华图书馆', 48, 245, -0.446, -0.108],
  ['湖桥', 4, 104, -2.35, 0.02],
  ['西田径场', -349, 126, 1.21, 0.03],
  ['数理楼', -21, 254, 0.63, -0.11],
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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(2500000 / (w * h))))
  renderer.setSize(w, h, false)
  camera.updateProjectionMatrix()
}
resize()
addEventListener('resize', resize)
function changePerson() {
  if (student) hero.remove(student.root)
  avatar = student ? (avatar + 1) % 3 : 0
  const selected = avatar
  student = actor(hero, selected, true)
  student.animate(0, clock, 0, riding, phase, steer)
  if (!hasHero(selected)) {
    ensureHero(selected)
      .then(() => {
        if (avatar === selected && student) {
          hero.remove(student.root)
          student = actor(hero, selected, true)
          student.animate(0, clock, speed, riding, phase, steer)
          needsDraw = true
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
    if (open(x, z)) {
      bike.root.position.set(x, Math.max(walkway(x, z), elevation(x, z)), z)
      bike.root.rotation.set(0, a + 1.03, -0.07, 'YXZ')
      bike.root.visible = true
      return
    }
  }
  bike.root.visible = false
}
function controls() {
  $('ride').hidden = !!indoor || flying
  $('view').hidden = flying
  $('fly').hidden = !!indoor
  $('ride').querySelector('span').textContent = riding ? '下车' : '骑车'
  $('fly').querySelector('span').textContent = flying ? '落地' : '俯瞰'
  $('view').querySelector('span').textContent = first ? '第三人称' : '视角'
  $('run').textContent = flying ? '快速' : '跑步'
  $('walkingKeys').hidden=riding
  $('cyclingKeys').hidden=!riding
  $('radar').hidden = !!indoor
  $('speed').hidden = !riding
  hero.visible = !first && !flying
  if (world) world.markers.visible = flying
}
function ride() {
  if (flying || indoor) return
  riding = !riding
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
    pos.set(x, Math.max(walkway(x, z), elevation(x, z)), z)
  }
  controls()
}
function doorway() {
  return doors.find(([x, z]) => !flying && !riding && hypot(pos.x - x, pos.z - z) < 4.4)
}
function leave() {
  if (!indoor) return
  scene = campus
  scene.add(hero)
  pos.copy(exitPos.pos)
  hero.scale.setScalar(1)
  yaw = exitPos.yaw
  pitch = exitPos.pitch
  indoor = null
  hero.rotation.y = yaw + pi
  controls()
}
function enter() {
  if (indoor) {
    leave()
    return
  }
  const d = doorway()
  if (!d) return
  exitPos = { pos: pos.clone(), yaw, pitch }
  indoor = d
  scene = d[4] ??= d[3]()
  if (scene.userData.quilt) scene.userData.quilt.visible = false
  if (d === doors[1] && !scene.userData.readers) {
    scene.userData.readers = []
    for (const [x, z, i] of [
      [-2.89, -1.98, 1],
      [2.89, -1.98, 2],
      [-2.89, 1.06, 3],
    ]) {
      const reader = actor(scene, i)
      reader.root.position.set(x, 0, z)
      reader.root.scale.setScalar(1.35)
      reader.root.rotation.y = pi
      reader.study()
      scene.userData.readers.push(reader)
    }
  }
  scene.add(hero)
  hero.scale.setScalar(1.42)
  pos.set(0, 0, 2.91)
  yaw = 0
  pitch = 0.06
  hero.rotation.y = pi
  controls()
}
function teleport(x, z, a = yaw, p = 0.043) {
  const pt = closest(x, z)
  if (!pt) {
    $('note').textContent = '请选择校园范围内的空地'
    return
  }
  leave()
  stop()
  pos.set(pt[0], elevation(...pt), pt[1])
  yaw = a
  pitch = p
  hero.rotation.y = pi + yaw
  speed = steer = reverseDelay = 0
  if (!riding) bike.root.visible = false
  lastMap = -1
  close()
  controls()
}
function stop() {
  keys.clear()
  reverseDelay = 0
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
  $('panel').className = id === 'planner' ? 'map' : ''
  $('title').textContent = { guide: '秀山漫游', clock: '校园时间', planner: '秀山校区 · 校园地图' }[id]
  for (const k of ['guide', 'clock', 'planner']) $(k).hidden = id !== k
  if (id === 'planner') {
    const p = indoor ? exitPos.pos : pos
    chart($('plan').getContext('2d'), p.x, p.z, yaw, false)
    $('note').textContent = '点击校内空地或上方地名传送'
  }
  if (id === 'clock') displayTime()
}
$('close').onclick = $('back').onclick = $('resume').onclick = close
$('overlay').onclick = (e) => {
  if (e.target === $('overlay')) close()
}
$('ride').onclick = ride
$('fly').onclick = fly
$('door').onclick = enter
$('view').onclick = () => {
  if (!flying) {
    first = !first
    pitch = clamp(pitch, -0.165, 0.5)
    controls()
  }
}
$('pause').onclick = () => show('guide')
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
  b.onclick = () => teleport(...args)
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
  $('weather').setAttribute('href', time < 357 || time >= 1085 ? '#moon' : '#sun')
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
const shortcuts = {
  KeyV: 'view',
  KeyB: 'ride',
  KeyT: 'time',
  KeyM: 'atlas',
  KeyF: 'fly',
  KeyC: 'person',
  KeyE: 'door',
}
addEventListener('keydown', (e) => {
  if (!student) return
  const k = e.code
  if (k === 'Escape' && !e.repeat) {
    mode ? close() : show('guide')
    return
  }
  if (mode) {
    if (!e.repeat && ((mode === 'clock' && k === 'KeyT') || (mode === 'planner' && k === 'KeyM'))) close()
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
  if (indoor) return abs(x) < (indoor === doors[0] ? 2 : 1.63) && z < 4.51 && z > -3.06
  return flying ? abs(x) < 788 && z > -474 && z < 558 : open(x, z)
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
    const decelerate = (rate) => Math.sign(speed)*Math.max(0,abs(speed)-dt*rate)
    if (!reverse) reverseDelay=0
    if (keys.has('Space')) {
      speed=decelerate(8.6)
      reverseDelay=0
    } else if (reverse && speed>0) {
      speed=decelerate(7.2)
      reverseDelay=.18
    } else if (reverse) {
      reverseDelay=Math.max(0,reverseDelay-dt)
      if(!reverseDelay) speed=Math.max(-1.65,speed-dt*(2.4*z+speed*.5))
    } else if (forward && speed<0) speed=decelerate(6.2)
    else if(forward) speed=Math.min(fast?10.6:7.15,speed+dt*(-z*3.42-speed*.31))
    else speed=decelerate(speed<0?3.1:.63+speed*.095)
    steer = T.MathUtils.damp(steer, -x * 0.53, 9, dt)
    const direction = speed<0?-1:1
    hero.rotation.y += direction * steer * (1.7 + Math.min(1, abs(speed) * 0.43)) * dt
    if (!drag && abs(speed)>0.05) yaw=approach(yaw,hero.rotation.y-pi,1-Math.exp(-dt*6))
    hero.rotation.z = T.MathUtils.damp(hero.rotation.z, -steer * speed * 0.055, 8, dt)
    dx = sin(hero.rotation.y) * speed * dt
    dz = cos(hero.rotation.y) * speed * dt
  } else {
    const len = hypot(x, z)
    speed = Math.min(1, len) * (flying ? (fast ? 94 : 42) : indoor ? 2.68 : fast ? 5.46 : 1.96)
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
    if (pass(xx, pos.z)) pos.x = xx
    if (pass(pos.x, zz)) pos.z = zz
  }
  pos.y = indoor || flying ? 0 : Math.max(walkway(pos.x, pos.z), elevation(pos.x, pos.z))
  const dist = hypot(pos.x - ox, pos.z - oz)
  if (dist < 0.0001 && dt > 0) speed = 0
  if (riding) {
    const travel=dist*Math.sign(speed)
    phase += travel / 1.03
    $('reverse').hidden=speed>=0
    $('speed').querySelector('b').textContent = (abs(speed) * 3.6).toFixed(1)
    return travel
  }
  return dist
}
const aim = new T.Vector3()
function locate() {
  const height = indoor ? 1.42 : 1
  hero.visible = !first && !flying
  let fov = portrait ? 68 : 54
  if (flying) {
    camera.position.set(pos.x + altitude * 0.51 * sin(yaw), altitude, pos.z + altitude * 0.51 * cos(yaw))
    camera.lookAt(pos.x, 0, pos.z)
    fov = 67
  } else if (first) {
    camera.position.copy(pos)
    camera.position.y += (riding ? 1.51 : 1.598) * height
    if (riding) {
      camera.position.x += 0.09 * sin(hero.rotation.y)
      camera.position.z += 0.09 * cos(hero.rotation.y)
    }
    camera.rotation.set(-pitch, yaw, 0, 'YXZ')
    fov = portrait ? 81 : 72
  } else if (indoor) {
    const r = 4.5
    camera.position.set(clamp(pos.x + sin(yaw) * r, -5.1, 5.1), 4.8, clamp(pos.z + cos(yaw) * r, -5.02, 9))
    camera.lookAt(pos.x - sin(yaw) * 1.61, 1.44, pos.z - cos(yaw) * 1.61)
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
    aim.set(pos.x, pos.y + 1.16 + lift, pos.z)
    camera.position.set(pos.x + a * r, Math.max(0.35, aim.y + r * sin(pitch) + 0.09), pos.z + b * r)
    camera.lookAt(aim)
    fov += abs(speed) * 0.71
  }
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
  if (!indoor) chart($('map').getContext('2d'), pos.x, pos.z, yaw, true)
  const near = doorway()
  $('door').hidden = !indoor && !near
  $('door').textContent = indoor ? '出楼 E' : '进楼 E'
  let min = 109 ** 2,
    name = '秀山校区'
  for (const [x, z, l] of labels) {
    const dist = (pos.x - x) ** 2 + (pos.z - z) ** 2
    if (dist < min) {
      name = l
      min = dist
    }
  }
  for (const [l, x, z] of destinations) {
    if (hypot(pos.x - x, pos.z - z) < 22) {
      name = l
      break
    }
  }
  name = residenceAt(pos.x, pos.z) ?? name
  $('where').textContent = indoor ? indoor[2] : /^[A-Z]\d?$|号$/.test(name) ? name + ' 学生公寓' : name
}
let last = performance.now()
function frame(now) {
  const elapsed = Math.min((now - last) / 1000, 0.45),
    dt = mode ? 0 : Math.min(0.095, elapsed)
  last = now
  if (!mode) {
    clock += dt
    time = (time + elapsed * rate) % 1440
  }
  if (mode && mode !== 'clock' && !needsDraw) {
    requestAnimationFrame(frame)
    return
  }
  needsDraw = false
  const dist = mode ? 0 : move(dt)
  breeze(clock)
  const weather = world.update(time / 60, clock, indoor ? exitPos.pos : pos, flying)
  locate()
  if (!mode || mode === 'clock') {
    life(dt, pos, weather.day, flying || !!indoor, camera.position)
    student.animate(dt, clock, speed, riding, phase, steer)
    if (riding) {
      bike.root.position.copy(pos)
      bike.root.rotation.copy(hero.rotation)
      bike.root.visible = true
    }
    bike.animate(riding ? dist : 0, phase, steer, riding ? weather.night : 0)
  }
  hud()
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
const TOTAL_BOOT_BYTES = 24_200_000
let loadedBytes = 0
function reportProgress(delta) {
  loadedBytes += delta
  const pct = Math.min(96, Math.round((loadedBytes / TOTAL_BOOT_BYTES) * 100))
  const mb = (loadedBytes / 1048576).toFixed(1)
  $('status').textContent = `正在载入校园场景与角色 · ${pct}% (${mb} MB)`
  const bar = $('loadbar')
  if (bar) bar.style.width = `${pct}%`
}

Promise.all([loadSkyBuffer(reportProgress), loadPeople(reportProgress)])
  .then(([skyBuffer]) => {
    $('status').textContent = '正在构建秀山校区三维世界…'
    const bar = $('loadbar')
    if (bar) bar.style.width = '99%'
    world = create(campus, skyBuffer)
    changePerson()
    life = campusLife(campus)
    teleport(...arrival.slice(1))
    $('game').hidden = false
    last = performance.now()
    frame(last)
    $('loading').hidden = true
    preloadExtraHeroes()
  })
  .catch((err) => {
    console.error(err)
    $('status').textContent = '载入失败，请使用支持 WebGL 2 的浏览器重新打开'
  })
