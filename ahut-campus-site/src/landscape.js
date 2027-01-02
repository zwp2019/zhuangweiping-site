import barkUrl from '../assets/bark.jpg'
import * as T from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import skyUrl from '../assets/kloofendal_38d_partly_cloudy_puresky.hdr'
import grass from '../assets/grass_ground.jpg'
import road from '../assets/asphalt_02.jpg'
import stone from '../assets/concrete_pavement.jpg'
import { pi, mesh, rand, box, group, cyl, rod, paint, batch, blob } from './art.js'
import { fetchBuffer } from './fetchBuffer.js'
import { isMobile } from './device.js'
const load = (uri) => {
  const map = new T.TextureLoader().load(uri)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
const turf = load(grass),
  asphalt = load(road),
  slabs = load(stone)
export function loadSkyBuffer(onChunk) {
  return fetchBuffer(skyUrl, onChunk)
}
export function daylight(scene, skyBuffer) {
  const env = new HDRLoader().parse(skyBuffer)
  let { data, width, height, type } = env
  if (isMobile && width >= 2048 && height >= 1024 && data?.length === width * height * 4) {
    const nw = width >> 1,
      nh = height >> 1
    const small = new data.constructor(nw * nh * 4)
    for (let y = 0; y < nh; y++) {
      for (let x = 0; x < nw; x++) {
        const si = (y * 2 * width + x * 2) * 4
        const di = (y * nw + x) * 4
        small[di] = data[si]
        small[di + 1] = data[si + 1]
        small[di + 2] = data[si + 2]
        small[di + 3] = data[si + 3]
      }
    }
    data = small
    width = nw
    height = nh
  }
  const sky = new T.DataTexture(data, width, height, T.RGBAFormat, type)
  Object.assign(sky, {
    mapping: T.EquirectangularReflectionMapping,
    colorSpace: T.LinearSRGBColorSpace,
    magFilter: T.LinearFilter,
    minFilter: T.LinearFilter,
    flipY: true,
    needsUpdate: true,
  })
  scene.background = scene.environment = sky
  scene.backgroundIntensity = 0.68
  scene.environmentIntensity = 0.58
  scene.backgroundRotation.y = scene.environmentRotation.y = -1.1
}
export function terrain(tex, shade) {
  const mat = new T.MeshLambertMaterial({ map: tex })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      turf: { value: turf },
      shadeMap: { value: shade },
      asphalt: { value: asphalt },
      slabs: { value: slabs },
    })
    shader.fragmentShader =
      'uniform sampler2D turf,asphalt,slabs,shadeMap;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
 vec2 p=vMapUv*vec2(1664.,1152.);
 vec3 tag=texture2D(map,vMapUv).rgb;
 vec3 lawn=texture2D(turf,p/6.5).rgb*vec3(.67,.93,.52);
 lawn*=.57+texture2D(turf,p/48.).g*3.2;
 vec3 paving=texture2D(slabs,p/3.7).rgb*vec3(1.12,1.25,1.38);
 vec3 tar=texture2D(asphalt,p/6.8).rgb*.84+texture2D(asphalt,p.yx/11.).rgb*.52;
 tar*=.86+texture2D(asphalt,p/34.).r*1.8;
 // The entrance apron is lighter and smoother than the surrounding asphalt.
 vec2 gateDelta=p-vec2(1200.,150.);
 vec2 apron=abs(vec2(dot(gateDelta,vec2(.91062,-.41323)),dot(gateDelta,vec2(.41323,.91062))));
 float apronWeight=(1.-smoothstep(20.,23.,apron.x))*(1.-smoothstep(49.,61.,apron.y));
 tar=mix(tar,vec3(.192,.177,.158)+tar*.24,apronWeight);
 float grassMask=smoothstep(.11,.16,tag.g-tag.r)*smoothstep(.11,.16,tag.g-tag.b);
 float walk=smoothstep(.59,.77,tag.r)*smoothstep(.42,.77,tag.g)*(1.-grassMask);
 float street=1.-smoothstep(.02,.074,abs(tag.r-tag.g)+abs(tag.g-tag.b));
 vec3 color=mix(tag*(.34+texture2D(slabs,p/4.).r),lawn,grassMask);
 color=mix(color,tar,street);
 color=mix(color,paving,walk);
 diffuseColor.rgb*=color*texture2D(shadeMap,vMapUv).r;
 `,
      )
  }
  return mat
}
// The forked skeleton and a mixture of broad and upright crowns break up repeated street trees.
const canopy = paint(768, 768, (c) => {
  function branch(x, y, l, a, depth) {
    const X = x + l * Math.cos(a),
      Y = y + l * Math.sin(a)
    c.strokeStyle = '#504a34'
    c.lineWidth = depth * 1.04 + 0.6
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    c.stroke()
    if (depth > 0) {
      for (let d = -1; d <= 1; d++)
        branch(X, Y, l * (0.55 + rand() * 0.24), a + d * 0.68 + (rand() - 0.5) * 0.52, depth - 1)
      return
    }
    const light = 60 + rand() * 67 + (375 - Y) * 0.083
    for (let i = 0; i < 17; i++) {
      const t = rand() * pi * 2,
        r = Math.sqrt(rand()) * 55,
        h = light + rand() * 29
      c.save()
      c.translate(X + r * Math.cos(t), Y + r * Math.sin(t))
      c.rotate(t + rand() - 0.5)
      c.scale(0.58 + rand() * 0.92, 0.4 + rand() * 0.83)
      for (let j of [-1, 1]) {
        const b = h * (j === 1 ? 0.83 : 1.08)
        c.fillStyle = 'rgb(' + b * 0.77 + ',' + b + ',' + b * 0.52 + ')'
        c.beginPath()
        c.moveTo(-11, 0)
        c.quadraticCurveTo(-1, 11 * j, 15, 0)
        c.closePath()
        c.fill()
      }
      c.restore()
    }
  }
  for (let j = 0; j < 10; j++) branch(384, 384, 92 + rand() * 39, (j * 2 * pi) / 10, 3)
})
const leafMat = new T.MeshLambertMaterial({ map: canopy, alphaTest: 0.42, side: T.DoubleSide })
const wind = { value: 0 }
export function breeze(time) {
  wind.value = time
}
leafMat.onBeforeCompile = (shader) => {
  shader.uniforms.wind = wind
  shader.vertexShader =
    'uniform float wind;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 vec3 st=instanceMatrix[3].xyz;
 transformed.x+=sin(wind*1.8+st.x*.79+st.z*.22)*.014*(.6+position.y);
 transformed.z+=.017*cos(wind*1.35+st.y*.8+st.x*.36+position.x*4.);`,
    )
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
 normal=normalize(.34*normal+mat3(viewMatrix)*vec3(0.,.64,0.));`,
    )
    .replace(
      '#include <opaque_fragment>',
      `outgoingLight+=diffuseColor.rgb*.093;
 #include <opaque_fragment>`,
    )
}
const leafPlane = new T.PlaneGeometry(1, 1)
const bark = load(barkUrl)
const wood = new T.MeshLambertMaterial({ map: bark, color: 0x918b82 })
wood.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    `#include <map_fragment>
 float lime=smoothstep(.34,.356,vMapUv.y+diffuseColor.g*.14+.008*sin(vMapUv.x*43.));
 diffuseColor.rgb=mix((vec3(.26,.255,.22)+diffuseColor.rgb*1.82)*(.38+.62*smoothstep(.0,.17,vMapUv.y)),diffuseColor.rgb,lime);`,
  )
}
const trunkGeo = new T.CylinderGeometry(0.094, 0.22, 3.1, 10, 5)
for (let j = 0; j < trunkGeo.attributes.position.count; j++) {
  const a = trunkGeo.attributes.position,
    y = a.getY(j)
  a.setX(j, a.getX(j) * (y < -1.48 ? 1.15 : 1) + 0.085 * Math.sin(y * 1.45))
  a.setZ(j, a.getZ(j) * (y < -1.48 ? 1.15 : 1) + 0.03 * Math.cos(y * 2.2))
}
trunkGeo.computeVertexNormals()
export function grove(scene) {
  const tiles = new Map()
  const tile = (x, z) => {
    const key = Math.floor(x / 75) + '_' + Math.floor(z / 75)
    if (!tiles.has(key)) tiles.set(key, { p: group(scene), leaves: [], stems: [] })
    return tiles.get(key)
  }
  const trunks = [],
    hedges = []
  const tmp = new T.Object3D()
  // Use a separate stream for small detail, so adding leaves never moves campus objects.
  let localSeed = 985
  const noise = () => (localSeed = (localSeed * 48271) % 2147483647) / 2147483647
  function place(list, x, y, z, a, b, c, w, h, d, color) {
    tmp.position.set(x, y, z)
    tmp.rotation.set(a, b, c)
    tmp.scale.set(w, h, d)
    tmp.updateMatrix()
    list.push([tmp.matrix.clone(), color])
  }
  function tree(x, z, r = 1) {
    trunks.push([x, z, r])
    const { p, leaves, stems } = tile(x, z)
    const o = group(p, x, 0, z)
    o.scale.setScalar(r)
    const rot = rand() * 2 * pi
    const shape = noise(),
      wide = shape < 0.36,
      lean = noise() - 0.5
    const breadth = wide ? 1.32 : shape > 0.8 ? 0.88 : 1.08
    const depth = wide ? 0.79 : 1
    const drift = wide ? 0.92 : 0.61
    for (let k = 0; k < 4; k++) {
      const a = k * 1.57 + rot
      const l = 0.182 + noise() * 0.115
      rod(o, 0x867c6b, [-0.066, 0.23, 0.007], [l * Math.cos(a), 0.013, l * Math.sin(a)], 0.066, 5)
    }
    place(stems, x, 1.51 * r, z, 0, rot, 0, r, r, r)
    const tall = rand() < 0.24,
      spread = tall ? 0.71 : 1.03 + rand() * 0.21
    const color = new T.Color().setHSL(0.2 + rand() * 0.075, 0.12 + rand() * 0.19, 0.53 + rand() * 0.26)
    for (let i = 0; i < 14; i++) {
      const a = rot + i * 2.4,
        d = (i > 8 ? 0.18 + rand() * 1.08 : 1.26 + rand() * 0.97) * spread
      const q = Math.cos(a) * d * breadth + lean * i * 0.13,
        w = Math.sin(a) * d * breadth,
        h = 3.96 + i * (tall ? 0.39 : 0.25) * depth + rand() * 0.91 + (noise() - 0.5) * drift
      const start = [0.03, 1.87 + i * 0.117, 0.01],
        bend = [q * (0.19 + rand() * 0.46), h * 0.57 + 0.61, w * (0.24 + rand() * 0.36)]
      if (i < 9) {
        rod(o, 0x584b3d, start, bend, 0.063 + rand() * 0.046, 5)
        rod(o, 0x5a4f42, bend, [q, h, w], 0.047, 5)
        rod(o, 0x4e453c, bend, [q * 0.63 - w * 0.4, h + 0.31, w * 0.79 + q * 0.34], 0.032, 4)
      }
      if (i < 9) {
        // Tapered side shoots keep the outline porous at eye height.
        const tx = q * 1.23 - 0.16 * w,
          tz = w * 1.29 + q * 0.17,
          ty = h - 0.36 + noise() * 0.6
        rod(o, 0x564537, [q, h, w], [tx, ty, tz], 0.023, 4)
        for (let b = 0; b < 2; b++) {
          place(
            leaves,
            x + tx * r,
            (ty + 0.23 * b) * r,
            z + tz * r,
            0.37 + noise(),
            a + b * 1.37,
            noise() * pi,
            r * (1.45 + noise()),
            r * (1.12 + noise()),
            1,
            color.clone().multiplyScalar(0.94 + 0.6 * noise()),
          )
        }
      }
      for (let j = 0; j < 3; j++) {
        const size = r * (2.64 + rand() * 1.38) * (0.86 + noise() * 0.23)
        const plume = j === 1 && i < 9
        place(
          leaves,
          x + (q * (plume ? 1.24 : 1) + rand() * 0.59 - 0.3) * r,
          (h + rand() * 0.64) * r,
          z + (w * (plume ? 1.24 : 1) + rand() * 0.62 - 0.31) * r,
          j === 2 ? 1.21 + rand() * 0.54 : rand() * 0.84 - 0.32,
          a + j * 1.45,
          rand() * pi,
          size * spread * (wide ? 1.07 : 1),
          size * (plume ? 0.71 : depth),
          1,
          color.clone().multiplyScalar(0.68 + i * 0.095 + rand() * 0.49 + (plume ? 0.13 : 0)),
        )
      }
    }
  }
  function hedge(x, z, len, angle, h = 0.68) {
    const { p, leaves } = tile(x, z)
    hedges.push([x, z, len, angle])
    const maroon = rand() < 0.13
    const o = group(p, x, 0, z)
    o.rotation.y = angle
    box(o, 0x948d7e, 0, 0.089, 0, len, 0.18, 0.92)
    box(o, maroon ? 0x533631 : 0x3e532d, 0, h * 0.58, 0, len - 0.09, h * 0.82, 0.75)
    for (let i = 0.12; i < len; i += 0.29) {
      const dx = (i - len / 2) * Math.cos(angle),
        dz = -(i - len / 2) * Math.sin(angle)
      for (let k = 0; k < 3; k++) {
        const r = k === 0 ? 0 : k === 1 ? -0.388 : 0.388
        const color = new T.Color(maroon ? 0xdf644c : rand() < 0.24 ? 0xb3c658 : 0x8ea86e).multiplyScalar(
          0.78 + rand() * 0.79,
        )
        place(
          leaves,
          x + dx + r * Math.sin(angle),
          k ? h * 0.65 : h + 0.02,
          z + dz + r * Math.cos(angle),
          k ? rand() * 0.19 : pi * 0.5,
          angle,
          rand() * 0.42,
          1.25,
          k ? h * 1.36 : 1.24,
          1,
          color,
        )
      }
    }
  }
  const lamps = []
  function lamp(x, z) {
    lamps.push([x, z])
    const o = tile(x, z).p
    cyl(o, 0x596064, x, 3.65, z, 0.092, 7.3, 0.05, 10)
    rod(o, 0x596064, [x, 7.25, z], [x + 0.91, 7.61, z], 0.047)
    box(o, 0x363c3b, x + 1.11, 7.6, z, 0.84, 0.11, 0.34)
    box(o, 0xc3c8c0, x + 1.11, 7.54, z, 0.61, 0.05, 0.29)
  }
  function finish() {
    const lod = []
    for (const { p, leaves, stems } of tiles.values()) {
      batch(p)
      for (const m of p.children) if (m.isInstancedMesh) m.userData.streetDetail = true
      if (stems.length) {
        const stemsMesh = new T.InstancedMesh(trunkGeo, wood, stems.length)
        stems.forEach(([m], i) => stemsMesh.setMatrixAt(i, m))
        stemsMesh.castShadow = stemsMesh.receiveShadow = true
        p.add(stemsMesh)
      }
      if (!leaves.length) continue
      const m = new T.InstancedMesh(leafPlane, leafMat, leaves.length)
      // Interleave all crowns in a single instance buffer. Distant tiles draw
      // a shorter prefix of the same buffer, with no per-frame reallocations.
      const stride = 7
      const order = []
      for (let j = 0; j < stride; j++) for (let i = j; i < leaves.length; i += stride) order.push(i)
      order.forEach((n, i) => {
        const [matrix, c] = leaves[n]
        m.setMatrixAt(i, matrix)
        m.setColorAt(i, c)
      })
      m.receiveShadow = m.castShadow = true
      m.computeBoundingSphere()
      lod.push([m, leaves.length])
      p.add(m)
    }
    return (pos, fly) => {
      for (const [m, n] of lod) {
        const d = m.boundingSphere.distanceToPoint(pos)
        m.count = Math.ceil(n * (d < (fly ? 120 : 86) ? 1 : d < 185 ? 0.66 : d < 302 ? 0.42 : 0.26))
      }
    }
  }
  return { tree, hedge, lamp, finish, lamps, trunks, hedges }
}

