<template>
  <div class="orb-backdrop" :class="theme" aria-hidden="true">
    <div v-if="webglFallback" class="orb-css-fallback"></div>
    <canvas ref="canvasRef" class="orb-canvas"></canvas>
    <div class="orb-vignette"></div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'

const props = defineProps({
  theme: {
    type: String,
    default: 'dark'
  },
  materialMode: {
    type: String,
    default: 'chrome' // 'chrome' | 'prism' | 'aurora'
  },
  activeSection: {
    type: String,
    default: 'top'
  },
  clearScreen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['pulse'])

const canvasRef = ref(null)
const webglFallback = ref(false)

let renderer = null
let scene = null
let camera = null
let orbMesh = null
let orbGeometry = null
let orbMaterial = null
let ringAMesh = null
let ringAGeometry = null
let ringAMaterial = null
let ringBMesh = null
let ringBGeometry = null
let ringBMaterial = null
let satelliteGroup = null
let satelliteGeometry = null
let satelliteMaterial = null
let cageMesh = null
let cageGeometry = null
let cageMaterial = null
let floatingGroup = null
const floatingItems = []
let planetGroup = null
let planetMesh = null
let planetGeometry = null
let planetMaterial = null
let rockGeometry = null
let rockMaterial = null
let logGeometry = null
let logMaterial = null
const flameMeshes = []
let emberPoints = null
let emberGeometry = null
let emberMaterial = null
let emberSeeds = null
let ambientLight = null
let rimLight = null
let fireLight = null
let particlesPoints = null
let particlesGeometry = null
let particlesMaterial = null
let animationFrameId = null

const cameraTargetPos = new THREE.Vector3(0, 0.12, 6.2)
const cameraLookAt = new THREE.Vector3(0, -0.15, 0)
const planetDarkColor = new THREE.Color(0x181226)
const planetLightColor = new THREE.Color(0xdbe3ef)
const rockDarkColor = new THREE.Color(0x2c2240)
const rockLightColor = new THREE.Color(0xc2cedf)

const targetMouse = { x: 0, y: 0 }
const currentMouse = { x: 0, y: 0 }
let isDragging = false
let lastDragX = 0
let lastDragY = 0
let dragVelX = 0
let dragVelY = 0
let dragRotX = 0
let dragRotY = 0
let scrollProgress = 0
let prefersReducedMotion = false

let currentThemeMix = props.theme === 'light' ? 1.0 : 0.0
let currentModeMix = { prism: 0.0, aurora: 0.0 }
let pulseEnergy = 0.0
let pulseTimer = 0.0

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPulse;
  uniform float uPulseTimer;
  uniform vec3 uPulseOrigin;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPosition;
  varying float vDisplacement;

  vec4 permute(vec4 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }
  vec4 taylorInvSqrt(vec4 r) {
    return 1.79284291400159 - 0.85373472095314 * r;
  }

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
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  vec3 displacePoint(vec3 p) {
    float t = uTime * 0.36;
    float lowFreq = snoise(p * 0.88 + vec3(t, t * 0.62, -t * 0.42));
    float midFreq = snoise(p * 1.95 - vec3(t * 0.72, -t * 0.48, t * 0.65)) * 0.38;
    float fineFreq = snoise(p * 3.6 + vec3(-t * 0.5, t * 0.4, t * 0.9)) * 0.09;

    // Tactile click ripple traveling across the liquid sphere
    vec3 dir = normalize(p);
    float distToOrigin = distance(dir, normalize(uPulseOrigin));
    float waveFront = sin(distToOrigin * 9.0 - uPulseTimer * 8.5) * exp(-distToOrigin * 1.35);
    float shockwave = waveFront * uPulse * 0.14;

    float d = lowFreq * 0.165 + midFreq * 0.085 + fineFreq + shockwave;
    return p + dir * d;
  }

  void main() {
    vec3 pos = position;
    vec3 displaced = displacePoint(pos);

    vec3 up = abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 tangent = normalize(cross(up, normal));
    vec3 bitangent = normalize(cross(normal, tangent));

    float eps = 0.014;
    vec3 pT = displacePoint(pos + tangent * eps);
    vec3 pB = displacePoint(pos + bitangent * eps);
    vec3 displacedNormal = normalize(cross(pT - displaced, pB - displaced));
    if (dot(displacedNormal, normal) < 0.0) {
      displacedNormal = -displacedNormal;
    }

    vDisplacement = length(displaced) - length(pos);
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPosition = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * displacedNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uOpacity;
  uniform float uThemeMix;   // 0 = dark obsidian chrome, 1 = light studio pearl chrome
  uniform float uPrismMix;
  uniform float uAuroraMix;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPosition;
  varying float vDisplacement;

  // Procedural Apple-keynote style studio softbox reflection
  vec3 sampleStudioEnv(vec3 R, vec3 darkBase, vec3 lightBase) {
    vec3 skyDark = mix(vec3(0.02, 0.025, 0.045), vec3(0.11, 0.14, 0.22), smoothstep(-0.2, 0.9, R.y));
    vec3 skyLight = mix(vec3(0.76, 0.80, 0.88), vec3(0.98, 0.99, 1.0), smoothstep(-0.35, 0.85, R.y));
    vec3 env = mix(skyDark, skyLight, uThemeMix);

    // Overhead crisp softbox strip 1
    vec3 box1Dir = normalize(vec3(0.45 + uMouse.x * 0.45, 0.85, 0.45));
    float box1 = pow(max(dot(R, box1Dir), 0.0), 18.0);
    // Secondary diagonal studio ribbon
    vec3 box2Dir = normalize(vec3(-0.78, 0.35 + uMouse.y * 0.25, 0.52));
    float box2 = pow(max(dot(R, box2Dir), 0.0), 10.0);
    // Crisp horizon rim reflection
    float horizonBand = exp(-abs(R.y + 0.08) * 11.0);

    vec3 highlightDark = vec3(0.92, 0.96, 1.0) * box1 * 1.15
                       + vec3(0.49, 0.83, 0.99) * box2 * 0.65
                       + vec3(0.77, 0.71, 0.99) * horizonBand * 0.32;

    vec3 highlightLight = vec3(1.0, 1.0, 1.0) * box1 * 0.95
                        + vec3(0.22, 0.62, 0.96) * box2 * 0.48
                        + vec3(0.45, 0.32, 0.92) * horizonBand * 0.24;

    return mix(darkBase, lightBase, uThemeMix) * 0.35 + env + mix(highlightDark, highlightLight, uThemeMix);
  }

  vec3 iridescentPalette(float t) {
    vec3 a = vec3(0.55, 0.58, 0.68);
    vec3 b = vec3(0.42, 0.42, 0.45);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.02, 0.24, 0.46);
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 R = reflect(-V, N);

    float ndotv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndotv, 2.75);

    // Chromatic dispersion Fresnel offsets
    float fR = pow(1.0 - clamp(ndotv + 0.035, 0.0, 1.0), 2.8);
    float fG = fresnel;
    float fB = pow(1.0 - clamp(ndotv - 0.035, 0.0, 1.0), 2.8);
    vec3 dispersedFresnel = vec3(fR, fG, fB);

    vec3 studioRefl = sampleStudioEnv(
      R,
      vec3(0.03, 0.035, 0.055),
      vec3(0.84, 0.87, 0.93)
    );

    // Metallic body shading
    vec3 chromeDark = vec3(0.04, 0.048, 0.072) + studioRefl * (0.48 + 0.52 * fresnel);
    vec3 chromeLight = vec3(0.76, 0.80, 0.88) * (0.38 + 0.62 * max(N.y * 0.5 + 0.5, 0.0))
                     + studioRefl * (0.42 + 0.38 * fresnel);
    // Subtle dark silhouette ring in light mode so white porcelain background frames it cleanly
    chromeLight *= mix(0.98, 0.72, smoothstep(0.35, 0.98, fresnel));

    vec3 baseChrome = mix(chromeDark, chromeLight, uThemeMix);

    // Ice & pearl edge accents
    vec3 iceTint = mix(vec3(0.49, 0.83, 0.99), vec3(0.04, 0.52, 0.88), uThemeMix);
    vec3 pearlTint = mix(vec3(0.77, 0.71, 0.99), vec3(0.44, 0.22, 0.86), uThemeMix);
    vec3 ridgeColor = mix(iceTint, pearlTint, 0.5 + 0.5 * sin(vDisplacement * 14.0 + uTime * 0.6));

    vec3 chromeLook = baseChrome + ridgeColor * dispersedFresnel * mix(0.65, 0.42, uThemeMix);

    // Mode 2: Holographic Prism dispersion
    float prismPhase = dot(R, vec3(0.5, 0.7, 0.4)) * 0.6 + vDisplacement * 3.5 + uTime * 0.15;
    vec3 prismPalette = iridescentPalette(prismPhase);
    vec3 prismLook = mix(baseChrome, prismPalette * (0.65 + 0.6 * fresnel), 0.52 + 0.38 * fresnel);
    prismLook += prismPalette * dispersedFresnel * 0.55;

    // Mode 3: Aurora Liquid energy
    float auroraBand = sin(vWorldPosition.y * 2.2 - uTime * 0.9 + vDisplacement * 12.0) * 0.5 + 0.5;
    vec3 auroraCyan = mix(vec3(0.18, 0.85, 0.86), vec3(0.02, 0.62, 0.75), uThemeMix);
    vec3 auroraViolet = mix(vec3(0.65, 0.45, 0.98), vec3(0.48, 0.24, 0.85), uThemeMix);
    vec3 auroraAmber = mix(vec3(0.96, 0.68, 0.32), vec3(0.85, 0.45, 0.12), uThemeMix);
    vec3 auroraGrad = mix(mix(auroraCyan, auroraViolet, auroraBand), auroraAmber, smoothstep(0.08, 0.22, vDisplacement));
    vec3 auroraLook = mix(baseChrome, auroraGrad * (0.6 + 0.55 * fresnel), 0.46 + 0.44 * fresnel);

    vec3 finalColor = chromeLook;
    finalColor = mix(finalColor, prismLook, uPrismMix);
    finalColor = mix(finalColor, auroraLook, uAuroraMix);

    // Subtle specular crest sheen
    vec3 L = normalize(vec3(1.5 + uMouse.x, 2.3 + uMouse.y, 2.4));
    vec3 H = normalize(L + V);
    float crispSpec = pow(max(dot(N, H), 0.0), 64.0);
    finalColor += vec3(1.0) * crispSpec * mix(0.85, 0.65, uThemeMix);

    gl_FragColor = vec4(finalColor, uOpacity);
  }
