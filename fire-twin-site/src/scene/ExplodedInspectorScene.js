import { caseAsset } from '../caseAsset.js';
// 某高速服务区智慧消防数字孪生 - 精密设备 3D 爆炸拆解视图 (WebGL2 Standard PBR + CAD 爆炸导轨 + 零件高亮交互)

function mat4Identity() {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}
function mat4Multiply(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return o;
}
function mat4Translate(tx, ty, tz) {
  const m = mat4Identity();
  m[12] = tx; m[13] = ty; m[14] = tz;
  return m;
}
function mat4RotateXAround(angle, cy, cz) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const t1 = mat4Translate(0, -cy, -cz);
  const r = mat4Identity();
  r[5] = c; r[6] = s; r[9] = -s; r[10] = c;
  const t2 = mat4Translate(0, cy, cz);
  return mat4Multiply(t2, mat4Multiply(r, t1));
}
function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  const o = new Float32Array(16);
  o[0] = f / aspect; o[5] = f; o[10] = (far + near) * nf; o[11] = -1; o[14] = 2 * far * near * nf;
  return o;
}
function mat4LookAt(eye, target, up = [0, 1, 0]) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  let xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xy /= xl; xz /= xl;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  const o = new Float32Array(16);
  o[0] = xx; o[4] = xy; o[8] = xz; o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  o[1] = yx; o[5] = yy; o[9] = yz; o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  o[2] = zx; o[6] = zy; o[10] = zz; o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  o[15] = 1;
  return o;
}
function lerp(a, b, t) { return a + (b - a) * t; }

export const EQUIPMENT_CATALOG = {
  pump: {
    key: 'pump',
    url: './models/equip_pump.glb',
    title: 'XBD-L 离心消防水泵机组',
    subtitle: 'FIRE PUMP ASSEMBLY // 9 大精密机械子总成可拆解',
    defaultCam: { theta: 0.56, phi: 1.14, radius: 19.2, target: [0, 2.2, 0] }
  },
  uitd: {
    key: 'uitd',
    url: './models/equip_uitd.glb',
    title: '用户信息传输装置 (UITD-SA01)',
    subtitle: 'GB26875-2011 IOT HUB // 8 大电子与通讯子总成',
    defaultCam: { theta: 0.65, phi: 1.18, radius: 18.5, target: [0, 2.5, 0] }
  },
  smoke: {
    key: 'smoke',
    url: './models/equip_smoke.glb',
    title: 'JTY-GD 光电感烟火灾探测器',
    subtitle: 'OPTICAL SMOKE DETECTOR // 7 层精密光学迷宫拆解',
    defaultCam: { theta: 0.65, phi: 1.18, radius: 18.0, target: [0, 1.6, 0] }
  },
  heat: {
    key: 'heat',
    url: './models/equip_heat.glb',
    title: 'JTW-ZCD 差定温火灾探测器',
    subtitle: 'RATE-OF-RISE HEAT DETECTOR // 7 层热敏结构拆解',
    defaultCam: { theta: 0.65, phi: 1.18, radius: 18.0, target: [0, 1.6, 0] }
  }
};

function parseEquipmentGLB(arrayBuffer) {
  const dv = new DataView(arrayBuffer);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('Invalid equipment GLB');
  let offset = 12, gltf = null, binBuffer = null;
  while (offset < arrayBuffer.byteLength) {
    const len = dv.getUint32(offset, true);
    const type = dv.getUint32(offset + 4, true);
    const start = offset + 8;
    if (type === 0x4e4f534a) gltf = JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer, start, len)));
    else if (type === 0x004e4942) binBuffer = arrayBuffer.slice(start, start + len);
    offset = start + len;
  }
  const getAcc = (i) => {
    const acc = gltf.accessors[i], bv = gltf.bufferViews[acc.bufferView];
    const off = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    const n = acc.type === 'VEC3' ? 3 : 1;
    const cnt = acc.count * n;
    if (acc.componentType === 5126) return new Float32Array(binBuffer, off, cnt);
    if (acc.componentType === 5125) return new Uint32Array(binBuffer, off, cnt);
    return new Uint16Array(binBuffer, off, cnt);
  };
  const parts = [];
  for (const node of gltf.nodes || []) {
    if (node.mesh === undefined) continue;
    const mesh = gltf.meshes[node.mesh];
    const ex = node.extras || {};
    const prims = mesh.primitives.map((prim) => {
      const mat = gltf.materials[prim.material] || {};
      const pbr = mat.pbrMetallicRoughness || {};
      return {
        positions: getAcc(prim.attributes.POSITION),
        normals: getAcc(prim.attributes.NORMAL),
        indices: getAcc(prim.indices),
        baseColor: pbr.baseColorFactor || [0.8, 0.82, 0.86, 1],
        metallic: pbr.metallicFactor ?? 0.3,
        roughness: pbr.roughnessFactor ?? 0.4,
        emissive: mat.emissiveFactor || [0, 0, 0],
        transparent: mat.alphaMode === 'BLEND'
      };
    });
    parts.push({
      partId: ex.partId || node.name,
      label: ex.label || node.name,
      spec: ex.spec || '',
      explodeVec: ex.explodeVec || [0, 0, 0],
      spinAxis: ex.spinAxis || null,
      anchor: ex.anchor || [0, 1.5, 0],
      prims
    });
  }
  return parts;
}

