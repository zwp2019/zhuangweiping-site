<template>
  <div
    class="studio-canvas-wrap"
    :class="[theme, { 'is-interactive': clearScreen }]"
    aria-hidden="true"
  >
    <canvas v-if="!webglFallback" ref="canvasRef" class="studio-canvas"></canvas>
    <div v-else class="studio-fallback"></div>
    <div class="studio-vignette"></div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'

const props = defineProps({
  theme: {
    type: String,
    default: 'dark'
  },
  materialMode: {
    type: String,
    default: 'prism' // 'prism' | 'aurora' | 'chrome'
  },
  clearScreen: {
    type: Boolean,
    default: false
  }
})

const canvasRef = ref(null)
const webglFallback = ref(false)

let renderer = null
let scene = null
let camera = null
let rafId = null
let disposables = []

let silkUniforms = null
let knotMesh = null
let knotUniforms = null
let ringA = null
let ringB = null
let ringAMat = null
let ringBMat = null
let motesUniforms = null
let motesPoints = null

let themeMix = props.theme === 'light' ? 1.0 : 0.0
let targetThemeMix = themeMix
let modeMix = { aurora: 0.0, chrome: 0.0 }
let scrollY = 0
let pulseEnergy = 0.0
let pulseTimer = 0.0
const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
let isDragging = false
let lastDrag = { x: 0, y: 0 }
let dragRotX = 0
let dragRotY = 0
let dragVelX = 0
let dragVelY = 0
let reducedMotion = false

// Layer 1: Flowing GLSL Aurora Silk Backdrop
const silkVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

const silkFrag = /* glsl */ `
  uniform float uTime;
  uniform float uThemeMix;
  uniform float uAuroraMix;
  uniform float uChromeMix;
  uniform vec2 uMouse;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * 2.0;
    p.x += uMouse.x * 0.08;
    p.y -= uMouse.y * 0.05;

    float n1 = noise(p * 1.45 + vec2(uTime * 0.08, -uTime * 0.06));
    float n2 = noise(p * 2.35 - vec2(uTime * 0.11, uTime * 0.07) + n1 * 1.2);
    float ribbon = smoothstep(0.22, 0.88, sin(p.y * 2.1 + p.x * 0.85 + n2 * 3.1 + uTime * 0.14) * 0.5 + 0.5);
    float glow = exp(-length(p - vec2(0.0, 0.22)) * 1.25);

    // Dark theme palettes
    vec3 darkBg = vec3(0.008, 0.012, 0.031);
    vec3 darkPrism = mix(vec3(0.04, 0.22, 0.45), vec3(0.28, 0.12, 0.48), n2);
    vec3 darkAurora = mix(vec3(0.03, 0.34, 0.34), vec3(0.22, 0.14, 0.46), ribbon);
    vec3 darkChrome = mix(vec3(0.08, 0.12, 0.2), vec3(0.18, 0.24, 0.34), n1);
    vec3 darkAccent = mix(darkPrism, darkAurora, uAuroraMix);
    darkAccent = mix(darkAccent, darkChrome, uChromeMix);
    vec3 darkCol = darkBg + darkAccent * (ribbon * 0.42 + glow * 0.48);

    // Light porcelain palettes
    vec3 lightBg = vec3(0.945, 0.961, 0.984);
    vec3 lightPrism = mix(vec3(0.68, 0.86, 0.99), vec3(0.84, 0.78, 0.99), n2);
    vec3 lightAurora = mix(vec3(0.66, 0.93, 0.89), vec3(0.79, 0.81, 0.99), ribbon);
    vec3 lightChrome = mix(vec3(0.82, 0.86, 0.92), vec3(0.91, 0.93, 0.97), n1);
    vec3 lightAccent = mix(lightPrism, lightAurora, uAuroraMix);
    lightAccent = mix(lightAccent, lightChrome, uChromeMix);
    vec3 lightCol = mix(lightBg, lightAccent, (ribbon * 0.38 + glow * 0.35));

    vec3 col = mix(darkCol, lightCol, uThemeMix);
    gl_FragColor = vec4(col, 1.0);
  }
`

