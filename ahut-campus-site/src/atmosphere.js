import { hallLights, underCanopy } from './lectureHall.js'
import { masts } from './sportsPark.js'
import { storeLights } from './retail.js'
import { librarySurface } from './library.js'
import { precipitation } from './weather.js'
import { deckHeight } from './lakeside.js'
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import concrete from '../assets/concrete_pavement.jpg'
import { paint, pi, group, box, batch, ball } from './art.js'
import { isMobile } from './device.js'
import { litWindows } from './buildings.js'
const smooth = T.MathUtils.smoothstep
const color = (n) => new T.Color(n)
export function atmosphere(scene, lights, lamps, lakes, ground) {
  const rainFX = precipitation(scene, ground, lakes)
  const env = scene.environment
  scene.background = null
  const uniforms = {
    overcast: { value: 0 },
    env: { value: env },
    direction: { value: new T.Vector3() },
    day: { value: 1 },
    dusk: { value: 0 },
    time: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(500, 40, 22),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: `uniform sampler2D env;uniform float day,dusk,time,overcast;uniform vec3 direction;varying vec3 ray;
 void main(){
 vec3 d=normalize(ray);
 vec2 uv=vec2(fract(.323+atan(d.z,d.x)*.159155+time*.00024),asin(clamp(d.y,.015,1.))*.31831+.5);
 vec3 clouds=min(vec3(3.),texture2D(env,uv).rgb);
 float sun=max(0.,dot(d,direction)),moon=max(0.,dot(d,-direction));
 float rim=pow(1.-max(.0,d.y),4.);
 vec2 grid=floor(uv*vec2(1900.,950.));
 float star=step(.9985,fract(sin(dot(grid,vec2(17.13,71.73)))*39181.12))*smoothstep(.04,.38,d.y);
 vec3 night=vec3(.003,.007,.029)+rim*vec3(.037,.056,.095)+clouds*.012+star*.51+pow(moon,99.)*vec3(.11,.17,.29)+smoothstep(.99976,.99981,moon)*1.6;
 vec3 sky=mix(night,clouds*.81+vec3(.035,.073,.122)*(.6+rim),day);
 sky+=dusk*(vec3(.87,.245,.062)*rim+vec3(.68,.18,.095)*clouds*.53);
 sky+=vec3(1.,.72,.4)*(smoothstep(.99972,.9998,sun)*7.+pow(sun,110.)*.71+pow(sun,11.)*.32)*min(1.,day+dusk);
 float haze=dot(clouds,vec3(.21,.72,.07));
 vec3 front=mix(vec3(.019,.03,.052),vec3(.41,.48,.55),day)*(.72+.17*haze+.42*rim);
 gl_FragColor=vec4(mix(sky,front,overcast),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)
  const { sun, ambient } = lights
  const glow = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fffbe7')
    g.addColorStop(0.12, '#ffe2a3a8')
    g.addColorStop(0.4, '#ffd5964d')
    g.addColorStop(1, '#fbb46700')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const lampMat = new T.SpriteMaterial({
    map: glow,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
  })
  const poolMat = new T.MeshBasicMaterial({
    map: glow,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const pools = new T.InstancedMesh(new T.PlaneGeometry(16, 16), poolMat, lamps.length + masts.length)
  const points = Array.from({ length: 3 }, () => new T.PointLight(0xffd8a4, 0, 15, 1.65))
  const bulbs = lamps.map(([x, z], i) => {
    const sprite = new T.Sprite(lampMat)
    sprite.position.set(x + 1.11, 7.45, z)
    sprite.scale.setScalar(3.7)
    scene.add(sprite)
    pools.setMatrixAt(i, new T.Matrix4().makeRotationX(-pi / 2).setPosition(x + 1.11, 0.055, z))
    return sprite
  })
  // Aim the broad light pools into the courts. Reuse the street-light budget.
  masts.forEach(([x, z], i) => {
    const d = x < -260 ? 1 : -1
    const beacon = new T.Sprite(lampMat)
    beacon.position.set(x + d * 0.23, 10.13, z)
    beacon.userData.watts = 295
    beacon.userData.flood = true
    beacon.scale.setScalar(5.6)
    bulbs.push(beacon)
    scene.add(beacon)
    pools.setMatrixAt(
      lamps.length + i,
      new T.Matrix4()
        .makeRotationX(-Math.PI / 2)
        .scale(new T.Vector3(4.6, 4.1, 1))
        .setPosition(x + d * 17, 0.062, z),
    )
  })
  // Pool the existing lights between nearby street lamps and recessed entry lights.
  for (const [x, y, z, watts = 16] of [
    ...hallLights,
    [242.3, 3.11, -371.2],
    [247, 3.1, -349],
    [247, 3.1, -315],
    [86.94, 3.67, -178.3],
    ...storeLights,
    [74.43, 7.82, -178.53],
    [50, 4.1, -48.8],
    [337.7, 4.12, 243.2],
    ...Array.from({ length: 6 }, (_, i) => {
      const x = 249.9 + ((i % 3) - 1) * 6.4 + (i > 2 ? 38.7 : 0)
      return [x, 2.86, 224.35 - (x - 249.9) * 0.061]
    }),
    [320.46, 3.73, -45],
    [-35.4, 4, 273.42],
    [110.5, 4.64, 142.91],
    [95.68, 4.64, 138.27],
    [112.27, 2.6, 149.46],
    [91.63, 2.6, 142.94],
  ]) {
    const beacon = new T.Sprite(lampMat)
    beacon.position.set(x, y, z)
    beacon.scale.setScalar(1.29)
    beacon.userData.watts = watts
    bulbs.push(beacon)
    scene.add(beacon)
  }
  scene.add(pools, ...points)
  const dir = uniforms.direction.value
  return function tick(hour, t, pos, flying, skyMode = 'clear') {
    const rain = skyMode === 'rain' ? 1 : 0,
      wetness = skyMode === 'clear' ? 0 : rain ? 1 : 0.88
    const cloud = rain ? 0.97 : wetness ? 0.17 : 0
    uniforms.overcast.value = cloud
    const az = ((hour - 6) * pi) / 12,
      alt = Math.sin(az)
    const day = smooth(alt, -0.17, 0.27),
      dusk = 1 - smooth(Math.abs(alt - 0.04), 0.015, 0.44),
      night = 1 - smooth(alt, -0.12, 0.13)
    dir.set(Math.cos(az), alt, 0.56 * Math.sin(az) + 0.115).normalize()
    uniforms.day.value = day
    uniforms.dusk.value = dusk
    uniforms.time.value = t
    rainFX(t, pos, flying || underCanopy(pos.x, pos.z) || !!librarySurface(pos.x, pos.z), day, rain, wetness)
    lakes.choose(flying ? { y: 100 } : pos, wetness && !flying)
    const x = Math.floor(pos.x * 4) / 4,
      z = Math.floor(pos.z * 4) / 4
    sun.position.set(
      x + dir.x * 99 * (alt < -0.17 ? -1 : 1),
      Math.max(0.13, Math.abs(dir.y)) * 100,
      z + dir.z * 99 * (alt < -0.17 ? -1 : 1),
    )
    sun.target.position.set(x, 0, z)
    sun.color.set(0xffeeda).lerp(color(0xff9750), dusk).lerp(color(0xabbff8), night)
    sun.intensity = 2.72 * smooth(alt, -0.01, 0.35) + 0.35 * (1 - day)
    ambient.color.set(0x90a7dd).lerp(color(0xe3efff), day)
    ambient.groundColor.set(0x807991).lerp(color(0xc4ad96), day)
    ambient.intensity = 0.37 + day * 0.99
    scene.environmentIntensity = 0.105 + 0.54 * day
    scene.fog.color
      .set(0x263454)
      .lerp(color(0xd4dde3), day)
      .lerp(color(0xd49b7e), dusk * 0.66)
    scene.fog.density = flying ? 0.0021 : 0.00365 + night * 0.0014
    sun.intensity *= 1 - 0.87 * cloud
    ambient.intensity += day * 0.26 * cloud
    ambient.groundColor.lerp(color(0x9da6ab), cloud * 0.58)
    scene.environmentIntensity *= 1 - 0.26 * cloud
    scene.fog.color.lerp(color(0x303b51).lerp(color(0x99aab1), day), cloud * 0.79)
    scene.fog.density += cloud * (flying ? 0.0008 : 0.0037)
    litWindows(Math.max(night, 0.17 * rain))
    lampMat.opacity = night
    poolMat.opacity = 0.39 * night
    const near = []
    for (const b of bulbs) {
      const d = b.position.distanceToSquared(pos)
      b.visible = night > 0.01 && d < 210 ** 2
      if (b.visible && d < (b.userData.flood ? 44 : 20) ** 2) near.push(b)
    }
    near.sort((a, b) => a.position.distanceToSquared(pos) - b.position.distanceToSquared(pos))
    points.forEach((p, i) => {
      p.distance = near[i]?.userData.flood ? 48 : 15
      p.color.setHex(near[i]?.userData.flood ? 0xe1eeff : 0xffd8a4)
      p.intensity = near[i] ? night * (near[i].userData.watts ?? 47) : 0
      if (near[i]) p.position.copy(near[i].position)
    })
    lakes.reflection.uniforms.time.value = t
    lakes.reflection.uniforms.day.value = day
    lakes.reflection.uniforms.dusk.value = dusk
    lakes.uniforms.time.value = t
    lakes.uniforms.day.value = day
    lakes.uniforms.dusk.value = dusk
    return { day, night, rain, dusk }
  }
}
// Approximate the library shoreline using the existing paths as control points.
export const lake = [
  [-18, 32],
  [9, 33],
  [15, 74],
  [17, 112],
  [29, 136],
  [39, 160],
  [60, 176],
  [90, 186],
  // The east bank stays west of the continuous path beside Yifu Hall.
  [102, 191],
  [108, 199],
  [111, 213],
  [110, 236],
  [108, 252],
  [105, 282],
  [86, 303],
  [60, 302],
  [25, 289],
  [-6, 257],
  [-25, 216],
  [-27.5, 214],
  [-21.62, 211.3],
  [-23.42, 187.54],
  [-31.3, 182],
  [-30, 145],
  [-19, 109],
  [-12, 69],
]
export const crossings = [
  [
    [-27, 102],
    [34, 106],
  ],
  [
    [76, 181],
    [65, 222],
    [42, 301],
  ],
]
export function waterfront(scene, areas, plants) {
  const water = new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      day: { value: 1 },
      dusk: { value: 0 },
      sky: { value: scene.environment },
    },
    vertexShader: `varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
    fragmentShader: `varying vec3 v;uniform float time,day,dusk;uniform sampler2D sky;
 void main(){
 vec3 eye=normalize(v-cameraPosition);vec2 p=v.xz;
 vec2 ripple=vec2(sin(p.x*4.+p.y*11.+time)+sin(p.y*24.-time*2.),cos(p.y*6.-time+p.x*2.)+sin(p.x*17.+time*2.));
 vec3 r=reflect(eye,normalize(vec3(ripple.x*.018,1.,ripple.y*.02)));
 vec2 uv=vec2(fract(.323+atan(r.z,r.x)*.15915),.5+asin(clamp(r.y,.015,1.))*.31831);
 vec3 skyLight=texture2D(sky,uv).rgb*(.03+.55*day)+dusk*vec3(.62,.22,.07);
 gl_FragColor=vec4(mix(vec3(.024,.112,.103)*(.12+day),skyLight,.12+.54*pow(1.-abs(eye.y),3.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  })
  const walls = group(scene)
  const paving = new T.TextureLoader().load(concrete)
  paving.colorSpace = T.SRGBColorSpace
  paving.wrapS = paving.wrapT = T.RepeatWrapping
  paving.anisotropy = 4
  for (const [, type, p] of areas)
    if (type === 'water') {
      const shape = new T.Shape(p.map(([x, z]) => new T.Vector2(x, -z)))
      const geometry = new T.ShapeGeometry(shape)
      const pond = new T.Mesh(geometry, water)
      if (p === lake) {
        const mirror = new Reflector(geometry, {
          textureWidth: isMobile ? 320 : 640,
          textureHeight: isMobile ? 180 : 360,
          multisample: 0,
          clipBias: 0.001,
        })
        mirror.rotation.x = -pi / 2
        mirror.position.y = 0.066
        scene.add(mirror)
        const mat = mirror.material
        water.reflection = mat
        Object.assign(mat.uniforms, { time: { value: 0 }, day: { value: 0 }, dusk: { value: 0 } })
        mat.vertexShader = `uniform mat4 textureMatrix;varying vec4 ref;varying vec3 world;void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 ref=textureMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
        mat.fragmentShader = `uniform sampler2D tDiffuse;uniform float time,day,dusk;
 varying vec4 ref;varying vec3 world;
 void main(){
 vec2 p=world.xz;
 vec2 ripple=vec2(sin(p.x*4.+p.y*11.+time)+sin(p.y*24.-time*2.),cos(p.y*6.-time+p.x*2.)+sin(p.x*17.+time*2.));
 vec2 uv=ref.xy/ref.w+.0037*ripple;
 vec3 reflected=texture2D(tDiffuse,uv).rgb;
 float rim=pow(1.-abs(normalize(cameraPosition-world).y),3.);
 vec3 base=vec3(.015,.079,.066)*(.12+day)+dusk*vec3(.045,.024,.01);
 gl_FragColor=vec4(mix(base,reflected,.21+.49*rim),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
        mirror.renderOrder = -8
        water.choose = (p, wet) => {
          const on = p.z > 14 && p.z < 360 && p.x > -110 && p.x < 228 && p.y < 20
          mirror.frustumCulled = !wet
          mirror.visible = on || !!wet
          pond.visible = !mirror.visible
        }
      }
      pond.position.y = 0.065
      pond.rotation.x = -pi / 2
      scene.add(pond)
      p.forEach(([x, z], i) => {
        const [a, b] = p[(i + 1) % p.length]
        const l = Math.hypot(a - x, b - z)
        if (l < 0.1) return
        box(walls, 0x887e70, (x + a) / 2, 0.1, (z + b) / 2, l + 0.08, 0.23, 0.44).rotation.y = -Math.atan2(
          b - z,
          a - x,
        )
      })
    }
  for (const [i, bridge] of crossings.entries())
    for (let j = 1; j < bridge.length; j++) {
      const [x, z] = bridge[j - 1],
        [a, b] = bridge[j],
        l = Math.hypot(a - x, b - z)
      const o = group(walls, (a + x) / 2, 0, (b + z) / 2)
      o.rotation.y = -Math.atan2(b - z, a - x)
      const width = i ? 14 : 4
      const deck = paving.clone()
      deck.repeat.set(l / 5, width * 0.4)
      box(
        o,
        new T.MeshLambertMaterial({ color: 0xc9c4b9, map: deck }),
        0,
        0.068,
        0,
        l + (i ? 1.2 : 0.24),
        0.11,
        width * 2,
      )
      for (const d of [-1, 1]) {
        for (let j = 0; j <= l; j += 2.2) box(o, 0x736f65, j - l / 2, 0.55, d * width, 0.17, 1.04, 0.17)
        for (let h of [0.33, 0.66, 1.04]) box(o, 0xb9b3a5, 0, h, d * width, l, 0.089, 0.082)
      }
    }
  for (const [x, z] of [
    [6, 198],
    [96, 219],
  ]) {
    for (let i = 0; i < 6; i++) plants.tree(x + Math.cos(i) * 3, z + Math.sin(i) * 3, 1.22)
    const mound = new T.Mesh(new T.SphereGeometry(1, 24, 12), new T.MeshLambertMaterial({ color: 0x526637 }))
    mound.position.set(x, -0.12, z)
    mound.scale.set(8, 0.87, 6)
    // Small uneven banks between the root zone and the reflected water.
    for (let j = 0; j < 64; j++) {
      const a = j * 2.4,
        r = 0.83 + 0.09 * Math.sin(j * 4.13)
      const u = x + 8 * r * Math.cos(a),
        v = z + 6 * r * Math.sin(a)
      ball(walls, j % 3 === 0 ? 0x777467 : 0x5f7143, u, 0.19, v, 0.66, 0.21 + 0.16 * Math.cos(j), 0.61, true)
      if (j % 2)
        ball(
          walls,
          j % 3 === 1 ? 0x49612c : 0x71813a,
          x + (u - x) * 0.87,
          0.42,
          z + (v - z) * 0.87,
          0.96,
          0.56 + 0.17 * Math.sin(j),
          0.74,
          true,
        )
    }
    scene.add(mound)
    mound.receiveShadow = true
  }
  batch(walls)
  return water
}

export function walkway(x, z) {
  for (const [i, p] of crossings.entries())
    for (let k = 1; k < p.length; k++) {
      const [a, b] = p[k - 1],
        u = p[k][0] - a,
        v = p[k][1] - b
      const f = ((x - a) * u + (z - b) * v) / (u * u + v * v)
      if (f >= 0 && f <= 1 && Math.hypot(x - a - u * f, z - b - v * f) < (i ? 14 : 4)) return 0.125
    }
  return deckHeight(x, z)
}