const STUDIO_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
uniform mat4 uVP;
uniform mat4 uModel;
out vec3 vWorldPos;
out vec3 vNormal;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vNormal = mat3(uModel) * aNormal;
  gl_Position = uVP * wp;
}`;

const STUDIO_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
uniform vec3 uCamPos;
uniform vec4 uBaseColor;
uniform float uMetallic;
uniform float uRoughness;
uniform vec3 uEmissive;
uniform float uHighlight;
uniform float uDimmed;
uniform float uXray;
out vec4 fragColor;
const float PI = 3.14159265359;

float DistributionGGX(vec3 N, vec3 H, float r) {
  float a = r * r, a2 = a * a, NdotH = max(dot(N, H), 0.0);
  float d = (NdotH * NdotH * (a2 - 1.0) + 1.0);
  return a2 / (PI * d * d + 0.0001);
}
float GeometrySmith(vec3 N, vec3 V, vec3 L, float r) {
  float k = ((r + 1.0) * (r + 1.0)) / 8.0;
  float nv = max(dot(N, V), 0.0), nl = max(dot(N, L), 0.0);
  return (nv / (nv * (1.0 - k) + k + 0.0001)) * (nl / (nl * (1.0 - k) + k + 0.0001));
}
vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  if (!gl_FrontFacing) N = -N;

  vec3 albedo = uBaseColor.rgb;
  float alpha = uBaseColor.a;
  float rough = clamp(uRoughness, 0.08, 0.95);
  float metal = clamp(uMetallic, 0.0, 1.0);
  vec3 F0 = mix(vec3(0.04), albedo, metal);

  // Studio 3-Point Engineering Lighting (Key + Cool Rim + Warm Bounce)
  vec3 L1 = normalize(vec3(0.65, 0.80, 0.55));
  vec3 H1 = normalize(V + L1);
  float NdotL1 = max(dot(N, L1), 0.0);
  vec3 F1 = fresnelSchlick(max(dot(H1, V), 0.0), F0);
  vec3 s1 = (DistributionGGX(N, H1, rough) * GeometrySmith(N, V, L1, rough) * F1) / (4.0 * max(dot(N, V), 0.0) * NdotL1 + 0.001);
  vec3 c1 = ((vec3(1.0) - F1) * (1.0 - metal) * albedo / PI + s1) * vec3(2.8, 2.75, 2.65) * NdotL1;

  vec3 L2 = normalize(vec3(-0.75, 0.45, -0.55));
  vec3 H2 = normalize(V + L2);
  float NdotL2 = max(dot(N, L2), 0.0);
  vec3 F2 = fresnelSchlick(max(dot(H2, V), 0.0), F0);
  vec3 s2 = (DistributionGGX(N, H2, rough) * GeometrySmith(N, V, L2, rough) * F2) / (4.0 * max(dot(N, V), 0.0) * NdotL2 + 0.001);
  vec3 c2 = ((vec3(1.0) - F2) * (1.0 - metal) * albedo / PI + s2) * vec3(0.75, 1.25, 1.75) * NdotL2;

  vec3 L3 = normalize(vec3(0.25, -0.55, -0.80));
  float NdotL3 = max(dot(N, L3), 0.0);
  vec3 c3 = albedo * vec3(0.35, 0.52, 0.72) * NdotL3 * (1.0 - metal * 0.5);

  float hemi = N.y * 0.5 + 0.5;
  vec3 env = mix(vec3(0.10, 0.14, 0.22), vec3(0.30, 0.42, 0.58), hemi);
  vec3 R = reflect(-V, N);
  float envSpec = smoothstep(-0.2, 0.85, R.y) * (1.0 - rough) * 0.65;
  vec3 F_ibl = fresnelSchlick(max(dot(N, V), 0.0), F0);
  vec3 ambient = env * albedo * (1.0 - metal * 0.45) + F_ibl * vec3(0.65, 0.86, 1.0) * envSpec;

  vec3 color = ambient + c1 + c2 + c3 + uEmissive * 1.45;

  // Highlight selected part with electric cyan CAD Fresnel halo
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  if (uHighlight > 0.5) {
    color += vec3(0.05, 0.95, 1.0) * (0.28 + rim * 1.1);
  } else if (uDimmed > 0.5) {
    color *= 0.42;
  }

  if (uXray > 0.5) {
    color = mix(color * 0.55, vec3(0.0, 0.88, 1.0), rim * 0.75);
    alpha = min(alpha, 0.48);
  }
  if (alpha < 0.75) {
    color += vec3(0.42, 0.86, 1.0) * rim * 0.55;
    alpha = clamp(alpha + rim * 0.28, 0.22, 0.85);
  }

  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(color, alpha);
}`;