// Layer 2: Chromatic Dispersion Liquid-Glass TorusKnot
const knotVert = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uPulseTimer;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vDisp;

  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vec3 p = position;
    float liquid = snoise(p * 0.85 + vec3(uTime * 0.24, -uTime * 0.18, uTime * 0.15)) * 0.085;
    float rippleWave = sin(length(p) * 5.2 - uPulseTimer * 12.0) * exp(-abs(length(p) - uPulseTimer * 2.8) * 1.6);
    float disp = liquid + rippleWave * uPulse * 0.18;
    p += normal * disp;
    vDisp = disp;

    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const knotFrag = /* glsl */ `
  uniform float uTime;
  uniform float uThemeMix;
  uniform float uAuroraMix;
  uniform float uChromeMix;
  uniform float uScrollFade;
  uniform float uPulse;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying float vDisp;

  vec3 studioEnv(vec3 R, float shift) {
    float y = R.y * 0.5 + 0.5;
    float x = R.x * 0.5 + 0.5;
    vec3 c1 = mix(vec3(0.05, 0.12, 0.28), vec3(0.22, 0.78, 1.0), smoothstep(0.15, 0.92, y + shift));
    vec3 c2 = mix(vec3(0.45, 0.25, 0.95), vec3(0.95, 0.55, 0.88), smoothstep(0.2, 0.85, x - shift));
    float band = smoothstep(0.35, 0.82, sin(R.x * 4.5 + R.y * 3.8 + uTime * 0.45 + shift * 8.0) * 0.5 + 0.5);
    return mix(c1, c2, band * 0.65);
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - NdotV, 2.2);

    vec3 R = reflect(-V, N);
    // Chromatic dispersion RGB offsets
    vec3 refrR = studioEnv(normalize(R + N * 0.14), 0.12);
    vec3 refrG = studioEnv(R, 0.0);
    vec3 refrB = studioEnv(normalize(R - N * 0.14), -0.12);
    vec3 prismCol = vec3(refrR.r, refrG.g, refrB.b);

    // Iridescent thin-film soap-bubble shift
    float film = NdotV * 4.2 + uTime * 0.3 + vDisp * 6.0;
    vec3 iri = 0.55 + 0.45 * cos(film + vec3(0.0, 2.094, 4.188));
    prismCol = mix(prismCol, iri, 0.36);

    // Aurora glass palette
    vec3 auroraCol = mix(
      vec3(0.12, 0.88, 0.78),
      mix(vec3(0.46, 0.42, 0.98), vec3(0.96, 0.52, 0.84), smoothstep(-0.6, 0.6, R.x)),
      smoothstep(-0.5, 0.7, R.y)
    );
    auroraCol = mix(auroraCol * 0.55, auroraCol * 1.25, fresnel);

    // Liquid titanium chrome palette
    vec3 chromeDark = mix(vec3(0.14, 0.18, 0.26), vec3(0.84, 0.91, 1.0), smoothstep(-0.2, 0.9, R.y));
    vec3 chromeLight = mix(vec3(0.62, 0.68, 0.78), vec3(0.98, 0.99, 1.0), smoothstep(-0.2, 0.85, R.y));
    vec3 chromeCol = mix(chromeDark, chromeLight, uThemeMix) + iri * fresnel * 0.22;

    vec3 baseCol = mix(prismCol, auroraCol, uAuroraMix);
    baseCol = mix(baseCol, chromeCol, uChromeMix);

    // Dual studio softbox speculars
    vec3 L1 = normalize(vec3(4.0, 5.5, 6.0));
    vec3 L2 = normalize(vec3(-5.0, -2.0, 4.0));
    float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 48.0);
    float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 28.0);

    vec3 col = baseCol;
    col += vec3(0.96, 0.98, 1.0) * spec1 * 1.15;
    col += vec3(0.42, 0.82, 1.0) * spec2 * 0.55;
    col += mix(vec3(0.35, 0.85, 1.0), vec3(0.75, 0.55, 1.0), fresnel) * fresnel * (0.68 + uPulse * 0.65);

    // Light porcelain refraction tint
    vec3 lightGlass = mix(vec3(0.95, 0.97, 1.0), baseCol, 0.68);
    col = mix(col, lightGlass, uThemeMix * 0.62);

    float alpha = (0.72 + fresnel * 0.28) * uScrollFade;
    gl_FragColor = vec4(col, alpha);
  }
`

