import { hallRoutes, underCanopy } from './lectureHall.js'
import { scooter } from './scooter.js'
import { dress } from './studentStyle.js'
import { umbrella } from './umbrella.js'
import { gateway, approachEntrance } from './gate.js'
import hero0 from '../assets/students/hoodie-teen-hero.glb'
import hero1 from '../assets/students/teen-girl-hero.glb'
import hero2 from '../assets/students/teen-character-hero.glb'
import { walkway } from './atmosphere.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import hoodie from '../assets/students/hoodie-teen.glb'
import backpack from '../assets/students/teen-girl.glb'
import blue from '../assets/students/teen-character.glb'
import ochre from '../assets/students/woman-in-sweater.glb'
import athlete from '../assets/students/female-athlete.glb'
import charcoal from '../assets/students/man.glb'
import { group, blob, pi } from './art.js'
import { practice } from './practice.js'
import { open } from './real.js'
import { path, travel } from './traffic.js'
import { stairSurface } from './stairs.js'
import { bicycle } from './bike.js'
import { fetchBuffer } from './fetchBuffer.js'
import { isMobile } from './device.js'
import geo from './geo.json'

const library = [],
  pending = new Map(),
  loader = new GLTFLoader(),
  npcUrls = [hoodie, backpack, blue, ochre, athlete, charcoal],
  heroUrls = [hero0, hero1, hero2]

async function parseModel(url, i, onChunk) {
  const buffer = await fetchBuffer(url, onChunk)
  const model = await loader.parseAsync(buffer, '')
  model.scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true
      o.frustumCulled = true
      o.material.roughness = 0.9
      o.material.envMapIntensity = 0.52
      o.material.normalScale.setScalar(0.77)
      if (o.material.map) o.material.map.anisotropy = i >= 6 ? 8 : 2
      o.material.color.setScalar(0.84)
      o.material.metalness = 0
      if (i >= 6) {
        o.material.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <map_fragment>',
            `#include <map_fragment>
              float n=fract(sin(dot(floor(vMapUv*2100.),vec2(15.232,32.722)))*1365.);
              diffuseColor.rgb*=.947+n*.104;`,
          )
        }
      }
    }
  })
  library[i] = model
  return model
}

export async function loadPeople(onChunk) {
  if (isMobile) {
    // Load lightweight student GLBs sequentially on mobile to prevent iOS Safari/WKWebView OOM reloads.
    for (let i = 0; i < npcUrls.length; i++) {
      await parseModel(npcUrls[i], i, onChunk)
    }
    return
  }
  await Promise.all([
    ...npcUrls.map((url, i) => parseModel(url, i, onChunk)),
    parseModel(heroUrls[0], 6, onChunk),
  ])
}

export function hasHero(index) {
  return isMobile || Boolean(library[6 + index])
}

export function ensureHero(index) {
  if (isMobile) return Promise.resolve(library[index])
  const slot = 6 + index
  if (library[slot]) return Promise.resolve(library[slot])
  if (!pending.has(slot)) {
    pending.set(
      slot,
      parseModel(heroUrls[index], slot).catch((err) => {
        pending.delete(slot)
        throw err
      }),
    )
  }
  return pending.get(slot)
}