const LINE_VS = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uVP;
void main() { gl_Position = uVP * vec4(aPos, 1.0); }`;

const LINE_FS = `#version 300 es
precision mediump float;
uniform vec4 uColor;
out vec4 fragColor;
void main() { fragColor = uColor; }`;

const FLOOR_VS = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uVP;
out vec3 vPos;
void main() { vPos = aPos; gl_Position = uVP * vec4(aPos, 1.0); }`;

const FLOOR_FS = `#version 300 es
precision highp float;
in vec3 vPos;
uniform float uTime;
out vec4 fragColor;
void main() {
  float d = length(vPos.xz);
  float fade = smoothstep(18.0, 3.0, d);
  vec2 g = abs(fract(vPos.xz * 1.0 - 0.5) - 0.5) / max(fwidth(vPos.xz), vec2(0.001));
  float grid = 1.0 - min(min(g.x, g.y), 1.0);
  float ring1 = smoothstep(0.10, 0.0, abs(d - 4.8));
  float ring2 = smoothstep(0.08, 0.0, abs(d - 7.5));
  float sweep = smoothstep(0.28, 0.0, abs(d - mod(uTime * 3.5, 13.0))) * 0.45;
  vec3 col = vec3(0.0, 0.85, 1.0) * (grid * 0.28 + ring1 * 0.72 + ring2 * 0.42 + sweep);
  fragColor = vec4(col, (grid * 0.35 + ring1 * 0.75 + ring2 * 0.45 + sweep) * fade);
}`;