// Layer 3: Soft Bokeh Motes
const moteVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.35 + aPhase) * 0.32;
    p.x += cos(uTime * 0.25 + aPhase * 1.3) * 0.2;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * uPixelRatio * (180.0 / max(-mvPos.z, 1.0));
    vAlpha = 0.25 + 0.55 * (sin(uTime * 0.9 + aPhase) * 0.5 + 0.5);
    gl_Position = projectionMatrix * mvPos;
  }
`

const moteFrag = /* glsl */ `
  uniform float uThemeMix;
  uniform float uScrollFade;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.2);
    vec3 col = mix(vec3(0.55, 0.82, 1.0), vec3(0.24, 0.52, 0.88), uThemeMix);
    float a = soft * vAlpha * mix(0.65, 0.38, uThemeMix) * (0.35 + 0.65 * uScrollFade);
    gl_FragColor = vec4(col, a);
  }
`

function initScene() {
  const canvas = canvasRef.value
  if (!canvas) return

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    })
  } catch {
    webglFallback.value = true
    return
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  canvas.style.width = '100%'
  canvas.style.height = '100%'

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(0, 0.2, 8.8)

  // Layer 1: Fullscreen silk shader quad
  const silkGeo = new THREE.PlaneGeometry(2, 2)
  silkUniforms = {
    uTime: { value: 0 },
    uThemeMix: { value: themeMix },
    uAuroraMix: { value: props.materialMode === 'aurora' ? 1 : 0 },
    uChromeMix: { value: props.materialMode === 'chrome' ? 1 : 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }
  }
  const silkMat = new THREE.ShaderMaterial({
    vertexShader: silkVert,
    fragmentShader: silkFrag,
    depthWrite: false,
    depthTest: false,
    uniforms: silkUniforms
  })
  const silkMesh = new THREE.Mesh(silkGeo, silkMat)
  silkMesh.renderOrder = -10
  silkMesh.frustumCulled = false
  scene.add(silkMesh)
  disposables.push(silkGeo, silkMat)

  // Layer 2: Hero Chromatic Dispersion Liquid-Glass TorusKnot
  const knotGeo = new THREE.TorusKnotGeometry(1.68, 0.42, 210, 40, 2, 3)
  knotUniforms = {
    uTime: { value: 0 },
    uThemeMix: { value: themeMix },
    uAuroraMix: { value: props.materialMode === 'aurora' ? 1 : 0 },
    uChromeMix: { value: props.materialMode === 'chrome' ? 1 : 0 },
    uScrollFade: { value: 1.0 },
    uPulse: { value: 0.0 },
    uPulseTimer: { value: 0.0 }
  }
  const knotMat = new THREE.ShaderMaterial({
    vertexShader: knotVert,
    fragmentShader: knotFrag,
    transparent: true,
    uniforms: knotUniforms
  })
    knotMesh = new THREE.Mesh(knotGeo, knotMat)
    knotMesh.position.set(0, 0.85, -1.6)
  scene.add(knotMesh)
  disposables.push(knotGeo, knotMat)

  // Dual razor-thin orbital gyroscope rings
  const ringAGeo = new THREE.TorusGeometry(3.15, 0.014, 10, 140)
  ringAMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.34
  })
  ringA = new THREE.Mesh(ringAGeo, ringAMat)
  ringA.position.copy(knotMesh.position)
  scene.add(ringA)

  const ringBGeo = new THREE.TorusGeometry(3.65, 0.01, 10, 140)
  ringBMat = new THREE.MeshBasicMaterial({
    color: 0xa78bfa,
    transparent: true,
    opacity: 0.24
  })
  ringB = new THREE.Mesh(ringBGeo, ringBMat)
  ringB.position.copy(knotMesh.position)
  scene.add(ringB)
  disposables.push(ringAGeo, ringAMat, ringBGeo, ringBMat)

  // Layer 3: Bokeh Orbital Motes
  const count = 150
  const pos = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const r = 3.2 + Math.random() * 8.5
    const theta = Math.random() * Math.PI * 2
    const phi = (Math.random() - 0.5) * Math.PI * 0.85
    pos[i * 3] = Math.cos(theta) * Math.cos(phi) * r
    pos[i * 3 + 1] = Math.sin(phi) * r * 0.72 + 0.3
    pos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r - 2.0
    sizes[i] = 0.06 + Math.random() * 0.14
    phases[i] = Math.random() * Math.PI * 2
  }
  const motesGeo = new THREE.BufferGeometry()
  motesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  motesGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  motesGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  motesUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: dpr },
    uThemeMix: { value: themeMix },
    uScrollFade: { value: 1.0 }
  }
  const motesMat = new THREE.ShaderMaterial({
    vertexShader: moteVert,
    fragmentShader: moteFrag,
    transparent: true,
    depthWrite: false,
    uniforms: motesUniforms
  })
  motesPoints = new THREE.Points(motesGeo, motesMat)
  scene.add(motesPoints)
  disposables.push(motesGeo, motesMat)

  const clock = new THREE.Clock()

  function animate() {
    rafId = requestAnimationFrame(animate)
    const dt = Math.min(clock.getDelta(), 0.05)
    const t = clock.getElapsedTime()

    themeMix += (targetThemeMix - themeMix) * 0.07
    const tAurora = props.materialMode === 'aurora' ? 1.0 : 0.0
    const tChrome = props.materialMode === 'chrome' ? 1.0 : 0.0
    modeMix.aurora += (tAurora - modeMix.aurora) * 0.08
    modeMix.chrome += (tChrome - modeMix.chrome) * 0.08

    mouse.x += (mouse.tx - mouse.x) * 0.05
    mouse.y += (mouse.ty - mouse.y) * 0.05

    if (!isDragging) {
      dragRotX += dragVelX
      dragRotY += dragVelY
      dragVelX *= 0.94
      dragVelY *= 0.94
    }

    if (pulseEnergy > 0.002) {
      pulseTimer += dt
      pulseEnergy *= 0.955
    } else {
      pulseEnergy = 0
    }

    // Fade sculpture gracefully as user scrolls past hero into gallery
    const rawScroll = props.clearScreen ? 0 : Math.min(1, scrollY / 920)
    const scrollFade = Math.max(0.18, 1.0 - rawScroll * 0.82)
    const scale = props.clearScreen ? 1.15 : 1.0 - rawScroll * 0.28

    silkUniforms.uTime.value = reducedMotion ? 0.2 : t
    silkUniforms.uThemeMix.value = themeMix
    silkUniforms.uAuroraMix.value = modeMix.aurora
    silkUniforms.uChromeMix.value = modeMix.chrome
    silkUniforms.uMouse.value.set(mouse.x, mouse.y)

    knotUniforms.uTime.value = reducedMotion ? 0.2 : t
    knotUniforms.uThemeMix.value = themeMix
    knotUniforms.uAuroraMix.value = modeMix.aurora
    knotUniforms.uChromeMix.value = modeMix.chrome
    knotUniforms.uScrollFade.value = scrollFade
    knotUniforms.uPulse.value = pulseEnergy
    knotUniforms.uPulseTimer.value = pulseTimer

    const baseY = props.clearScreen ? 0.0 : 0.65 - rawScroll * 0.55
    knotMesh.position.y = baseY + (reducedMotion ? 0 : Math.sin(t * 0.6) * 0.12)
    knotMesh.scale.setScalar(scale)
    knotMesh.rotation.y = (reducedMotion ? 0.4 : t * 0.16) + mouse.x * 0.28 + dragRotY
    knotMesh.rotation.x = (reducedMotion ? 0.2 : Math.sin(t * 0.22) * 0.22) - mouse.y * 0.2 + dragRotX

    ringA.position.copy(knotMesh.position)
    ringA.scale.setScalar(scale)
    ringA.rotation.x = Math.PI * 0.36 + (reducedMotion ? 0 : t * 0.12)
    ringA.rotation.y = (reducedMotion ? 0.3 : t * 0.09) + dragRotY * 0.4
    ringAMat.opacity = (0.34 * (1 - themeMix) + 0.24 * themeMix) * scrollFade
    ringAMat.color.setHex(themeMix > 0.5 ? 0x0284c7 : 0x7dd3fc)

    ringB.position.copy(knotMesh.position)
    ringB.scale.setScalar(scale)
    ringB.rotation.x = -Math.PI * 0.28 - (reducedMotion ? 0 : t * 0.08)
    ringB.rotation.z = (reducedMotion ? 0.2 : t * 0.11) + dragRotX * 0.4
    ringBMat.opacity = (0.24 * (1 - themeMix) + 0.18 * themeMix) * scrollFade
    ringBMat.color.setHex(themeMix > 0.5 ? 0x6d28d9 : 0xa78bfa)

    motesUniforms.uTime.value = reducedMotion ? 0.2 : t
    motesUniforms.uThemeMix.value = themeMix
    motesUniforms.uScrollFade.value = scrollFade
    motesPoints.rotation.y = (reducedMotion ? 0 : t * 0.025) + mouse.x * 0.08

    renderer.render(scene, camera)
  }

  animate()
}

function triggerPulse() {
  pulseEnergy = 1.0
  pulseTimer = 0.0
}

function handleResize() {
  if (!renderer || !camera) return
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  if (motesUniforms) motesUniforms.uPixelRatio.value = dpr
}

function handlePointerMove(e) {
  mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
  mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2
  if (props.clearScreen && isDragging) {
    const dx = e.clientX - lastDrag.x
    const dy = e.clientY - lastDrag.y
    lastDrag = { x: e.clientX, y: e.clientY }
    dragVelY = dx * 0.008
    dragVelX = dy * 0.008
    dragRotY += dragVelY
    dragRotX += dragVelX
  }
}

function handlePointerDown(e) {
  if (props.clearScreen) {
    isDragging = true
    lastDrag = { x: e.clientX, y: e.clientY }
    triggerPulse()
    return
  }
  const t = e.target
  if (t instanceof Element && !t.closest('a, button, input, select, textarea, .glass-card, .fan-card, .work-card, .studio-stage')) {
    triggerPulse()
  }
}

function handlePointerUp() {
  isDragging = false
}

function handleScroll() {
  scrollY = window.scrollY || 0
}

watch(
  () => props.theme,
  (val) => {
    targetThemeMix = val === 'light' ? 1.0 : 0.0
  }
)

watch(
  () => props.materialMode,
  () => {
    triggerPulse()
  }
)

onMounted(() => {
  reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
  initScene()
  window.addEventListener('resize', handleResize, { passive: true })
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('pointerdown', handlePointerDown, { passive: true })
  window.addEventListener('pointerup', handlePointerUp, { passive: true })
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerdown', handlePointerDown)
  window.removeEventListener('pointerup', handlePointerUp)
  window.removeEventListener('scroll', handleScroll)
  disposables.forEach((d) => d.dispose?.())
  disposables = []
  renderer?.dispose()
})
</script>

<style scoped>
.studio-canvas-wrap {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.studio-canvas-wrap.is-interactive {
  pointer-events: auto;
  cursor: grab;
}

.studio-canvas-wrap.is-interactive:active {
  cursor: grabbing;
}

.studio-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.studio-fallback {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 68% 50% at 50% 30%, rgba(56, 189, 248, 0.24), transparent 72%),
    radial-gradient(ellipse 56% 42% at 72% 56%, rgba(167, 139, 250, 0.18), transparent 70%),
    var(--bg);
}

.studio-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse 95% 88% at 50% 38%, transparent 38%, var(--bg) 98%);
  opacity: 0.42;
}
</style>
