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
import { open } from './real.js'
import { elevation } from './stairs.js'
import { bicycle } from './bike.js'
import { fetchBuffer } from './fetchBuffer.js'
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
  await Promise.all([
    ...npcUrls.map((url, i) => parseModel(url, i, onChunk)),
    parseModel(heroUrls[0], 6, onChunk),
  ])
}

export function hasHero(index) {
  return Boolean(library[6 + index])
}

export function ensureHero(index) {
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
  function ride(crank, steer) {
    const base = worldRot(root),
      axis = X.clone().applyQuaternion(base)
    const lean = (o, amount) => {
      const q = worldRot(o.parent)
      o.quaternion.premultiply(
        q.clone().invert().multiply(rot().setFromAxisAngle(axis, amount)).multiply(q),
      )
    }
    const seat = root.worldToLocal(point(bones.Hips))
    model.position.set(-seat.x, 0.99 - seat.y, -0.145 - seat.z)
    lean(bones.Spine02, 0.46)
    lean(bones.Spine01, 0.115)
    lean(bones.neck, -0.4)
    const local = (...p) => root.localToWorld(vec(...p))
    for (const d of [-1, 1]) {
      const side = d > 0 ? 'Left' : 'Right',
        b = (suffix) => bones[side + suffix]
      const foot = b('Foot'),
        initial = worldRot(foot)
      const pedal = local(
        0.122 * d,
        0.46 + d * 0.153 * Math.cos(crank),
        -0.06 + d * 0.153 * Math.sin(crank),
      )
      solve(b('UpLeg'), b('Leg'), foot, pedal, vec(d * 0.11, 0, 1).applyQuaternion(base))
      foot.quaternion.copy(worldRot(foot.parent).invert().multiply(initial))
      const wrist = local(0.244 * d, 1.091, 0.394 - d * 0.244 * Math.sin(steer))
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
  function animate(dt, t, speed, cycle = false, crank = 0, steer = 0, rain = false, idx = index) {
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
      actions[target]?.reset().play()
      motion = target
    }
    if (actions[target]) {
      mixer.update(dt * T.MathUtils.clamp(speed / (target === 'run' ? 4.4 : 1.62), 0.6, 1.5))
      model.position.y = -0.017
    } else {
      reset()
      if (cycle) ride(crank, steer)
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
  return { root, animate, study, seatedMotion, plantFeet }
}
// Virtual students move over continuous routes. Only nearby skeletons are evaluated.
export function campusLife(scene) {
  const routes = []
  function route(p, density, offset = 0, sprint = false) {
    let len = 0
    const seg = []
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        dx = p[i][0] - x,
        dz = p[i][1] - z,
        l = Math.hypot(dx, dz)
      if (l < 0.005) continue
      seg.push({ x, z, dx: dx / l, dz: dz / l, start: len, end: len + l })
      len += l
    }
    if (len < 10) return
    const count = Math.ceil(len / density)
    for (let i = 0; i < count; i++) {
      const k = routes.length
      routes.push({
        seg,
        len,
        start: len * ((i + 0.22 + ((k * 7) % 10) * 0.056) / count + (k % 2)),
        v: sprint ? 3.45 : 1.12 + 0.08 * (k % 6),
        offset: offset || (k % 2 ? 1 : -1) * 0.56,
        idx: sprint
          ? [4, 2, 1, 2, 4, 0][k % 6]
          : [0, 1, 2, 1, 0, 2, 1, 5, 2, 0, 1, 2, 0, 1, 4, 0, 2, 1, 0, 1][k % 20],
        look: (k * 7 + Math.floor(k / 9) * 2) % 9,
        sprint,
      })
    }
  }
  for (const [, type, p, area] of geo.roads)
    if (!area && (type === 'residential' || type === 'footway') && p[0][1] !== -292.06)
      route(p, type === 'residential' ? 45 : 56, type === 'residential' ? 2.83 : 0)
  route(
    [
      [231, -292.1],
      [335, -293.3],
    ],
    14,
  )
  route(
    [
      [245, -291.6],
      [303, -292.45],
    ],
    23,
    0.31,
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
      [387, 239],
      [432, 264],
      [475, 281],
    ],
    13,
  )
  route(
    [
      [386, 238],
      [428, 261],
    ],
    14,
  )
  for (const d of [-1, 1])
    route([gateway(12 * d, 49), gateway(11 * d, 11), gateway(11 * d, -33), gateway(13 * d, -83)], 27, 0.68)
  route(
    [
      [227, -371.2],
      [247, -371.2],
      [247, -315],
    ],
    25,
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
  route(track, 55, 0, true)
  const cycles = [
    [230, -292, 335, -293.4],
    [313, -11, 290, -110],
    [-162, 1.17, 310, -0.95],
    [306, 3.1, -147, 5.32],
    [122, -210, 121, -8],
    [-390, 5.8, -190, 5.3],
    [39, 299, 76, 184],
    [...gateway(-10.5, 53), ...gateway(-10.5, -75)],
  ].map(([x, z, u, v], i) => ({
    x,
    z,
    dx: u - x,
    dz: v - z,
    l: Math.hypot(u - x, v - z),
    person: null,
    bike: null,
    i,
  }))
  const pool = Array.from({ length: 54 }, () => [])
  const crowd = group(scene)
  let t = 0
  return (dt, pos, day, hidden, eye, rain) => {
    t += dt
    crowd.visible = !hidden
    if (hidden) return
    // Keep passing riders and walkers from covering the third-person camera.
    const ex = eye.x - pos.x,
      ez = eye.z - pos.z,
      range = ex * ex + ez * ez
    const obscures = (x, z, width) => {
      if (range < 0.25 || eye.y > 4.6) return false
      const t = T.MathUtils.clamp(((x - pos.x) * ex + (z - pos.z) * ez) / range, 0, 1)
      return t > 0.02 && Math.hypot(x - pos.x - t * ex, z - pos.z - t * ez) < width
    }
    for (const c of cycles) {
      const speed = 3.86 + 0.21 * (c.i % 3)
      const q = ((t * speed) / c.l + (c.i === 0 ? 1.53 : 0.39)) % 2,
        f = Math.min(q, 2 - q)
      const x = c.x + c.dx * f,
        z = c.z + c.dz * f
      const visible =
        day > 0.17 &&
        !obscures(x, z, 1.02) &&
        Math.hypot(pos.x - x, pos.z - z) < 56 &&
        Math.hypot(pos.x - x, pos.z - z) > 1.15 &&
        open(x, z)
      if (!c.person && !visible) continue
      if (!c.person) {
        c.person = actor(crowd, c.i % 3, false, (c.i + 3) % 9)
        c.bike = bicycle(crowd, 0x3d7b82)
      }
      c.person.root.visible = c.bike.root.visible = visible
      if (!visible) continue
      approachEntrance(x, z)
      c.person.root.position.set(x, Math.max(elevation(x, z), walkway(x, z)), z)
      c.person.root.rotation.y = Math.atan2(c.dx, c.dz) + (q > 1 ? pi : 0)
      c.bike.root.position.copy(c.person.root.position)
      c.bike.root.rotation.copy(c.person.root.rotation)
      c.person.animate(dt, t, 0, true, t * speed, 0)
      c.bike.animate(dt * speed, t * speed, 0, 0)
    }
    const near = []
    for (const [i, r] of routes.entries()) {
      if (i % 8 > 1 + day * 6) continue
      const a = (r.start + t * r.v) % (2 * r.len),
        s = r.sprint ? a % r.len : Math.min(a, 2 * r.len - a)
      const h = r.seg.find((o) => s <= o.end) || r.seg.at(-1)
      const sign = a > r.len && !r.sprint ? -1 : 1
      let x = h.x + h.dx * (s - h.start) - h.dz * r.offset,
        z = h.z + h.dz * (s - h.start) + h.dx * r.offset
      const u = pos.x - x,
        v = pos.z - z
      if (u * u + v * v > 80 ** 2) continue
      approachEntrance(x, z)
      const along = sign * (u * h.dx + v * h.dz),
        across = v * h.dx - u * h.dz
      const clearance = rain ? 1.58 : 1.13
      // Move aside before the player's path crosses ours. Stay on the same
      // side until clear and reject the sidestep at walls or the water's edge.
      if (!r.sprint && along > -1.8 && along < 3.55 && Math.abs(across) < clearance) {
        const weight =
          (1 - T.MathUtils.smoothstep(along, 0.32, 3.55)) * T.MathUtils.smoothstep(along, -1.8, -0.4)
        const side = (r.side ??= across > 0 ? -1 : 1)
        const d = side * weight * Math.max(0, clearance - Math.abs(across))
        const xx = x - d * h.dz,
          zz = z + d * h.dx
        if (open(xx, zz)) {
          x = xx
          z = zz
        }
      } else r.side = null
      const dist = (pos.x - x) ** 2 + (pos.z - z) ** 2
      if (dist < 0.48 || obscures(x, z, rain ? 0.89 : 0.65) || !open(x, z)) continue
      const angle = Math.atan2(h.dx * sign, h.dz * sign)
      near.push({ x, z, dist, r, angle, i })
    }
    const used = pool.map(() => 0)
    for (const { x, z, r, angle, i } of near.sort((a, b) => a.dist - b.dist).slice(0, 16)) {
      const j = r.idx * 9 + r.look,
        k = used[j]++
      const person = (pool[j][k] ??= actor(crowd, r.idx, false, r.look))
      const o = person.root
      o.visible = true
      o.position.set(x, Math.max(walkway(x, z), elevation(x, z)), z)
      o.rotation.y = angle
      o.scale.setScalar(0.963 + 0.016 * (i % 6))
      person.animate(dt, t + i, r.v, false, 0, 0, rain && !r.sprint, i)
    }
    pool.forEach((p, i) => {
      for (let k = used[i]; k < p.length; k++) p[k].root.visible = false
    })
  }
}