function compileProg(gl, vs, fs) {
  const mk = (t, s) => {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

export class ExplodedInspectorScene {
  constructor(canvas, calloutLayer, engine, onPartsLoaded, onPartSelected) {
    this.canvas = canvas;
    this.calloutLayer = calloutLayer;
    this.engine = engine;
    this.onPartsLoaded = onPartsLoaded;
    this.onPartSelected = onPartSelected;

    this.active = false;
    this.autoRotate = true;
    this.xrayMode = false;
    this.explodeCurrent = 0.0;
    this.explodeTarget = 0.0;
    this.selectedPartId = null;

    this.theta = 0.55;
    this.phi = 1.12;
    this.radius = 13.2;
    this.target = [0, 2.0, 0];
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    this.elapsed = 0;
    this.lastTime = performance.now();
    this.parts = [];
    this.cache = new Map();
    this.calloutEls = [];

    this.initGL();
    this.resize();
    this.bindEvents();
    this.loop();
  }

  initGL() {
    const gl = this.canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 unavailable for Exploded Inspector');
    this.gl = gl;

    this.prog = compileProg(gl, STUDIO_VS, STUDIO_FS);
    this.lineProg = compileProg(gl, LINE_VS, LINE_FS);
    this.floorProg = compileProg(gl, FLOOR_VS, FLOOR_FS);

    // CAD Turntable Floor Plane
    const fv = new Float32Array([-20,-0.02,-20, 20,-0.02,-20, 20,-0.02,20, -20,-0.02,-20, 20,-0.02,20, -20,-0.02,20]);
    this.floorVao = gl.createVertexArray();
    gl.bindVertexArray(this.floorVao);
    const fb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, fb);
    gl.bufferData(gl.ARRAY_BUFFER, fv, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    // Dynamic CAD Alignment Guide Lines VAO
    this.lineVao = gl.createVertexArray();
    gl.bindVertexArray(this.lineVao);
    this.lineBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuf);
    gl.bufferData(gl.ARRAY_BUFFER, 4096, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  }

  uploadPart(part) {
    const gl = this.gl;
    const gpuPrims = part.prims.map((pr) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pr.positions, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      const nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, pr.normals, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, pr.indices, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return {
        ...pr, vao, count: pr.indices.length,
        indexType: pr.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
      };
    });
    return { ...part, gpuPrims };
  }

  async openEquipment(equipKey, autoExplode = true) {
    const meta = EQUIPMENT_CATALOG[equipKey] || EQUIPMENT_CATALOG.pump;
    this.currentMeta = meta;
    this.selectedPartId = null;
    this.theta = meta.defaultCam.theta;
    this.phi = meta.defaultCam.phi;
    this.radius = meta.defaultCam.radius;
    this.target = [...meta.defaultCam.target];

    this.explodeCurrent = 0.0;
    this.explodeTarget = autoExplode ? 1.0 : 0.0;
    this.active = true;
    this.resize();

    if (!this.cache.has(equipKey)) {
      const resp = await fetch(caseAsset(meta.url));
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const parsed = parseEquipmentGLB(await resp.arrayBuffer());
      this.cache.set(equipKey, parsed.map((p) => this.uploadPart(p)));
    }
    this.parts = this.cache.get(equipKey);
    this.rebuildCallouts();
    if (this.onPartsLoaded) this.onPartsLoaded(meta, this.parts);
  }

  close() {
    this.active = false;
    this.calloutLayer.innerHTML = '';
    this.calloutEls = [];
  }

  setExplodeTarget(val) {
    this.explodeTarget = Math.max(0, Math.min(1, val));
  }
  setAutoRotate(v) { this.autoRotate = v; }
  setXray(v) { this.xrayMode = v; }
  selectPart(partId) {
    this.selectedPartId = this.selectedPartId === partId ? null : partId;
    this.calloutEls.forEach((c) => c.el.classList.toggle('selected', c.part.partId === this.selectedPartId));
    if (this.onPartSelected) {
      const p = this.parts.find((x) => x.partId === this.selectedPartId) || null;
      this.onPartSelected(p);
    }
  }

  rebuildCallouts() {
    this.calloutLayer.innerHTML = '';
    this.calloutEls = this.parts.map((part, idx) => {
      const el = document.createElement('div');
      el.className = 'explode-callout';
      el.innerHTML = `<span class="ec-idx">${String(idx + 1).padStart(2, '0')}</span><span class="ec-name">${part.label}</span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectPart(part.partId);
      });
      this.calloutLayer.appendChild(el);
      return { part, el };
    });
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = (parent && parent.clientWidth) || window.innerWidth;
    const h = (parent && parent.clientHeight) || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w; this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  bindEvents() {
    window.addEventListener('resize', () => { if (this.active) this.resize(); });
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      this.isDragging = true;
      this.autoRotate = false;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.active || !this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.theta -= dx * 0.007;
      this.phi = Math.max(0.25, Math.min(Math.PI * 0.48, this.phi - dy * 0.006));
    });
    window.addEventListener('pointerup', () => { this.isDragging = false; });
    this.canvas.addEventListener('wheel', (e) => {
      if (!this.active) return;
      e.preventDefault();
      this.radius = Math.max(5.5, Math.min(26, this.radius * (1 + e.deltaY * 0.001)));
    }, { passive: false });
  }

  projectPt(vp, pt) {
    const [x, y, z] = pt;
    const cx = vp[0]*x + vp[4]*y + vp[8]*z + vp[12];
    const cy = vp[1]*x + vp[5]*y + vp[9]*z + vp[13];
    const cz = vp[2]*x + vp[6]*y + vp[10]*z + vp[14];
    const cw = vp[3]*x + vp[7]*y + vp[11]*z + vp[15];
    if (cw <= 0.1) return null;
    const nx = cx / cw, ny = cy / cw, nz = cz / cw;
    if (nz < -1 || nz > 1) return null;
    return { sx: (nx * 0.5 + 0.5) * this.width, sy: (-ny * 0.5 + 0.5) * this.height };
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    if (!this.active) return;

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    // Smooth spring interpolation for explosion factor
    this.explodeCurrent = lerp(this.explodeCurrent, this.explodeTarget, 0.085);
    if (this.autoRotate && !this.isDragging) this.theta += dt * 0.28;

    const camPos = [
      this.target[0] + this.radius * Math.sin(this.phi) * Math.sin(this.theta),
      this.target[1] + this.radius * Math.cos(this.phi),
      this.target[2] + this.radius * Math.sin(this.phi) * Math.cos(this.theta)
    ];

    const view = mat4LookAt(camPos, this.target);
    const proj = mat4Perspective((38 * Math.PI) / 180, this.width / Math.max(1, this.height), 0.2, 120);
    const vp = mat4Multiply(proj, view);

    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0.018, 0.042, 0.082, 0.94);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1. CAD Turntable Glowing Radial Grid Floor
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(this.floorProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.floorProg, 'uVP'), false, vp);
    gl.uniform1f(gl.getUniformLocation(this.floorProg, 'uTime'), this.elapsed);
    gl.bindVertexArray(this.floorVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 2. Build Per-Part Animated Transform Matrices + CAD Disassembly Axis Lines
    const isBoost = this.engine.waterState.pipeBoost;
    const spinSpeed = isBoost ? 14.0 : 3.2;
    const partMats = new Map();
    const guideVerts = [];

    for (const part of this.parts) {
      const ex = part.explodeVec[0] * this.explodeCurrent;
      const ey = part.explodeVec[1] * this.explodeCurrent;
      const ez = part.explodeVec[2] * this.explodeCurrent;
      let m = mat4Translate(ex, ey, ez);
      if (part.spinAxis === 'x') {
        m = mat4Multiply(m, mat4RotateXAround(this.elapsed * spinSpeed, part.anchor[1], part.anchor[2]));
      }
      partMats.set(part.partId, m);

      if (this.explodeCurrent > 0.04) {
        const [ax, ay, az] = part.anchor;
        guideVerts.push(ax, ay, az, ax + ex, ay + ey, az + ez);
      }
    }

    // 3. Draw Glowing Cyan CAD Disassembly Guide Lines
    if (guideVerts.length > 0) {
      gl.useProgram(this.lineProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.lineProg, 'uVP'), false, vp);
      gl.uniform4f(gl.getUniformLocation(this.lineProg, 'uColor'), 0.0, 0.92, 1.0, 0.65 * this.explodeCurrent);
      gl.bindVertexArray(this.lineVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(guideVerts));
      gl.drawArrays(gl.LINES, 0, guideVerts.length / 3);
    }

    // 4. Render Opaque & Transparent Multi-Part PBR Sub-Assemblies
    gl.useProgram(this.prog);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.prog, 'uVP'), false, vp);
    gl.uniform3fv(gl.getUniformLocation(this.prog, 'uCamPos'), camPos);
    gl.uniform1f(gl.getUniformLocation(this.prog, 'uXray'), this.xrayMode ? 1.0 : 0.0);

    const drawPass = (transparentPass) => {
      gl.depthMask(!transparentPass && !this.xrayMode);
      if (transparentPass || this.xrayMode) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.disable(gl.BLEND);
      }
      for (const part of this.parts) {
        const isSel = this.selectedPartId === part.partId;
        const isDim = this.selectedPartId !== null && !isSel;
        gl.uniformMatrix4fv(gl.getUniformLocation(this.prog, 'uModel'), false, partMats.get(part.partId));
        gl.uniform1f(gl.getUniformLocation(this.prog, 'uHighlight'), isSel ? 1.0 : 0.0);
        gl.uniform1f(gl.getUniformLocation(this.prog, 'uDimmed'), isDim ? 1.0 : 0.0);
        for (const pr of part.gpuPrims) {
          if (pr.transparent !== transparentPass) continue;
          gl.uniform4fv(gl.getUniformLocation(this.prog, 'uBaseColor'), pr.baseColor);
          gl.uniform1f(gl.getUniformLocation(this.prog, 'uMetallic'), pr.metallic);
          gl.uniform1f(gl.getUniformLocation(this.prog, 'uRoughness'), pr.roughness);
          gl.uniform3fv(gl.getUniformLocation(this.prog, 'uEmissive'), pr.emissive);
          gl.bindVertexArray(pr.vao);
          gl.drawElements(gl.TRIANGLES, pr.count, pr.indexType, 0);
        }
      }
    };

    drawPass(false);
    drawPass(true);
    gl.depthMask(true);
    gl.bindVertexArray(null);

    // 5. Position Floating 3D Part Callouts when Exploded (> 20%)
    const showCallouts = this.explodeCurrent > 0.20;
    this.calloutEls.forEach(({ part, el }) => {
      if (!showCallouts) { el.style.display = 'none'; return; }
      const pos = [
        part.anchor[0] + part.explodeVec[0] * this.explodeCurrent,
        part.anchor[1] + part.explodeVec[1] * this.explodeCurrent + 0.5,
        part.anchor[2] + part.explodeVec[2] * this.explodeCurrent
      ];
      const p = this.projectPt(vp, pos);
      if (!p || p.sx < 260 || p.sx > this.width - 300 || p.sy < 72 || p.sy > this.height - 96) {
        el.style.display = 'none';
      } else {
        el.style.display = 'flex';
        el.style.left = `${p.sx}px`;
        el.style.top = `${p.sy}px`;
      }
    });
  }
}