// A repeating patch of anchored tufts around the camera. The ground atlas keeps
// blades off paths and the water. No per-frame creation of grass meshes.
export function meadow(scene, ground, shade) {
  const shape = new T.InstancedBufferGeometry()
  const points = [],
    normals = []
  let seed = 118548
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (let k = 0; k < 6; k++) {
    const a = k * 2.4,
      x = Math.sin(a),
      z = Math.cos(a),
      s = rnd() * 0.041
    const r = 0.018 + rnd() * 0.01,
      h = 0.045 + rnd() * 0.096,
      tip = 0.04 + rnd() * 0.052
    points.push(x * s - z * r, 0, z * s + x * r, x * s + z * r, 0, z * s - x * r, x * tip, h, z * tip)
    for (let j = 0; j < 3; j++) normals.push(x * 0.46, 0.88, z * 0.46)
  }
  shape.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  shape.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  const count = isMobile ? 5500 : 14500
  const offsets = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) offsets.set([rnd() * 26, rnd() * 26, rnd()], 3 * i)
  shape.setAttribute('offset', new T.InstancedBufferAttribute(offsets, 3))
  shape.instanceCount = count
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { wind, ground: { value: ground }, shade: { value: shade } })
    shader.vertexShader =
      `attribute vec3 offset;uniform sampler2D ground,shade;
    uniform float wind;varying vec3 grassColor;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    vec2 delta=mod(offset.xy-cameraPosition.xz+13.,26.)-13.;
    vec2 anchor=cameraPosition.xz+delta;
    vec2 uvGround=vec2(.5+anchor.x/1664.,(640.-anchor.y)/1152.);
    vec3 tag=textureLod(ground,uvGround,0.).rgb;
    float lawn=smoothstep(.06,.21,min(tag.g-tag.r,tag.g-tag.b));
    vec2 sports=anchor-vec2(-363.92,124.57);
    if(length(sports)<102.) lawn=0.;
    float shadeAmount=textureLod(shade,uvGround,0.).r;
    float height=lawn*(1.-smoothstep(7.,13.,length(delta)))*(.61+.68*offset.z);
    float gust=sin(wind*2.15+anchor.x*.92+anchor.y*.56)+.55*sin(wind*3.6+anchor.y*2.3);
    vec3 transformed=vec3(anchor.x, -.009,anchor.y)+position*height;
    transformed.x+=position.y*height*gust*.16;
    grassColor=mix(vec3(.031,.050,.008),vec3(.195,.25,.041),position.y*6.8)*(.67+.58*offset.z)*shadeAmount;
  `,
      )
    shader.fragmentShader =
      'varying vec3 grassColor;\n' +
      shader.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=grassColor;').replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
    normal=normal*faceDirection;`,
      )
  }
  const patch = new T.Mesh(shape, mat)
  patch.frustumCulled = false
  patch.receiveShadow = true
  patch.layers.set(1)
  scene.add(patch)
  return (high) => {
    patch.visible = !high
  }
}