`

function updateResponsivePlacement() {
  if (!camera || !renderer) return
  const width = window.innerWidth
  const height = window.innerHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
}

function onPointerMove(e) {
  targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1
  targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1)

  if (isDragging) {
    const dx = e.clientX - lastDragX
    const dy = e.clientY - lastDragY
    lastDragX = e.clientX
    lastDragY = e.clientY
    dragVelY = dx * 0.0065
    dragVelX = dy * 0.0055
    dragRotY += dragVelY
    dragRotX = Math.max(-0.9, Math.min(0.9, dragRotX + dragVelX))
  }
}

function onPointerDown(e) {
  if (!e.target?.closest?.('a, button, input, textarea, select')) {
    isDragging = true
    lastDragX = e.clientX
    lastDragY = e.clientY
    emit('pulse')
  }
  if (!orbMaterial) return
  const nx = (e.clientX / window.innerWidth) * 2 - 1
  const ny = -((e.clientY / window.innerHeight) * 2 - 1)
  orbMaterial.uniforms.uPulseOrigin.value.set(nx, ny, 0.85).normalize()
  pulseEnergy = 1.0
  pulseTimer = 0.0
}

function onPointerUp() {
  isDragging = false
}

function onScroll() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
}

function onVisibilityChange() {
  if (document.hidden) {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
  } else if (!animationFrameId && renderer) {
    startLoop()
  }
}

const clock = new THREE.Clock()

function renderFrame() {
  if (!renderer || !scene || !camera || !orbMesh || !orbMaterial) return

  const delta = Math.min(0.05, clock.getDelta())
  const elapsed = prefersReducedMotion ? 0.5 : clock.elapsedTime

  currentMouse.x += (targetMouse.x - currentMouse.x) * 0.06
  currentMouse.y += (targetMouse.y - currentMouse.y) * 0.06

  // Smooth theme & material mode transitions
  const targetThemeMix = props.theme === 'light' ? 1.0 : 0.0
  currentThemeMix += (targetThemeMix - currentThemeMix) * 0.08

  const targetPrism = props.materialMode === 'prism' ? 1.0 : 0.0
  const targetAurora = props.materialMode === 'aurora' ? 1.0 : 0.0
  currentModeMix.prism += (targetPrism - currentModeMix.prism) * 0.08
  currentModeMix.aurora += (targetAurora - currentModeMix.aurora) * 0.08

  // Decay click shockwave
  if (pulseEnergy > 0.001) {
    pulseTimer += delta
    pulseEnergy *= Math.pow(0.18, delta)
  } else {
    pulseEnergy = 0
  }

  const isMobile = window.innerWidth < 860
  const inClearMode = props.clearScreen
  const baseX = inClearMode ? 0.55 : isMobile ? 0.0 : 1.52
  const baseY = inClearMode ? 0.35 : isMobile ? 0.62 : 0.08
  const baseScale = inClearMode ? (isMobile ? 0.82 : 0.96) : isMobile ? 0.82 : 1.04

  const driftX = inClearMode ? baseX : baseX - scrollProgress * (isMobile ? 0.0 : 0.82)
  const driftY = inClearMode ? baseY : baseY - scrollProgress * 0.42
  const targetScale = inClearMode ? baseScale : baseScale * (1.0 - scrollProgress * 0.2)

  // Smooth section-based & clear-screen camera framing
  const sectionCamera = {
    top: [0.0, 0.12, 6.2],
    services: [-0.35, -0.05, 5.95],
    blog: [0.25, -0.22, 6.35],
    lab: [-0.2, -0.42, 5.85],
    contact: [0.08, -0.52, 5.65]
  }
  const targetCam = inClearMode ? [0.0, 0.08, 5.45] : sectionCamera[props.activeSection] || sectionCamera.top
  cameraTargetPos.set(
    targetCam[0] + currentMouse.x * 0.16,
    targetCam[1] + currentMouse.y * 0.12,
    targetCam[2]
  )
  camera.position.lerp(cameraTargetPos, 0.05)
  const desiredLookY = inClearMode ? -0.32 : -0.14 - scrollProgress * 0.25
  cameraLookAt.y += (desiredLookY - cameraLookAt.y) * 0.05
  camera.lookAt(cameraLookAt)

  // Inertia decay for drag-to-orbit
  if (!isDragging) {
    dragRotY += dragVelY
    dragRotX = Math.max(-0.9, Math.min(0.9, dragRotX + dragVelX))
    dragVelX *= Math.pow(0.08, delta)
    dragVelY *= Math.pow(0.08, delta)
  }

  orbMesh.position.x = driftX + currentMouse.x * 0.18
  orbMesh.position.y = driftY + currentMouse.y * 0.14
  orbMesh.scale.setScalar(targetScale)
  orbMesh.rotation.y = elapsed * 0.14 + currentMouse.x * 0.38 + dragRotY
  orbMesh.rotation.x = Math.sin(elapsed * 0.18) * 0.12 - currentMouse.y * 0.28 + dragRotX

  orbMaterial.uniforms.uTime.value = elapsed
  orbMaterial.uniforms.uMouse.value.set(currentMouse.x, currentMouse.y)
  orbMaterial.uniforms.uThemeMix.value = currentThemeMix
  orbMaterial.uniforms.uPrismMix.value = currentModeMix.prism
  orbMaterial.uniforms.uAuroraMix.value = currentModeMix.aurora
  orbMaterial.uniforms.uPulse.value = pulseEnergy
  orbMaterial.uniforms.uPulseTimer.value = pulseTimer
  orbMaterial.uniforms.uOpacity.value = inClearMode ? 0.98 : 0.98 - scrollProgress * 0.32

  // Counter-rotating dual gyroscope rings & geodesic cage
  const darkRingColor = new THREE.Color(0x93c5fd)
  const lightRingColor = new THREE.Color(0x3b82f6)
  const ringColor = darkRingColor.lerp(lightRingColor, currentThemeMix)

  if (cageMesh && cageMaterial) {
    cageMesh.position.copy(orbMesh.position)
    const cageScale = targetScale * (1.0 + pulseEnergy * 0.06)
    cageMesh.scale.setScalar(cageScale)
    cageMesh.rotation.y = -elapsed * 0.09 + dragRotY * 0.65 - currentMouse.x * 0.22
    cageMesh.rotation.x = elapsed * 0.06 + dragRotX * 0.65 + currentMouse.y * 0.18
    cageMaterial.color.copy(ringColor)
    cageMaterial.opacity = Math.max(
      0.04,
      (0.14 + pulseEnergy * 0.12 - scrollProgress * 0.05) * (1.0 - currentThemeMix * 0.25)
    )
  }

  if (ringAMesh && ringAMaterial) {
    ringAMesh.position.copy(orbMesh.position)
    ringAMesh.scale.setScalar(targetScale)
    ringAMesh.rotation.x = Math.PI * 0.38 + currentMouse.y * 0.2 + dragRotX * 0.5
    ringAMesh.rotation.y = elapsed * 0.08 + currentMouse.x * 0.25 + dragRotY * 0.5
    ringAMaterial.color.copy(ringColor)
    ringAMaterial.opacity = Math.max(0.06, (0.24 - scrollProgress * 0.1) * (1.0 - currentThemeMix * 0.15))
  }

  if (ringBMesh && ringBMaterial) {
    ringBMesh.position.copy(orbMesh.position)
    ringBMesh.scale.setScalar(targetScale)
    ringBMesh.rotation.x = -Math.PI * 0.28 + currentMouse.y * 0.14 - dragRotX * 0.4
    ringBMesh.rotation.y = -elapsed * 0.06 + currentMouse.x * 0.18 - dragRotY * 0.4
    ringBMaterial.color.copy(ringColor)
    ringBMaterial.opacity = Math.max(0.04, (0.16 - scrollProgress * 0.08) * (1.0 - currentThemeMix * 0.15))
  }

  if (satelliteGroup && satelliteMaterial) {
    satelliteGroup.position.copy(orbMesh.position)
    satelliteGroup.scale.setScalar(targetScale)
    satelliteGroup.rotation.y = elapsed * 0.28 + dragRotY * 0.8
    satelliteGroup.rotation.z = Math.sin(elapsed * 0.3) * 0.25 + dragRotX * 0.3
    const satColor = new THREE.Color(0xe2e8f0).lerp(new THREE.Color(0x1e293b), currentThemeMix)
    satelliteMaterial.color.copy(satColor)
    satelliteMaterial.opacity = Math.max(0.25, 0.85 - scrollProgress * 0.4)
  }

  // Scroll-depth floating 3D polyhedra sculptures
  if (floatingGroup) {
    const polyColor = new THREE.Color(0x7dd3fc).lerp(new THREE.Color(0x3b82f6), currentThemeMix)
    const polyAccent = new THREE.Color(0xc4b5fd).lerp(new THREE.Color(0x6366f1), currentThemeMix)
    for (let i = 0; i < floatingItems.length; i++) {
      const item = floatingItems[i]
      const { mesh, material, basePos, speed, phase, useAccent } = item
      mesh.position.x = basePos[0] + Math.sin(elapsed * 0.25 + phase) * 0.22 + currentMouse.x * (0.15 + i * 0.06)
      mesh.position.y = basePos[1] + Math.cos(elapsed * 0.3 + phase) * 0.25 + (scrollProgress - 0.35) * (1.6 - i * 0.4)
      mesh.position.z = basePos[2] + Math.sin(elapsed * 0.2 + phase) * 0.18
      mesh.rotation.x = elapsed * speed.x + dragRotX * 0.35
      mesh.rotation.y = elapsed * speed.y + dragRotY * 0.35
      mesh.rotation.z = elapsed * speed.z
      material.color.copy(useAccent ? polyAccent : polyColor)
      material.opacity = isMobile
        ? 0.08
        : mixNum(0.18, 0.09, currentThemeMix)
    }
  }

  // Low-poly planet horizon + flickering campfire beacon
  if (planetGroup && planetMaterial && rockMaterial) {
    planetGroup.position.y = -8.6 + (inClearMode ? 0.35 : scrollProgress * 0.45)
    planetGroup.rotation.y = elapsed * 0.014 + dragRotY * 0.22
    planetGroup.rotation.x = dragRotX * 0.08
    planetMaterial.color.copy(planetDarkColor).lerp(planetLightColor, currentThemeMix)
    rockMaterial.color.copy(rockDarkColor).lerp(rockLightColor, currentThemeMix)

    const flicker =
      0.85 +
      Math.sin(elapsed * 9.5) * 0.12 +
      Math.sin(elapsed * 17.3) * 0.08
    if (fireLight) {
      fireLight.intensity = mixNum(3.1, 1.35, currentThemeMix) * flicker
    }
    if (ambientLight) {
      ambientLight.intensity = mixNum(0.85, 1.35, currentThemeMix)
    }
    if (rimLight) {
      rimLight.intensity = mixNum(0.75, 0.45, currentThemeMix)
    }

    for (let i = 0; i < flameMeshes.length; i++) {
      const f = flameMeshes[i]
      const wave = 0.85 + Math.sin(elapsed * (7.5 + i * 2.4) + i * 1.3) * 0.22
      f.scale.set(0.95 + (1 - wave) * 0.15, wave, 0.95)
      f.rotation.y = elapsed * (1.2 + i * 0.4)
    }

    if (emberGeometry && emberSeeds && emberMaterial) {
      const posAttr = emberGeometry.getAttribute('position')
      for (let i = 0; i < emberSeeds.length; i++) {
        const s = emberSeeds[i]
        const cycle = (elapsed * s.speed + s.phase) % 1
        posAttr.setXYZ(
          i,
          s.x + Math.sin(elapsed * 2.2 + s.phase * 6.0) * 0.08,
          cycle * 1.15,
          s.z + Math.cos(elapsed * 1.9 + s.phase * 5.0) * 0.08
        )
      }
      posAttr.needsUpdate = true
      emberMaterial.opacity = mixNum(0.85, 0.45, currentThemeMix)
    }
  }

  if (particlesPoints && particlesMaterial) {
    particlesPoints.rotation.y = elapsed * 0.012 + currentMouse.x * 0.04 + dragRotY * 0.12
    particlesPoints.rotation.x = -currentMouse.y * 0.03 + dragRotX * 0.08
    particlesMaterial.opacity = mixNum(0.78, 0.22, currentThemeMix)
  }

  renderer.render(scene, camera)
}

function mixNum(a, b, t) {
  return a + (b - a) * t
}

function startLoop() {
  const tick = () => {
    renderFrame()
    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(tick)
    }
  }
  tick()
}

onMounted(() => {
  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const canvas = canvasRef.value
  if (!canvas) {
    webglFallback.value = true
    return
  }

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    })
  } catch {
    webglFallback.value = true
    return
  }

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 50)
  camera.position.set(0, 0, 6.2)

  // Liquid chrome sphere
  orbGeometry = new THREE.IcosahedronGeometry(1.52, 64)
  orbMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uThemeMix: { value: currentThemeMix },
      uPrismMix: { value: 0 },
      uAuroraMix: { value: 0 },
      uPulse: { value: 0 },
      uPulseTimer: { value: 0 },
      uPulseOrigin: { value: new THREE.Vector3(0, 0, 1) },
      uOpacity: { value: 0.98 }
    }
  })
  orbMesh = new THREE.Mesh(orbGeometry, orbMaterial)
  scene.add(orbMesh)

  // Dual hairline gyroscope rings
  ringAGeometry = new THREE.TorusGeometry(2.28, 0.0045, 16, 180)
  ringAMaterial = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.24
  })
  ringAMesh = new THREE.Mesh(ringAGeometry, ringAMaterial)
  ringAMesh.rotation.z = 0.26
  scene.add(ringAMesh)

  ringBGeometry = new THREE.TorusGeometry(2.58, 0.0035, 16, 180)
  ringBMaterial = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.16
  })
  ringBMesh = new THREE.Mesh(ringBGeometry, ringBMaterial)
  ringBMesh.rotation.z = -0.45
  scene.add(ringBMesh)

  // 3 orbiting satellite droplets
  satelliteGroup = new THREE.Group()
  satelliteGeometry = new THREE.SphereGeometry(0.048, 24, 24)
  satelliteMaterial = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.85
  })
  const satOffsets = [
    [2.28, 0.12, 0.0],
    [-1.4, -0.42, 1.82],
    [-1.1, 0.56, -2.1]
  ]
  for (const [sx, sy, sz] of satOffsets) {
    const sat = new THREE.Mesh(satelliteGeometry, satelliteMaterial)
    sat.position.set(sx, sy, sz)
    satelliteGroup.add(sat)
  }
  scene.add(satelliteGroup)

  // Geodesic wireframe crystal cage around the orb
  cageGeometry = new THREE.IcosahedronGeometry(1.98, 1)
  cageMaterial = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  })
  cageMesh = new THREE.Mesh(cageGeometry, cageMaterial)
  scene.add(cageMesh)

  // Scroll-depth floating 3D polyhedra sculptures
  floatingGroup = new THREE.Group()
  const specs = [
    {
      geometry: new THREE.OctahedronGeometry(0.42, 0),
      basePos: [-2.85, 1.35, -1.6],
      speed: { x: 0.22, y: 0.32, z: 0.14 },
      phase: 0.4,
      useAccent: false
    },
    {
      geometry: new THREE.TorusKnotGeometry(0.32, 0.085, 72, 12),
      basePos: [-2.55, -1.45, -2.1],
      speed: { x: 0.16, y: -0.24, z: 0.18 },
      phase: 2.1,
      useAccent: true
    },
    {
      geometry: new THREE.IcosahedronGeometry(0.38, 0),
      basePos: [3.15, -1.55, -2.4],
      speed: { x: -0.19, y: 0.26, z: 0.12 },
      phase: 4.2,
      useAccent: false
    }
  ]
  for (const spec of specs) {
    const material = new THREE.MeshBasicMaterial({
      color: spec.useAccent ? 0xc4b5fd : 0x7dd3fc,
      wireframe: true,
      transparent: true,
      opacity: 0.18
    })
    const mesh = new THREE.Mesh(spec.geometry, material)
    mesh.position.set(...spec.basePos)
    floatingGroup.add(mesh)
    floatingItems.push({ ...spec, mesh, material })
  }
  scene.add(floatingGroup)

  // Scene lighting for low-poly planet & campfire
  ambientLight = new THREE.AmbientLight(0xffffff, 0.85)
  scene.add(ambientLight)

  rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.75)
  rimLight.position.set(3.5, 4.0, 2.5)
  scene.add(rimLight)

  // Procedural low-poly planet horizon + warm campfire beacon (Outer Wilds vibe)
  planetGroup = new THREE.Group()
  planetGroup.position.set(0, -8.6, -2.2)

  planetGeometry = new THREE.IcosahedronGeometry(7.2, 4)
  const pAttr = planetGeometry.getAttribute('position')
  const v = new THREE.Vector3()
  for (let i = 0; i < pAttr.count; i++) {
    v.fromBufferAttribute(pAttr, i)
    const n =
      Math.sin(v.x * 0.9) * Math.cos(v.y * 0.8) * 0.22 +
      Math.sin(v.z * 1.3 + v.x * 0.7) * 0.14
    v.normalize().multiplyScalar(7.2 + n)
    pAttr.setXYZ(i, v.x, v.y, v.z)
  }
  planetGeometry.computeVertexNormals()
  planetMaterial = new THREE.MeshStandardMaterial({
    color: 0x181226,
    roughness: 0.92,
    metalness: 0.08,
    flatShading: true
  })
  planetMesh = new THREE.Mesh(planetGeometry, planetMaterial)
  planetGroup.add(planetMesh)

  // Scattered low-poly rocks along the visible upper horizon
  rockGeometry = new THREE.DodecahedronGeometry(0.24, 0)
  rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x2c2240,
    roughness: 0.9,
    metalness: 0.05,
    flatShading: true
  })
  const rockCoords = [
    [-2.5, 6.85, 0.65, 1.25],
    [-1.1, 7.15, 0.45, 0.85],
    [0.65, 7.18, 0.55, 1.1],
    [2.1, 6.9, 0.8, 1.35],
    [-2.9, 6.55, -0.5, 0.95],
    [1.45, 7.02, -0.45, 0.9],
    [-0.35, 7.22, -0.6, 0.75]
  ]
  for (const [rx, ry, rz, rScale] of rockCoords) {
    const rock = new THREE.Mesh(rockGeometry, rockMaterial)
    rock.position.set(rx, ry, rz)
    rock.scale.set(rScale, rScale * 0.68, rScale * 0.9)
    rock.rotation.set(rx, ry, rz)
    planetGroup.add(rock)
  }

  // Campfire logs + flickering low-poly flames + warm embers on the left crest
  const campOrigin = new THREE.Vector3(-1.45, 7.05, 0.75)
  logGeometry = new THREE.CylinderGeometry(0.055, 0.065, 0.55, 6)
  logMaterial = new THREE.MeshStandardMaterial({
    color: 0x3b261d,
    roughness: 0.95,
    flatShading: true
  })
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(logGeometry, logMaterial)
    log.position.copy(campOrigin)
    log.rotation.z = Math.PI * 0.42
    log.rotation.y = (i * Math.PI) / 3
    planetGroup.add(log)
  }

  const flameSpecs = [
    { r: 0.16, h: 0.42, color: 0xff7b29, offset: [0, 0.16, 0] },
    { r: 0.12, h: 0.36, color: 0xffaa33, offset: [0.06, 0.14, 0.04] },
    { r: 0.09, h: 0.28, color: 0xffd24d, offset: [-0.05, 0.12, -0.03] }
  ]
  for (const fs of flameSpecs) {
    const fg = new THREE.ConeGeometry(fs.r, fs.h, 5)
    const fm = new THREE.MeshBasicMaterial({
      color: fs.color,
      transparent: true,
      opacity: 0.9
    })
    const flame = new THREE.Mesh(fg, fm)
    flame.position.set(
      campOrigin.x + fs.offset[0],
      campOrigin.y + fs.offset[1],
      campOrigin.z + fs.offset[2]
    )
    planetGroup.add(flame)
    flameMeshes.push(flame)
  }

  // Rising campfire embers
  const emberCount = 20
  const emberPos = new Float32Array(emberCount * 3)
  emberSeeds = []
  for (let i = 0; i < emberCount; i++) {
    const seed = {
      x: campOrigin.x + (Math.random() - 0.5) * 0.28,
      z: campOrigin.z + (Math.random() - 0.5) * 0.28,
      speed: 0.28 + Math.random() * 0.35,
      phase: Math.random()
    }
    emberSeeds.push(seed)
    emberPos[i * 3] = seed.x
    emberPos[i * 3 + 1] = campOrigin.y + 0.15
    emberPos[i * 3 + 2] = seed.z
  }
  emberGeometry = new THREE.BufferGeometry()
  emberGeometry.setAttribute('position', new THREE.BufferAttribute(emberPos, 3))
  emberMaterial = new THREE.PointsMaterial({
    color: 0xffcc4d,
    size: 0.045,
    transparent: true,
    opacity: 0.85
  })
  emberPoints = new THREE.Points(emberGeometry, emberMaterial)
  emberPoints.position.y = campOrigin.y + 0.05
  planetGroup.add(emberPoints)

  fireLight = new THREE.PointLight(0xffaa33, 3.1, 13, 1.4)
  fireLight.position.set(campOrigin.x, campOrigin.y + 0.55, campOrigin.z + 0.15)
  planetGroup.add(fireLight)

  scene.add(planetGroup)

  // Deep-space multi-tinted starfield (white, warm gold, pale ice-blue)
  const particleCount = 420
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xffd24d),
    new THREE.Color(0x7dd3fc),
    new THREE.Color(0xc4b5fd)
  ]
  for (let i = 0; i < particleCount; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const radius = 8.5 + Math.random() * 14
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = radius * Math.cos(phi)
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 2.0

    const col = palette[i % palette.length]
    colors[i * 3] = col.r
    colors[i * 3 + 1] = col.g
    colors[i * 3 + 2] = col.b
  }
  particlesGeometry = new THREE.BufferGeometry()
  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  particlesMaterial = new THREE.PointsMaterial({
    size: 0.048,
    vertexColors: true,
    transparent: true,
    opacity: 0.78
  })
  particlesPoints = new THREE.Points(particlesGeometry, particlesMaterial)
  scene.add(particlesPoints)

  updateResponsivePlacement()
  onScroll()

  window.addEventListener('resize', updateResponsivePlacement, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  window.addEventListener('pointercancel', onPointerUp, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)

  startLoop()
})

onBeforeUnmount(() => {
  if (animationFrameId) cancelAnimationFrame(animationFrameId)
  window.removeEventListener('resize', updateResponsivePlacement)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('visibilitychange', onVisibilityChange)

  orbGeometry?.dispose()
  orbMaterial?.dispose()
  ringAGeometry?.dispose()
  ringAMaterial?.dispose()
  ringBGeometry?.dispose()
  ringBMaterial?.dispose()
  satelliteGeometry?.dispose()
  satelliteMaterial?.dispose()
  cageGeometry?.dispose()
  cageMaterial?.dispose()
  for (const item of floatingItems) {
    item.geometry.dispose()
    item.material.dispose()
  }
  floatingItems.length = 0
  planetGeometry?.dispose()
  planetMaterial?.dispose()
  rockGeometry?.dispose()
  rockMaterial?.dispose()
  logGeometry?.dispose()
  logMaterial?.dispose()
  for (const f of flameMeshes) {
    f.geometry.dispose()
    f.material.dispose()
  }
  flameMeshes.length = 0
  emberGeometry?.dispose()
  emberMaterial?.dispose()
  particlesGeometry?.dispose()
  particlesMaterial?.dispose()
  renderer?.dispose()
})
</script>

<style scoped>
.orb-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  transition: background 0.45s ease;
}

.orb-backdrop.dark {
  background:
    radial-gradient(circle at 72% 34%, rgba(125, 211, 252, 0.1), transparent 44%),
    radial-gradient(circle at 24% 72%, rgba(196, 181, 253, 0.08), transparent 48%),
    #050507;
}

.orb-backdrop.light {
  background:
    radial-gradient(circle at 74% 34%, rgba(56, 189, 248, 0.14), transparent 46%),
    radial-gradient(circle at 22% 76%, rgba(139, 92, 246, 0.09), transparent 48%),
    #f5f5f7;
}

.orb-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.orb-vignette {
  position: absolute;
  inset: 0;
}

.orb-backdrop.dark .orb-vignette {
  background: radial-gradient(circle at 50% 45%, transparent 45%, rgba(5, 5, 7, 0.62) 100%);
}

.orb-backdrop.light .orb-vignette {
  background: radial-gradient(circle at 50% 45%, transparent 55%, rgba(245, 245, 247, 0.55) 100%);
}

.orb-css-fallback {
  position: absolute;
  right: 10%;
  top: 20%;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 30% 28%,
    rgba(245, 245, 247, 0.45),
    rgba(125, 211, 252, 0.2) 40%,
    rgba(16, 18, 26, 0.85) 75%
  );
  filter: blur(2px);
}
</style>