export function preloadExtraHeroes() {
  if (isMobile) return
  ensureHero(1).catch(() => {})
  ensureHero(2).catch(() => {})
}
const vec = (...a) => new T.Vector3(...a)
const rot = () => new T.Quaternion()
const X = vec(1, 0, 0)
const worldRot = (o) => o.getWorldQuaternion(rot())
const point = (o) => o.getWorldPosition(vec())
// Rotate in world space, then restore the joint's local frame.
function aim(a, b, target) {
  const delta = rot().setFromUnitVectors(
    point(b).sub(point(a)).normalize(),
    target.clone().sub(point(a)).normalize(),
  )
  const q = worldRot(a.parent)
  a.quaternion.premultiply(q.clone().invert().multiply(delta).multiply(q))
}
function solve(a, b, c, goal, pole) {
  const start = point(a),
    mid = point(b),
    r = start.distanceTo(mid),
    s = mid.distanceTo(point(c))
  const axis = goal.clone().sub(start)
  const d = T.MathUtils.clamp(axis.length(), Math.abs(r - s) + 0.001, r + s - 0.001)
  axis.normalize()
  const along = (r * r - s * s + d * d) / (2 * d)
  pole.addScaledVector(axis, -pole.dot(axis)).normalize()
  aim(
    a,
    b,
    start.addScaledVector(axis, along).addScaledVector(pole, Math.sqrt(Math.max(0, r * r - along * along))),
  )
  aim(b, c, goal)
}
export function actor(parent, index, detailed = false, look = index) {
  const source = (detailed ? library[6 + index] : null) ?? library[index],
    root = group(parent),
    model = clone(source.scene)
  root.add(model)
  const bones = {},
    rest = []
  model.traverse((o) => {
    if (o.isBone) {
      bones[o.name] = o
      rest.push([o, o.position.clone(), o.quaternion.clone()])
    }
  })
  const scale = [1.03, 1.045, 1.07, 1.02, 1, 1][index]
  model.scale.setScalar(scale)
  // Slightly longer adult proportions, with the head pivot at the base of the skull.
  dress(model, bones.Head, index, look)
  bones.Head.scale.multiplyScalar(0.934)
  const contacts = detailed ? [blob(root, 0, 0, 0.119, 0.207), blob(root, 0, 0, 0.119, 0.207)] : []
  const mixer = new T.AnimationMixer(model)
  const actions = Object.fromEntries(source.animations.map((clip) => [clip.name, mixer.clipAction(clip)]))
  blob(root, 0, 0, 0.43, 0.3)
  let motion = '',
    blend = 1
  const prior = rest.map(([o]) => [o.position.clone(), o.quaternion.clone()])
  function reset() {
    model.position.set(0, 0, 0)
    for (const [bone, p, q] of rest) {
      bone.position.copy(p)
      bone.quaternion.copy(q)
    }
  }
  function ride(crank, steer, electric) {
    const base = worldRot(root),
      axis = X.clone().applyQuaternion(base)
    const lean = (o, amount) => {
      const q = worldRot(o.parent)
      o.quaternion.premultiply(
        q.clone().invert().multiply(rot().setFromAxisAngle(axis, amount)).multiply(q),
      )
    }
    const seat = root.worldToLocal(point(bones.Hips))
    model.position.set(-seat.x, (electric ? 0.93 : 0.99) - seat.y, -0.145 - seat.z)
    lean(bones.Spine02, electric ? 0.12 : 0.46)
    lean(bones.Spine01, 0.115)
    lean(bones.neck, electric ? -0.16 : -0.4)
    const local = (...p) => root.localToWorld(vec(...p))
    for (const d of [-1, 1]) {
      const side = d > 0 ? 'Left' : 'Right',
        b = (suffix) => bones[side + suffix]
      const foot = b('Foot'),
        initial = worldRot(foot)
      const pedal = electric
        ? local(d * 0.146, 0.416, 0.067)
        : local(0.122 * d, 0.46 + d * 0.153 * Math.cos(crank), -0.06 + d * 0.153 * Math.sin(crank))
      solve(b('UpLeg'), b('Leg'), foot, pedal, vec(d * 0.11, 0, 1).applyQuaternion(base))
      foot.quaternion.copy(worldRot(foot.parent).invert().multiply(initial))
      const wrist = electric
        ? local(
            0.267 * d * Math.cos(steer) - 0.2 * Math.sin(steer),
            1.104,
            0.55 - 0.2 * Math.cos(steer) - 0.267 * d * Math.sin(steer),
          )
        : local(0.244 * d, 1.091, 0.394 - d * 0.244 * Math.sin(steer))
      solve(b('Arm'), b('ForeArm'), b('Hand'), wrist, vec(d * 0.52, -1, -0.5).applyQuaternion(base))
    }
  }
  const restWrist = bones.RightHand.quaternion.clone()
  let parasol
  function holdUmbrella(t, idx) {
    parasol ??= umbrella(root, idx)
    const hand = bones.RightHand,
      center = root.worldToLocal(point(bones.Spine02))
    const grip = parasol
    grip.visible = true
    grip.position.set(-0.199 + center.x * 0.55, center.y + 0.023, center.z + 0.198)
    grip.rotation.set(-0.153 + 0.023 * Math.cos(t * 1.7), 0, -0.119 + 0.025 * Math.sin(t * 1.85))
    const goal = grip.localToWorld(vec(-0.02, -0.043, -0.053))
    solve(
      bones.RightArm,
      bones.RightForeArm,
      hand,
      goal,
      vec(-0.37, -1, -0.17).applyQuaternion(worldRot(root)),
    )
    // Keep the wrist in line with the forearm instead of the source walk swing.
    hand.quaternion.copy(restWrist)
  }
  let headOffset = 0
  function animate(
    dt,
    t,
    speed,
    cycle = false,
    crank = 0,
    steer = 0,
    rain = false,
    idx = index,
    glance = 0,
  ) {
    // Remove the prior procedural glance before sampling the next pose.
    if (headOffset) bones.Head.rotateY(-headOffset)
    headOffset = glance
    const target = cycle ? 'ride' : speed > 2.75 ? 'run' : speed > 0.06 ? 'walk' : 'idle'
    if (target !== motion) {
      if (detailed && motion && motion !== 'ride' && target !== 'ride') {
        blend = 0
        rest.forEach(([bone], i) => {
          prior[i][0].copy(bone.position)
          prior[i][1].copy(bone.quaternion)
        })
      } else blend = 1
      mixer.stopAllAction()
      reset()
      const action = actions[target]?.reset().play()
      if (!detailed && action && target === 'walk')
        action.time = ((idx * 0.618) % 1) * action.getClip().duration
      motion = target
    }
    if (actions[target]) {
      mixer.update(dt * T.MathUtils.clamp(speed / (target === 'run' ? 4.4 : 1.62), 0.6, 1.5))
      model.position.y = -0.017
    } else {
      reset()
      if (cycle) ride(crank, steer, cycle === 'electric')
      else {
        const shift = Math.sin(t * 0.93) * 0.018 + 0.026
        bones.Spine02.rotateX(Math.sin(t * 2.1) * 0.017 + 0.037)
        bones.Spine01.rotateZ(shift)
        bones.Spine02.rotateY(0.058 * Math.sin(0.61 * t))
        bones.neck.rotateX(-0.044)
        bones.Head.rotateX(Math.sin(t * 0.52) * 0.054)
        // Shift weight toward the supporting leg, leaving both soles planted.
        if (detailed) {
          const base = worldRot(root)
          const legs = ['Left', 'Right'].map((side, i) => {
            const foot = bones[side + 'Foot']
            return [
              side,
              foot,
              point(foot).add(vec(0, 0, i ? 0.094 : -0.056).applyQuaternion(base)),
              worldRot(foot),
            ]
          })
          model.position.set(0.039 + 0.012 * Math.sin(0.92 * t), -0.014, 0)
          for (const [side, foot, goal, q] of legs) {
            solve(
              bones[side + 'UpLeg'],
              bones[side + 'Leg'],
              foot,
              goal,
              vec(0, 0, 1).applyQuaternion(base),
            )
            foot.quaternion.copy(worldRot(foot.parent).invert().multiply(q))
          }
        }
        bones.LeftForeArm.rotateX(-0.205 - 0.055 * Math.cos(t * 1.17))
        bones.RightForeArm.rotateX(-0.198 + 0.077 * Math.sin(t * 0.97))
        bones.Head.rotateY(
          Math.sin(t * 0.78) * 0.095 + 0.158 * Math.pow(Math.max(0, Math.sin(t * 0.45)), 5),
        )
        for (let d of [-1, 1]) {
          const arm = bones[d > 0 ? 'LeftArm' : 'RightArm']
          const parent = worldRot(arm.parent),
            q = rot().setFromAxisAngle(
              vec(0, 0, 1).applyQuaternion(worldRot(root)),
              (-0.38 + 0.022 * Math.cos(t * 1.4 + d) + d * 0.025) * d,
            )
          arm.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent))
        }
      }
    }
    if (blend < 1) {
      blend = Math.min(1, blend + dt * 5.8)
      rest.forEach(([bone], i) => {
        bone.position.lerp(prior[i][0], 1 - blend)
        bone.quaternion.slerp(prior[i][1], 1 - blend)
      })
    }
    if (glance) bones.Head.rotateY(glance)
    if (rain && !cycle) holdUmbrella(t, idx)
    else if (parasol) parasol.visible = false
    for (const [i, contact] of contacts.entries()) {
      const foot = root.worldToLocal(point(bones[i ? 'RightFoot' : 'LeftFoot']))
      contact.visible = !cycle && foot.y < 0.17
      contact.position.set(foot.x, 0.025, foot.z + 0.053)
    }
  }
  let sittingPose
  function study(seatHeight) {
    reset()
    const seat = root.worldToLocal(point(bones.Hips))
    model.position.set(-seat.x, seatHeight - seat.y, -seat.z)
    function bend(o, angle) {
      const parent = worldRot(o.parent)
      const axis = X.clone().applyQuaternion(worldRot(root))
      o.quaternion.premultiply(
        parent.clone().invert().multiply(rot().setFromAxisAngle(axis, angle)).multiply(parent),
      )
    }
    bend(bones.Spine02, 0.21)
    bend(bones.neck, 0.28)
    for (const side of ['Left', 'Right']) {
      bend(bones[side + 'UpLeg'], -1.5)
      bend(bones[side + 'Leg'], 1.59)
      bend(bones[side + 'Arm'], -0.53)
      bend(bones[side + 'ForeArm'], -0.95)
    }
    sittingPose = [bones.Spine02, bones.neck, bones.Head].map((b) => b.quaternion.clone())
  }
  function seatedMotion(t, dining) {
    const [back, neck, head] = sittingPose
    const lift = dining ? Math.pow(Math.max(0, Math.sin(t * 1.46)), 3) : 0
    bones.Spine02.quaternion.copy(back)
    bones.Spine02.rotateX(0.025 * Math.sin(t * 1.68) + 0.054 * lift)
    bones.neck.quaternion.copy(neck)
    bones.neck.rotateX(0.039 * Math.sin(t * 0.99) + 0.047 * lift)
    bones.Head.quaternion.copy(head)
    bones.Head.rotateY(0.115 * Math.sin(t * 0.72))
    const base = worldRot(root)
    for (const d of [-1, 1]) {
      const side = d > 0 ? 'Left' : 'Right'
      const reach = d < 0 ? lift : 0
      const wrist = vec(
        d * (0.147 - 0.047 * reach) + (d < 0 ? 0.024 * Math.sin(t * 3.2) : 0),
        (dining ? 0.957 : 0.885) + 0.255 * reach,
        (dining ? 0.456 : 0.49) - 0.182 * reach,
      )
      solve(
        bones[side + 'Arm'],
        bones[side + 'ForeArm'],
        bones[side + 'Hand'],
        root.localToWorld(wrist),
        vec(d * 0.41, -1, -0.32).applyQuaternion(base),
      )
    }
  }
  function plantFeet(heightAt) {
    for (const [i, side] of ['Left', 'Right'].entries()) {
      const ankle = bones[side + 'Foot'],
        p = point(ankle)
      const ground = heightAt(p.x, p.z)
      if (ground == null) continue
      const delta = ground - root.parent.position.y
      if (Math.abs(delta) > 0.38) continue
      const rotation = worldRot(ankle)
      // Keep the swing in the animation but lift the leading foot onto the higher tread.
      p.y += delta
      solve(
        bones[side + 'UpLeg'],
        bones[side + 'Leg'],
        ankle,
        p,
        vec(0, 0, 1).applyQuaternion(worldRot(root)),
      )
      ankle.quaternion.copy(worldRot(ankle.parent).invert().multiply(rotation))
      contacts[i].position.y = delta + 0.019
    }
  }
  function practicePose(t, bat, height, reach, swing) {
    reset()
    const base = worldRot(root)
    bones.Spine01.rotateY(swing * 0.42)
    bones.Spine02.rotateX(0.05 + 0.03 * Math.sin(3 * t))
    bones.neck.rotateX(-0.11)
    for (const d of [-1, 1]) {
      const side = d < 0 ? 'Right' : 'Left'
      const wrist = bat
        ? d < 0
          ? vec(-0.37, height, reach)
          : vec(0.39, 1.03, 0.19 - swing * 0.25)
        : vec(d * 0.133, height, reach)
      solve(
        bones[side + 'Arm'],
        bones[side + 'ForeArm'],
        bones[side + 'Hand'],
        root.localToWorld(wrist),
        vec(0.63 * d, -1, -0.25).applyQuaternion(base),
      )
    }
  }
  return { root, animate, study, seatedMotion, plantFeet, practice: practicePose }
}
// Virtual students move over continuous routes. Only nearby skeletons are evaluated.
export function campusLife(scene) {
  const routes = []
  const motors = []
  const looks = [0, 1, 2, 1, 0, 2, 1, 5, 2, 0, 1, 2, 0, 1, 4, 0, 2, 1, 0, 1]
  const colors = [0x397885, 0x8d3035, 0xe2ae42, 0x343d47, 0xc7ccbf]
  let seed = 631
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function route(points, spacing, lane = 0.59, kind = 'walk') {
    const sprint = kind === 'run',
      bike = kind === 'bike',
      food = kind === 'food'
    const road = path(points, lane, sprint)
    if (road.length < 10) return
    const count = Math.ceil(road.length / spacing)
    for (let i = 0; i < count; i++) {
      const f = (i + 0.15 + 0.7 * random()) / count
      const start = sprint ? road.period * f : road.half * (i % 2 ? 2 - f : f)
      const pair = !sprint && !bike && lane >= 1.2 && random() < (food ? 0.68 : 0.34)
      const v = sprint
        ? 3.05 + random() * 0.93
        : bike
          ? 3.45 + random() * 1.34
          : 1.04 + random() * (pair ? 0.26 : 0.56)
      const activity = random()
      for (let m = 0; m <= (pair ? 1 : 0); m++) {
        const id = routes.length
        const electric = bike && id % 5 < 2
        routes.push({
          road,
          start: start + 0.21 * m,
          v: electric ? v + 1.2 : v,
          electric,
          bike,
          sprint,
          food,
          activity,
          id,
          side: pair ? (m - 0.5) * 0.94 : (random() - 0.5) * (lane > 2 ? 0.65 : 0.23),
          partner: pair ? m * 2 - 1 : 0,
          idx: sprint ? [4, 2, 1, 2, 4, 0][id % 6] : bike ? id % 3 : looks[id % looks.length],
          look: Math.floor(random() * 9),
          shift: 0,
          phase: random(),
          last: -1,
        })
      }
    }
  }
  for (const [name, type, p, area] of geo.roads) {
    if (area || p[0][1] === -292.06) continue
    if (type === 'residential' || type === 'primary') {
      const food = p[0][0] === 227.19 && p.at(-1)[0] === 316.97
      route(p, food ? 12 : name ? 19 : 44, 3.19, food ? 'food' : 'walk')
      if (name || food || type === 'primary') route(p, food ? 62 : 76, 1.47, 'bike')
    } else if (type === 'footway') route(p, 47)
  }
  route(
    [
      [231, -292.1],
      [335, -293.3],
    ],
    13,
    1.36,
  )
  route(
    [
      [231, -292.1],
      [335, -293.3],
    ],
    95,
    0.62,
    'bike',
  )
  route(
    [
      [288, -96],
      [288, -13],
    ],
    14,
  )
  route(
    [
      [64, 155],
      [126, 175],
    ],
    12,
  )
  route(
    [
      [42, 300],
      [65, 222],
      [76, 181],
    ],
    23,
  )
  route(
    [
      [42, 300],
      [65, 222],
      [76, 181],
    ],
    115,
    1.68,
    'bike',
  )
  route(
    [
      [387, 239],
      [432, 264],
      [475, 281],
    ],
    13,
    1.29,
  )
  route(
    [
      [227, -371.2],
      [247, -371.2],
      [247, -315],
    ],
    25,
  )
  for (const d of [-1, 1]) {
    const p = [gateway(12 * d, 49), gateway(11 * d, 11), gateway(11 * d, -33), gateway(13 * d, -83)]
    route(p, 24, 1.57)
    route(p, 119, 0.68, 'bike')
  }
  route(
    [
      [35, -36],
      [65, -36],
    ],
    11,
    1.5,
  )
  route(
    [
      [55, -192],
      [96, -193],
    ],
    13,
    1.36,
    'food',
  )
  route(
    [
      [325, 251],
      [350, 250],
    ],
    11,
    1.26,
    'food',
  )
  route(
    [
      [136, -324],
      [136, -248],
    ],
    18,
    1.31,
  )
  route(
    [
      [326, -15],
      [375, -15],
    ],
    14,
    1.39,
    'food',
  )
  route(
    [
      [35, -195],
      [61, -195],
    ],
    13,
    1.22,
    'food',
  )
  const track = []
  for (let k = 0; k <= 96; k++) {
    const angle = (k * pi) / 48,
      x = 39 * Math.cos(angle),
      z = 39 * Math.sin(angle) + (k < 48 ? 40 : -40)
    track.push([
      -363.92 + x * Math.cos(0.36) - z * Math.sin(0.36),
      124.57 + x * Math.sin(0.36) + z * Math.cos(0.36),
    ])
  }
  track.push(track[0])
  route(track, 55, 0, 'run')
  for (const path of hallRoutes) route(path, 22, 0.58)
  const pool = Array.from({ length: 54 }, () => [])
  const crowd = group(scene)
  const drills = practice(crowd, actor)
  // A few students stop at the counters. Never occupy the open path to a shop.
  const customers = [-6.4, 0, 6.4].flatMap((u, i) =>
    [
      [249.9 + u - 1.6, 224.72 - u * 0.061],
      [288.6 + u - 1.6, 222.28 - u * 0.061],
    ].map(([x, z], j) => ({
      x,
      z,
      idx: looks[i * 2 + j],
      look: (i + 3 * j) % 9,
      id: routes.length + 2 * i + j,
      v: 0,
      activity: random(),
      shift: 0,
      phase: random(),
    })),
  )
  let t = 0,
    frame = 0
  return (dt, pos, day, hidden, eye, rain, hour = 14) => {
    t += dt
    frame++
    crowd.visible = !hidden
    if (hidden) return
    const ex = eye.x - pos.x,
      ez = eye.z - pos.z,
      range = ex * ex + ez * ez
    const obscures = (x, z, width) => {
      if (range < 0.25 || eye.y > 4.6) return false
      const a = T.MathUtils.clamp(((x - pos.x) * ex + (z - pos.z) * ez) / range, 0, 1)
      return a > 0.02 && Math.hypot(x - pos.x - a * ex, z - pos.z - a * ez) < width
    }
    drills(t, pos, obscures, !rain && hour >= 6 && hour < 22)
    const meal = Math.max(
      ...[7.4, 11.9, 17.8].map((h) => 1 - T.MathUtils.smoothstep(Math.abs(h - hour), 0.34, 1.22)),
    )
    const near = []
    function consider(r, p) {
      const dist = (pos.x - p.x) ** 2 + (pos.z - p.z) ** 2
      if (dist > 80 ** 2) return
      approachEntrance(p.x, p.z)
      if (!open(p.x, p.z)) return
      near.push({ ...p, dist, r })
    }
    for (const r of routes) {
      const busy = r.food ? 0.63 + 0.37 * meal : 0.87
      if (r.activity > busy * (0.13 + 0.87 * day)) continue
      const gap = r.partner && rain ? 0.225 * r.partner : 0
      consider(r, travel(r.road, r.start + t * r.v, r.side + gap))
    }
    if (hour > 6 && hour < 21)
      for (const r of customers)
        if (r.activity < 0.52 + 0.48 * meal) consider(r, { x: r.x, z: r.z, dx: -0.06, dz: -0.998 })
    // Limit rig updates on mobile. Keep actors already on screen a bit longer.
    const score = (p) => p.dist * (p.r.last === frame - 1 ? 0.82 : 1)
    near.sort((a, b) => score(a) - score(b))
    const accepted = []
    let motorCount = 0,
      cyclists = 0,
      walkers = 0
    for (const p of near) {
      if (p.r.bike ? cyclists >= 4 : walkers >= 16) continue
      if (p.r.bike) cyclists++
      else walkers++
      accepted.push(p)
    }
    // Stationary people and riders have priority. Resolve crossing paths in a
    // stable order so two walkers do not keep switching sides on approach.
    const priority = (p) => (!p.r.v ? 0 : p.r.bike ? 1 : 2)
    accepted.sort((a, b) => priority(a) - priority(b) || a.r.id - b.r.id)
    const used = pool.map(() => 0)
    const occupied = [{ id: -1, x: pos.x, z: pos.z, radius: 0.71 }]
    for (const p of accepted) {
      const { r, dx, dz } = p
      const radius = r.bike ? 0.6 : rain ? 0.69 : 0.4
      let shift = 0
      const reach = r.bike ? 6.4 : 3.3
      if (r.v)
        for (const other of occupied) {
          const u = other.x - p.x,
            v = other.z - p.z
          const along = u * dx + v * dz,
            across = v * dx - u * dz
          const gap = other.radius + radius
          if (along < -1.7 || along > reach || Math.abs(across) >= gap) continue
          const weight =
            (1 - T.MathUtils.smoothstep(along, 0.45, reach)) * T.MathUtils.smoothstep(along, -1.7, -0.52)
          const direction = r.avoid === other.id && r.last === frame - 1 ? r.dir : across > 0 ? -1 : 1
          const d = direction * weight * (gap - Math.abs(across))
          if (Math.abs(d) > Math.abs(shift)) {
            shift = d
            r.avoid = other.id
            r.dir = direction
          }
        }
      if (!shift) r.avoid = null
      const before = r.last === frame - 1 ? r.shift : shift
      r.shift = T.MathUtils.lerp(before, shift, 1 - Math.exp(-dt * 7))
      let x = p.x - dz * r.shift,
        z = p.z + dx * r.shift
      if (r.shift && (!open(x, z) || stairSurface(x, z)?.blocked)) {
        x = p.x
        z = p.z
        r.shift = 0
      }
      const surface = stairSurface(x, z)
      if (surface?.blocked || (r.bike && surface)) continue
      if (
        Math.hypot(x - pos.x, z - pos.z) < (r.bike ? 1.03 : 0.64) ||
        obscures(x, z, r.bike ? 1 : rain ? 0.87 : 0.61)
      )
        continue
      occupied.push({ x, z, radius, id: r.id })
      const j = r.idx * 9 + r.look,
        k = used[j]++
      const person = (pool[j][k] ??= actor(crowd, r.idx, false, r.look))
      const o = person.root
      o.visible = true
      o.position.set(x, Math.max(walkway(x, z), surface?.height ?? 0), z)
      const lean = T.MathUtils.clamp((r.shift - before) / Math.max(dt * r.v, 0.01), -0.42, 0.42)
      o.rotation.y = Math.atan2(dx, dz) - lean
      o.scale.setScalar(r.bike ? 1 : 0.963 + 0.016 * (r.id % 6))
      r.last = frame
      if (r.bike) {
        // Reuse at most four motor scooters, even when crossing the entire campus.
        const bike = r.electric
          ? (motors[motorCount++] ??= scooter(crowd, null, 0xb8c9dc))
          : (r.model ??= bicycle(crowd, colors[r.id % colors.length]))
        bike.root.visible = true
        bike.root.position.copy(o.position)
        bike.root.rotation.copy(o.rotation)
        const phase = t * r.v + r.start,
          steer = p.turn ? 0.4 : -lean * 0.4
        person.animate(dt, t, 0, r.electric ? 'electric' : true, phase, steer)
        bike.animate(dt * r.v, phase, steer, r.electric ? 1 - day : 0)
      } else {
        const glance =
          r.partner && !p.turn
            ? r.partner * 0.36 * T.MathUtils.smoothstep(Math.sin(t * 1.09 + r.start + r.phase), 0.53, 0.97)
            : 0
        person.animate(
          dt,
          t + r.id,
          r.v * (0.94 + 0.12 * r.phase),
          false,
          0,
          0,
          rain && !r.sprint && !underCanopy(x, z),
          r.id,
          glance,
        )
      }
    }
    for (let i = motorCount; i < motors.length; i++) motors[i].root.visible = false
    for (const r of routes) if (r.model && r.last !== frame) r.model.root.visible = false
    pool.forEach((p, i) => {
      for (let k = used[i]; k < p.length; k++) p[k].root.visible = false
    })
  }
}
