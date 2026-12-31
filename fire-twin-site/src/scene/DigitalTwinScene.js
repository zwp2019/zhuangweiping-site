import { caseAsset } from '../caseAsset.js';
import { PumpFlow } from './PumpFlow.js';
import site from '../data/site.json';
// 某高速服务区智慧消防数字孪生 - 全功能 WebGL2 glTF 2.0 贴图 PBR 渲染引擎
// 完整支持混元3D / Tripo3D / Meshy / Blender 导出的带贴图 .glb（BaseColor / Normal / MetallicRoughness / Emissive + 层级矩阵 + 拖放导入）
import { CAMERA_PRESETS, TOWER_BADGES } from '../data/simulation.js';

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
function mat4FromTRS(t, q, s) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  const sx = s[0], sy = s[1], sz = s[2];
  const o = new Float32Array(16);
  o[0] = (1 - (yy + zz)) * sx; o[1] = (xy + wz) * sx; o[2] = (xz - wy) * sx; o[3] = 0;
  o[4] = (xy - wz) * sy; o[5] = (1 - (xx + zz)) * sy; o[6] = (yz + wx) * sy; o[7] = 0;
  o[8] = (xz + wy) * sz; o[9] = (yz - wx) * sz; o[10] = (1 - (xx + yy)) * sz; o[11] = 0;
  o[12] = t[0]; o[13] = t[1]; o[14] = t[2]; o[15] = 1;
  return o;
}
function mat4TransformPoint(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14]
  ];
}
function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  const o = new Float32Array(16);
  o[0] = f / aspect; o[5] = f; o[10] = (far + near) * nf; o[11] = -1; o[14] = 2 * far * near * nf;
  return o;
}
function mat4Ortho(l, r, b, t, n, f) {
  const o = new Float32Array(16);
  o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n);
  o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1;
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
function mat4TranslateScale(tx, ty, tz, sx, sy, sz) {
  const m = mat4Identity();
  m[0] = sx; m[5] = sy; m[10] = sz;
  m[12] = tx; m[13] = ty; m[14] = tz;
  return m;
}
function lerp(a, b, t) { return a + (b - a) * t; }

// === Full Spec-Compliant Binary glTF 2.0 (.glb) Parser (Interleaved Stride + Hierarchy + Embedded Textures) ===
async function parseGLBFull(arrayBuffer) {
  const dv = new DataView(arrayBuffer);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('不是有效的 .glb 二进制 glTF 2.0 文件');
  let offset = 12, gltf = null, binBuffer = null;
  while (offset < arrayBuffer.byteLength) {
    const chunkLen = dv.getUint32(offset, true);
    const chunkType = dv.getUint32(offset + 4, true);
    const chunkStart = offset + 8;
    if (chunkType === 0x4e4f534a) {
      gltf = JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer, chunkStart, chunkLen)));
    } else if (chunkType === 0x004e4942) {
      binBuffer = arrayBuffer.slice(chunkStart, chunkStart + chunkLen);
    }
    offset = chunkStart + chunkLen;
  }
  if (!gltf) throw new Error('GLB 缺少 JSON 数据块');

  const compBytes = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
  const typeCount = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

  const readAccessor = (accIndex, forceFloat = false) => {
    const acc = gltf.accessors[accIndex];
    const bv = gltf.bufferViews[acc.bufferView];
    const baseOff = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    const nComp = typeCount[acc.type] || 1;
    const cBytes = compBytes[acc.componentType] || 4;
    const stride = bv.byteStride || nComp * cBytes;
    const total = acc.count * nComp;

    // Fast path for tightly packed buffers
    if (stride === nComp * cBytes && !forceFloat) {
      if (acc.componentType === 5126) return new Float32Array(binBuffer, baseOff, total);
      if (acc.componentType === 5125) return new Uint32Array(binBuffer, baseOff, total);
      if (acc.componentType === 5123) return new Uint16Array(binBuffer, baseOff, total);
      if (acc.componentType === 5121) return new Uint8Array(binBuffer, baseOff, total);
    }

    // General path (handles interleaved VBOs from Tripo3D / Hunyuan3D / Meshy / Blender)
    const view = new DataView(binBuffer);
    const out = forceFloat || acc.componentType === 5126
      ? new Float32Array(total)
      : acc.componentType === 5125
        ? new Uint32Array(total)
        : new Uint16Array(total);
    for (let i = 0; i < acc.count; i++) {
      const rowOff = baseOff + i * stride;
      for (let c = 0; c < nComp; c++) {
        const p = rowOff + c * cBytes;
        let val = 0;
        if (acc.componentType === 5126) val = view.getFloat32(p, true);
        else if (acc.componentType === 5125) val = view.getUint32(p, true);
        else if (acc.componentType === 5123) val = view.getUint16(p, true);
        else if (acc.componentType === 5121) val = view.getUint8(p);
        else if (acc.componentType === 5122) val = view.getInt16(p, true);
        else if (acc.componentType === 5120) val = view.getInt8(p);
        if (acc.normalized && forceFloat) {
          if (acc.componentType === 5121) val /= 255;
          else if (acc.componentType === 5123) val /= 65535;
        }
        out[i * nComp + c] = val;
      }
    }
    return out;
  };

  // Decode embedded images (PNG / JPEG / WebP)
  const decodedImages = [];
  for (const imgDef of gltf.images || []) {
    try {
      let blob = null;
      if (imgDef.bufferView !== undefined) {
        const bv = gltf.bufferViews[imgDef.bufferView];
        const bytes = new Uint8Array(binBuffer, bv.byteOffset || 0, bv.byteLength);
        blob = new Blob([bytes], { type: imgDef.mimeType || 'image/png' });
      } else if (imgDef.uri && imgDef.uri.startsWith('data:')) {
        const r = await fetch(imgDef.uri);
        blob = await r.blob();
      }
      if (blob) {
        const bmp = await createImageBitmap(blob);
        decodedImages.push(bmp);
      } else {
        decodedImages.push(null);
      }
    } catch {
      decodedImages.push(null);
    }
  }

  // Compute flat normals when a GLB omits NORMAL attribute
  const computeFlatNormals = (positions, indices) => {
    const normals = new Float32Array(positions.length);
    const triCount = indices ? indices.length / 3 : positions.length / 9;
    for (let t = 0; t < triCount; t++) {
      const i0 = indices ? indices[t * 3] : t * 3;
      const i1 = indices ? indices[t * 3 + 1] : t * 3 + 1;
      const i2 = indices ? indices[t * 3 + 2] : t * 3 + 2;
      const ax = positions[i1 * 3] - positions[i0 * 3];
      const ay = positions[i1 * 3 + 1] - positions[i0 * 3 + 1];
      const az = positions[i1 * 3 + 2] - positions[i0 * 3 + 2];
      const bx = positions[i2 * 3] - positions[i0 * 3];
      const by = positions[i2 * 3 + 1] - positions[i0 * 3 + 1];
      const bz = positions[i2 * 3 + 2] - positions[i0 * 3 + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      for (const idx of [i0, i1, i2]) {
        normals[idx * 3] += nx; normals[idx * 3 + 1] += ny; normals[idx * 3 + 2] += nz;
      }
    }
    for (let i = 0; i < normals.length; i += 3) {
      const l = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
      normals[i] /= l; normals[i + 1] /= l; normals[i + 2] /= l;
    }
    return normals;
  };

  // Traverse Scene Node Hierarchy with world matrices
  const parsedMeshes = [];
  // Linked landscaping meshes in Blender share one primitive and one GPU upload.
  const plants = new Map();
  const sceneIdx = gltf.scene ?? 0;
  const roots = gltf.scenes?.[sceneIdx]?.nodes || (gltf.nodes ? gltf.nodes.map((_, i) => i) : []);

  const visitNode = (nodeIdx, parentMat) => {
    const node = gltf.nodes[nodeIdx];
    if (!node) return;
    let local = mat4Identity();
    if (node.matrix) {
      local = new Float32Array(node.matrix);
    } else if (node.translation || node.rotation || node.scale) {
      local = mat4FromTRS(
        node.translation || [0, 0, 0],
        node.rotation || [0, 0, 0, 1],
        node.scale || [1, 1, 1]
      );
    }
    const world = mat4Multiply(parentMat, local);

    if (node.mesh !== undefined) {
      const mesh = gltf.meshes[node.mesh];
      for (const prim of mesh.primitives) {
        if (prim.attributes.POSITION === undefined) continue;
        const plant = /^((08|09|10|11) · |Fleet|Haul)/.test(node.name || '');
        if (plant && plants.has(prim)) {
          plants.get(prim).push(world);
          continue;
        }
        const instances = plant ? [world] : null;
        if (plant) plants.set(prim, instances);
        const positions = readAccessor(prim.attributes.POSITION, true);
        const indices = prim.indices !== undefined ? readAccessor(prim.indices, false) : null;
        const normals = prim.attributes.NORMAL !== undefined
          ? readAccessor(prim.attributes.NORMAL, true)
          : computeFlatNormals(positions, indices);
        const uvs = prim.attributes.TEXCOORD_0 !== undefined
          ? readAccessor(prim.attributes.TEXCOORD_0, true)
          : new Float32Array((positions.length / 3) * 2);

        const mat = prim.material !== undefined ? (gltf.materials?.[prim.material] || {}) : {};
        const pbr = mat.pbrMetallicRoughness || {};

        const getTexIdx = (info) => (info && info.index !== undefined ? info.index : -1);
        parsedMeshes.push({
          name: node.name || mesh.name || 'mesh',
          bounds: gltf.accessors[prim.attributes.POSITION],
          matName: mat.name || 'default',
          instances,
          worldMatrix: plant ? mat4Identity() : world,
          positions,
          normals,
          uvs,
          indices,
          baseColor: pbr.baseColorFactor || [1, 1, 1, 1],
          metallic: pbr.metallicFactor !== undefined ? pbr.metallicFactor : 0.08,
          roughness: pbr.roughnessFactor !== undefined ? pbr.roughnessFactor : 0.55,
          emissive: (mat.emissiveFactor || [0, 0, 0]).map(channel =>
            channel * (mat.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1)),
          transparent: mat.alphaMode === 'BLEND',
          baseColorTexIdx: getTexIdx(pbr.baseColorTexture),
          metalRoughTexIdx: getTexIdx(pbr.metallicRoughnessTexture),
          normalTexIdx: getTexIdx(mat.normalTexture),
          emissiveTexIdx: getTexIdx(mat.emissiveTexture)
        });
      }
    }

    if (node.children) {
      for (const childIdx of node.children) visitNode(childIdx, world);
    }
  };

  for (const r of roots) visitNode(r, mat4Identity());

  return {
    meshes: parsedMeshes,
    textures: gltf.textures || [],
    samplers: gltf.samplers || [],
    images: decodedImages
  };
}

// === Shaders ===
const SKY_VS = `#version 300 es
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.9999, 1.0);
}`;

const ENVIRONMENT = `
uniform sampler2D uSky;
vec2 skyUV(vec3 direction) {
  return vec2(0.5 - (atan(-direction.z, direction.x) + 2.86) / 6.2831853,
              acos(clamp(direction.y,-1.,1.)) / 3.14159265);
}`;

const SKY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uAlarm;
uniform mat3 uViewRotation;
uniform vec2 uRayScale;
${ENVIRONMENT}
out vec4 fragColor;
void main() {
  vec3 ray = normalize(uViewRotation * vec3((2.0*vUv-1.0)*uRayScale,-1.0));
  vec3 sky = texture(uSky,skyUV(ray)).rgb;
  sky *= mix(vec3(1.,.96,.96),vec3(.56,.68,.89),smoothstep(-.025,.20,ray.y));
  fragColor=vec4(sky*mix(vec3(1.),vec3(1.,.71,.74),uAlarm),1.);
}`;

// The color and depth samples come from the same frame. Occlusion is evaluated
// in view space, so a chair and a roof parapet keep their scale while orbiting.
const FINAL_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 fragColor;
uniform highp sampler2D imageTex, depthTex;
uniform bool resolved,preview;
uniform vec2 focal;
uniform vec2 clip;
uniform vec2 px;
vec3 backProject(vec2 uv) {
  float z=clip.y/(2.*texture(depthTex,uv).r-1.+clip.x);
  return vec3((2.*uv-1.)*z/focal,-z);
}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 aa(vec2 uv,vec3 center){
  vec3 a=texture(imageTex,uv+px*vec2(-1,-1)).rgb;
  vec3 b=texture(imageTex,uv+px*vec2(1,-1)).rgb;
  vec3 c=texture(imageTex,uv+px*vec2(-1,1)).rgb;
  vec3 d=texture(imageTex,uv+px).rgb;
  float lo=min(luma(center),min(min(luma(a),luma(b)),min(luma(c),luma(d))));
  float hi=max(luma(center),max(max(luma(a),luma(b)),max(luma(c),luma(d))));
  if(hi-lo<.08)return center;
  vec2 dir=vec2(luma(c+d-a-b),luma(a+c-b-d));
  dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.028),-6.,6.)*px;
  vec3 blend=(texture(imageTex,uv+dir*.167).rgb+texture(imageTex,uv-dir*.167).rgb)*.5;
  vec3 ext=.5*blend+.25*(texture(imageTex,uv+dir*.5).rgb+texture(imageTex,uv-dir*.5).rgb);
  return mix(center,(luma(ext)<lo || luma(ext)>hi)?blend:ext,.53);
}
void main(){
  vec3 base=texture(imageTex,vUv).rgb;
  // On high-DPI screens resolve actual raster samples. The old edge filter
  // remains only for motion previews and drivers without multisampling.
  vec3 col=resolved ? base : aa(vUv,base);
  vec3 blur=.25*(texture(imageTex,vUv+vec2(px.x,0)).rgb+texture(imageTex,vUv-vec2(px.x,0)).rgb+
    texture(imageTex,vUv+vec2(0,px.y)).rgb+texture(imageTex,vUv-vec2(0,px.y)).rgb);
  vec3 sharp=col-blur;
  col+=clamp(sharp*mix(.26,.15,smoothstep(.08,.27,length(sharp))),vec3(-.037),vec3(.038));
  vec3 p=backProject(vUv);
  vec3 dx=dFdx(p),dy=dFdy(p);
  if(p.z> -530. && !preview){
    vec3 n=normalize(cross(dx,dy));
    float footprint=-2.*p.z*px.y/focal.y;
    float conf=1.-smoothstep(6.,14.,max(length(dx),length(dy))/footprint);
    float radius=clamp(-p.z*.012,.46,3.15);
    float spread=clamp(radius*focal.y/(-2.*p.z*px.y),4.,61.);
    float phi=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*.96;
    vec2 d=vec2(cos(phi),sin(phi));
    float ao=0.;
    for(int j=0;j<14;j++){
      float t=(float(j)+.7)/14.;
      vec2 q=vUv+round(d*(1.6+spread*t*t))*px;
      vec3 v=backProject(q)-p;
      float r=length(v);
      ao+=max(0.,dot(v,n)/(r+.0001)-.09)*(1.-smoothstep(.14,1.,r/radius));
      d=mat2(-.73737,.67549,-.67549,-.73737)*d;
    }
    col*=1.-conf*min(.40,ao*.099);
  }
  col=mix(vec3(luma(col)),col,1.065);
  col=(col-.43)*1.05+.43;
  col*=vec3(1.012,1.,.994)*(1.-.20*dot(vUv-.5,vUv-.5));
  fragColor=vec4(col,1.);
}`;

function allocateFrame(gl,w,h,samples=1) {
  const fbo=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
  const make=(internal,format,type,attachment,filter)=>{
    const t=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,format,type,null);
    for(const k of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,filter);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,gl.TEXTURE_2D,t,0);
    return t;
  };
  const color=make(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.COLOR_ATTACHMENT0,gl.LINEAR);
  const depth=make(gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.DEPTH_ATTACHMENT,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const f={fbo,color,depth,w,h,draw:fbo,samples:1};
  if(samples>1) {
    const target=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    const allocate=(format,slot)=>{
      const rb=gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,format,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,slot,gl.RENDERBUFFER,rb);
      return rb;
    };
    const rgb=allocate(gl.RGBA8,gl.COLOR_ATTACHMENT0);
    const z=allocate(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
      Object.assign(f,{draw:target,rgb,z,samples});
    }else{
      gl.deleteRenderbuffer(rgb); gl.deleteRenderbuffer(z); gl.deleteFramebuffer(target);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  return f;
}

function releaseFrame(gl,f){
  if(!f)return;
  gl.deleteTexture(f.color);gl.deleteTexture(f.depth);gl.deleteFramebuffer(f.fbo);
  if(f.samples>1){
    gl.deleteFramebuffer(f.draw);gl.deleteRenderbuffer(f.rgb);gl.deleteRenderbuffer(f.z);
  }
}

function finishFrame(gl,program,vao,frame,proj) {
  const {w,h}=frame;
  if(frame.samples>1){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,frame.draw);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,frame.fbo);
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
  }
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.useProgram(program);
  gl.bindVertexArray(vao);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D,frame.color);
  gl.uniform1i(gl.getUniformLocation(program,'imageTex'),0);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,frame.depth);
  gl.uniform1i(gl.getUniformLocation(program,'depthTex'),1);
  gl.uniform2f(gl.getUniformLocation(program,'px'),1/w,1/h);
  gl.uniform1i(gl.getUniformLocation(program,'resolved'),frame.samples>1);
  gl.uniform1i(gl.getUniformLocation(program,'preview'),w!==gl.drawingBufferWidth);
  gl.uniform2f(gl.getUniformLocation(program,'focal'),proj[0],proj[5]);
  gl.uniform2f(gl.getUniformLocation(program,'clip'),proj[10],proj[14]);
  gl.drawArrays(gl.TRIANGLES,0,3);
}

const MODEL_TRANSFORM = `
layout(location=3) in mat4 aInstance;
uniform mat4 uModel;
uniform bool uInstanced;
mat4 transform() { return uInstanced ? uModel * aInstance : uModel; }
`;

const SHADOW_VS = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uLightVP;
${MODEL_TRANSFORM}
void main() {
  gl_Position = uLightVP * transform() * vec4(aPos, 1.0);
}`;
const SHADOW_FS = `#version 300 es
precision mediump float;
void main() {}`;

const PBR_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aUv;
uniform mat4 uVP;
${MODEL_TRANSFORM}
uniform bool uMirror;
uniform float uFloor;
uniform mat4 uLightVP;
out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vShadowCoord;
void main() {
  mat4 model = transform();
  vec4 wp = model * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vNormal = mat3(model) * aNormal;
  vUv = aUv;
  vShadowCoord = uLightVP * wp;
  if (uMirror) wp.y = 2.*uFloor - wp.y;
  gl_Position = uVP * wp;
}`;

const PBR_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vShadowCoord;

uniform vec3 uCamPos;
uniform vec4 uBaseColor;
uniform float uMetallic;
uniform float uRoughness;
uniform vec3 uEmissive;
uniform int uMatKind;
uniform float uHasBaseTex;
uniform float uHasNormalTex;
uniform float uHasMRTex;
uniform float uHasEmissiveTex;
uniform float uXray;
uniform float uAlarm;
uniform vec3 uFirePos;
uniform float uFireIntensity;
uniform float uTime;

${ENVIRONMENT}
uniform sampler2D uReflection;
uniform vec2 uViewport;
uniform vec2 uTraffic[8];
uniform vec4 uLotCars[6];
uniform bool uBuiltIn,uPumpCut,uPumpFrame;
uniform bool uMirror;
uniform float uFloor;
uniform highp sampler2DShadow uShadowMap;
uniform sampler2D uContact;
uniform sampler2D uBaseColorMap;
uniform sampler2D uNormalMap;
uniform sampler2D uMetalRoughMap;
uniform sampler2D uEmissiveMap;

out vec4 fragColor;
const float PI = 3.14159265359;

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1,0)), f.x), mix(hash21(i + vec2(0,1)), hash21(i + vec2(1,1)), f.x), f.y);
}
float contact(vec2 d, vec2 extent) {
  return 1.-smoothstep(-.18,.52,max(abs(d.x)-extent.x,abs(d.y)-extent.y));
}
float vehicleAO(vec2 p) {
  float occ = 0.;
  if(abs(p.y+.083*p.x-191.)<16.) for (int i=0; i<8; ++i)
    occ=max(occ,contact(p-uTraffic[i],vec2(2.08,.85)));
  if ((p.y>62. && p.y<106.) || (p.y>300. && p.y<329.)) {
    for(int i=0;i<6;i++){
      vec4 car=uLotCars[i];
      vec2 d=p-car.xy;
      vec2 local=vec2(dot(d,car.zw),dot(d,vec2(-car.w,car.z)));
      occ=max(occ,.85*contact(local,vec2(2.11,.88)));
    }
  }
  return occ;
}
float DistributionGGX(vec3 N, vec3 H, float r) {
  float a = r * r, a2 = a * a, NdotH = max(dot(N, H), 0.0);
  float d = (NdotH * NdotH * (a2 - 1.0) + 1.0);
  return a2 / (PI * d * d + 0.0001);
}
float GeometrySchlickGGX(float NdotV, float r) {
  float k = (r + 1.0); k = (k * k) / 8.0;
  return NdotV / (NdotV * (1.0 - k) + k + 0.0001);
}
float GeometrySmith(vec3 N, vec3 V, vec3 L, float r) {
  return GeometrySchlickGGX(max(dot(N, V), 0.0), r) * GeometrySchlickGGX(max(dot(N, L), 0.0), r);
}
vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

// Derivative TBN normal mapping (works with any GLB even without TANGENT attributes!)
vec3 perturbNormal(vec3 N, vec3 pos, vec2 uv) {
  vec3 mapN = texture(uNormalMap, uv).xyz * 2.0 - 1.0;
  vec3 q1 = dFdx(pos), q2 = dFdy(pos);
  vec2 st1 = dFdx(uv), st2 = dFdy(uv);
  vec3 T = cross(q2,N)*st1.x + cross(N,q1)*st2.x;
  vec3 B = cross(q2,N)*st1.y + cross(N,q1)*st2.y;
  float scale = inversesqrt(max(1.e-18,max(dot(T,T),dot(B,B))));
  T *= scale;
  B *= scale;
  return normalize(mat3(T, B, N) * mapN);
}

float calcShadow(vec4 sc, vec3 N, vec3 L) {
  vec3 p = sc.xyz / sc.w * 0.5 + 0.5;
  if (p.z > 1.0 || p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
  float bias = max(.00029 * (1.0-dot(N,L)), .000074);
  vec2 stepUV = 0.87 / vec2(textureSize(uShadowMap,0));
  // Each linear shadow lookup interpolates four depth comparisons.
  float visibility = 0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++)
    visibility += texture(uShadowMap,vec3(p.xy+vec2(x,y)*stepUV,p.z-bias));
  return .045+.955*(visibility/9.);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  if(uPumpCut && uPumpFrame && (vWorldPos.y>4.23 || vWorldPos.x< -63.45 || vWorldPos.z> -1.15))discard;
  if (uMirror && vWorldPos.y <= uFloor+.015) discard;
  if (gl_FrontFacing == uMirror) N = -N;

  vec3 albedo = uBaseColor.rgb;
  float alpha = uBaseColor.a;
  float rough = clamp(uRoughness, 0.06, 0.96);
  float metal = clamp(uMetallic, 0.0, 1.0);
  vec3 emissive = uEmissive;

  // Sample real PBR textures if embedded in GLB (Blender 5.3 / Hunyuan3D / Tripo3D!)
  if (uHasBaseTex > 0.5) {
    vec4 texC = texture(uBaseColorMap, vUv);
    if (uMatKind==1 && uBuiltIn) {
      // Break up the longitudinal seam in the scanned asphalt tile.
      vec2 rot=mat2(.711,-.553,.553,.711)*vUv+.374;
      vec3 crossGrain=texture(uBaseColorMap,rot).rgb;
      float mixWeight=.32+.45*vnoise(vWorldPos.xz*.101);
      texC.rgb=mix(texC.rgb,crossGrain,mixWeight);
    }
    albedo *= pow(texC.rgb, vec3(2.2));
    alpha *= texC.a;
    if (alpha < 0.05) discard;
  }
  if (uHasMRTex > 0.5) {
    vec4 mr = texture(uMetalRoughMap, vUv);
    rough = clamp(rough * mr.g, 0.06, 0.98);
    metal = clamp(metal * mr.b, 0.0, 1.0);
  }
  if (uHasNormalTex > 0.5) {
    N = normalize(mix(N, perturbNormal(N, vWorldPos, vUv), .33));
  }
  if (uHasEmissiveTex > 0.5) {
    emissive += pow(texture(uEmissiveMap, vUv).rgb, vec3(2.2));
  }

  float distanceToEye=length(uCamPos-vWorldPos);
  if (uMatKind==1) {
    // Slight wet sheen. Preserve aggregate and joints from the albedo map.
    vec2 p=vWorldPos.xz;
    float wear=.52*vnoise(p*.044)+.31*vnoise(p*.182)+.17*vnoise(p*1.22);
    albedo *= vec3(.72,.854,1.16)*(.89+.22*wear);
    rough=.421-.087*wear;
  } else if (uMatKind==5) {
    vec2 p=vWorldPos.xz * vec2(.23,1.21);
    float ripples=vnoise(p+vec2(uTime*.31,0.))-.5;
    float wind=vnoise(p*.21-uTime*.11)-.5;
    float strength=1.-smoothstep(65.,385.,distanceToEye);
    float slope=mix(wind*.45,ripples+.46*wind,strength);
    N=normalize(vec3(.03*slope,1.,.052*slope));
    rough=.156;
  } else if (uMatKind==2 || uMatKind==3) {
    float grain=mix(vnoise((vWorldPos.xy+vWorldPos.zy)*16.),.5,smoothstep(7.,36.,distanceToEye));
    albedo *= (.92+.16*grain)*(uMatKind==2?vec3(.63,.76,.98):vec3(.98,.997,1.035));
    rough=clamp(rough*.7+.14*grain+.06,.26,.79);
  }

  vec3 F0 = mix(vec3(0.04), albedo, metal);

  // Match the sun direction and cool fill of the Blender scene.
  vec3 L1 = normalize(vec3(-46.,34.,54.));
  vec3 H1 = normalize(V + L1);
  float NdotL1 = max(dot(N, L1), 0.0);
  float sh = calcShadow(vShadowCoord, N, L1);
  vec3 F1 = fresnelSchlick(max(dot(H1, V), 0.0), F0);
  vec3 spec1 = (DistributionGGX(N, H1, rough) * GeometrySmith(N, V, L1, rough) * F1) / (4.0 * max(dot(N, V), 0.0) * NdotL1 + 0.001);
  vec3 light1 = ((vec3(1.0) - F1) * (1.0 - metal) * albedo / PI + spec1) * vec3(3.06,2.57,2.18) * NdotL1 * sh;

  // Cool Blue-Hour Sky Fill Light
  vec3 L2 = normalize(vec3(.55,.62,-.58));
  vec3 H2 = normalize(V + L2);
  float NdotL2 = max(dot(N, L2), 0.0);
  vec3 F2 = fresnelSchlick(max(dot(H2, V), 0.0), F0);
  vec3 spec2 = (DistributionGGX(N, H2, rough) * GeometrySmith(N, V, L2, rough) * F2) / (4.0 * max(dot(N, V), 0.0) * NdotL2 + 0.001);
  vec3 light2 = ((vec3(1.0) - F2) * (1.0 - metal) * albedo / PI + spec2) * vec3(0.31, 0.39, 0.51) * NdotL2;

  vec3 roomLights=vec3(0);
  vec2 loc=vWorldPos.xz;
  float theta=atan(loc.x,loc.y);
  float r=length(loc);
  float bay=clamp(round((theta+.99)/.23)*.23-.99,-.99,.39);
  vec2 radial=vec2(sin(bay),cos(bay));
  vec3 rPos[7];
  rPos[0]=vec3(30.*radial.x,8.8,30.*radial.y);
  rPos[1]=vec3(22.,3.86,20.);
  rPos[2]=vec3(-78.,3.9,31.);
  rPos[3]=vec3(-59.,4.4,-5.);
  rPos[4]=vec3(-91.,4.1,312.);
  rPos[5]=vec3(-54.,2.5,91.);
  rPos[6]=vec3(22.5*radial.x,3.38,22.5*radial.y);
  float flashB = 0.5 + 0.5 * sin(uTime * 11.0);
  float flashR = 1.0 - flashB;
  vec3 rCol[7];
  rCol[0] = vec3(1.65, 1.35, 0.95);
  rCol[1] = vec3(0.95, 1.55, 2.05);
  rCol[2] = vec3(1.75, 1.35, 0.85);
  rCol[3] = vec3(1.35, 1.65, 1.85);
  rCol[4] = vec3(0.75, 2.15, 2.75);
  rCol[5] = .19 * vec3(2.85 * flashR + 0.35 * flashB, 0.25 * flashR + 0.85 * flashB, 0.30 * flashR + 3.45 * flashB);
  rCol[6] = vec3(1.75,1.08,.54);
  float rFall[7];
  rFall[0] = .032; rFall[1] = 0.11; rFall[2] = 0.11; rFall[3] = 0.09;
  rFall[4] = 0.036; rFall[5] = 0.045; rFall[6] = 0.09;
  for (int i = 0; i < 7; i++) {
    vec3 lv = rPos[i] - vWorldPos;
    float ld = length(lv);
    vec3 ldir = lv / max(ld, 0.01);
    float att = (1. - smoothstep(3.,10.,ld)) / (1.0 + rFall[i] * ld * ld);
    vec3 lh = normalize(V + ldir);
    float ndl = max(dot(N, ldir), 0.0);
    float shin = mix(12.0, 180.0, 1.0 - rough);
    float sp = pow(max(dot(N, lh), 0.0), shin) * pow(1.0 - rough, 2.0) * (i >= 4 ? 2.4 : 0.65);
    roomLights += (albedo * ndl * 0.85 + vec3(sp)) * rCol[i] * att;
  }

  vec3 fireLight = vec3(0.0);
  if (uFireIntensity > 0.01) {
    vec3 fVec = uFirePos - vWorldPos;
    float fDist = length(fVec);
    float flick = 0.85 + 0.15 * sin(uTime * 22.0);
    fireLight = albedo * vec3(2.8, 0.55, 0.14) * max(dot(N, fVec / max(fDist, 0.01)), 0.0) / (1.0 + 0.06 * fDist * fDist) * uFireIntensity * flick;
  }

  // Environment fill, glass Fresnel and clear-coat highlights.
  vec3 R = reflect(-V, N);
  vec3 envCol = pow(textureLod(uSky, skyUV(R), rough*6.).rgb, vec3(2.2));
  envCol *= mix(vec3(.09,.12,.15),vec3(.56,.68,.85),smoothstep(-.1,.15,R.y));
  vec3 F_ibl = fresnelSchlick(max(dot(N, V), 0.0), F0);
  float hemi = N.y * 0.5 + 0.5;
  vec3 ambSky = mix(vec3(.036,.053,.09),vec3(.164,.232,.393), hemi);
  vec3 ambient = ambSky * albedo * (1.0 - metal * 0.65) + F_ibl * envCol * pow(1.-rough,2.);
  vec3 color = ambient + light1 + light2 + roomLights * .57 + fireLight + emissive * .89;
  if (uMatKind==1) {
    color*=mix(vec3(.70,.79,.995),vec3(1.05,1.12,1.21),sh);
    color+=vec3(.006,.008,.017)*sh;
  }
  if(uMatKind==14 || uMatKind==15 || uMatKind==10) {
    float edge=pow(1.-max(dot(N,V),0.),3.);
    vec3 tint=mix(vec3(.017,.026,.044),envCol*vec3(.6,.73,.91),smoothstep(-.055,.105,R.y));
    color+=tint*(.096+.32*edge)*(uMatKind==15?.75:1.);
    color+=spec1*sh*NdotL1*.38;
  }
  if(uMatKind==5) {
    float angle=clamp(abs(dot(N,V)),0.,1.);
    vec3 deep=vec3(.026,.088,.123);
    vec3 horizon=mix(vec3(.095,.151,.24),envCol*vec3(.44,.53,.66),smoothstep(.015,.32,angle));
    color=mix(deep,horizon,.22+.72*pow(1.-angle,3.1));
    color*=.976+1.46*N.z+.056*vnoise(vWorldPos.xz*.031);
  }
  if(uMatKind==8) {
    float hills=vnoise(vWorldPos.xz*.028+vWorldPos.yz*.031);
    color=albedo*vec3(.264,.344,.525)*(.91+.15*hills)+light2*.23;
  }
  if(uMatKind==13) {
    vec2 p=vWorldPos.xz;
    float lawn=.23*vnoise(p*.57)+.4*vnoise(p*.149)+.37*vnoise(p*.038);
    vec3 lawnColor=mix(vec3(.013,.037,.019),vec3(.139,.192,.074),lawn);
    color=mix(color*vec3(.55,.71,.53),lawnColor,.46)*(.51+.49*sh);
  }
  if(uMatKind==6){
    float leaves=mix(vnoise(vWorldPos.xy*11.+vWorldPos.zy*12.),.5,smoothstep(28.,117.,distanceToEye));
    float cluster=vnoise(vWorldPos.xy*vec2(5.,8.)+vWorldPos.zy*vec2(4.,2.));
    color*=vec3(.85,.97,1.)*(.75+.28*sh)*(.71+.58*leaves)*(.72+.56*cluster);
    color+=albedo*.087*pow(max(dot(-V,L1),0.),3.)*sh;
  }
  if (uBuiltIn) {
    float y=vWorldPos.y;
    float sector=smoothstep(-1.42,-1.38,theta)*(1.-smoothstep(.99,1.03,theta));
    float inside=sector*smoothstep(16.6,17.,r)*(1.-smoothstep(42.,42.5,r))*(1.-smoothstep(9.4,10.1,y));
    vec3 warm=vec3(1.,.73,.52);
    // Warm diffuse bounce beneath the gallery, localized pools at each shop bay.
    float pool=.5+.5*cos((theta+.99)*(2.*PI/.23));
    float wash=pool*exp(-abs(r-23.)*.33)+.62*exp(-abs(r-37.)*.41);
    color+=inside*(albedo*warm*(.48+.21*wash) + vec3(.018,.008,.003));
    color*=mix(vec3(1.),vec3(1.03,.963,.843),inside);
    float reveal=sector*exp(-abs(r-46.)*.42)*(1.-smoothstep(9.6,12.9,y));
    color*=1.-.175*reveal*(1.-sh);
    color+=reveal*warm*.033*max(0.,N.y);
    float arcLight=length(vec2(mod(theta+1.455,.11)-.055,y*.021-.12))*46.;
    color+=warm*.43*exp(-arcLight*1.7)*sector*exp(-abs(r-47.)*.9);
    if (uMatKind==10) {
      color+=warm*inside*.18;
      if(r>40. && uCamPos.y<10. && length(uCamPos.xz)<42.)alpha=max(.43,alpha);
    }
    if (uMatKind==12) color+=warm*inside*.094;
    if (y>9.1 && y<15.1 && uCamPos.y<9. && length(uCamPos.xz)<43. && N.y<-.2)
      color+=warm*.34*sector*(1.-smoothstep(42.,44.,r));
    if(y<.23 && uMatKind==1) color*=1.-.91*vehicleAO(loc);
    if(y<.36 && (uMatKind==1||uMatKind==4||uMatKind==13)){
      color*=texture(uContact,(loc+vec2(384.,80.))/512.).r;
    }
    if (uMatKind==4 || uMatKind==12) {
      color*=1.-.43*sector*exp(-abs(r-46.55)*1.7);
      color*=1.-.45*sector*exp(-abs(r-21.5)*1.2);
    }
  }
  if (uXray > 0.5) {
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    color = mix(color * 0.55, vec3(0.0, 0.88, 1.0), rim * 0.72);
    if (uMatKind == 2 || uMatKind == 3 || uMatKind == 9 || uMatKind == 14) alpha = 0.28;
  }

  if (alpha < 0.65 && uMatKind != 5) {
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    color += vec3(0.38, 0.68, 0.95) * fres * 0.50;
    alpha = clamp(alpha + fres * 0.30, 0.18, 0.84);
  }

  float camDist = length(uCamPos - vWorldPos);
  float fogF = smoothstep(145.,1300.,max(0.,camDist-uCamPos.y*.91)) * (uMatKind==5 ? .46 : (uMatKind==8 ? .31 : .8));
  vec3 fogCol = mix(vec3(.45,.49,.57), vec3(0.16, 0.06, 0.10), uAlarm * 0.5);
  color = mix(color, fogCol, fogF * 0.92);

  if(uPumpCut){
    vec2 q=vWorldPos.xz+vec2(59.,8.);
    float local=1.-smoothstep(.99,1.01,max(abs(q.x)/4.8,abs(q.y)/7.3));
    color=mix(color*vec3(.08,.14,.24)+vec3(.002,.01,.021),color*vec3(.92,1.12,1.34)+vec3(.006,.018,.032),local);
    // Keep the rear wall and equipment cabinet legible against the cutaway.
    if(abs(q.y+6.93)<.17 && vWorldPos.y<5.25 && abs(q.x)<4.55){
      color=vec3(.008,.042,.089)+vec3(.0,.08,.15)*pow(max(0.,cos(q.x*4.1)),44.);
    }
    if(q.x>2.77 && q.x<3.95 && abs(q.y-3.2)<2.2 && vWorldPos.y<3.23 && vWorldPos.y>.47){
      color*=vec3(.25,.42,.59);
    }
    if(local>.5 && vWorldPos.y>.37 && vWorldPos.y<.46 && N.y>.5){
      vec2 grid=abs(fract(q*2.+.5)-.5)/max(fwidth(q*2.),vec2(.001));
      float line=1.-smoothstep(.15,.94,min(grid.x,grid.y));
      float edge=1.-smoothstep(.025,.10,min(abs(abs(q.x)-4.66),abs(abs(q.y)-7.16)));
      color=vec3(.012,.037,.066)+vec3(.018,.39,.59)*(.14*line+edge);
    }
  }
  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  if (!uMirror && (uMatKind == 1 || uMatKind == 12) && abs(vWorldPos.y-uFloor)<.13 && N.y > .6) {
    vec2 coord = gl_FragCoord.xy / uViewport;
    coord += vec2(N.x, N.z)*.021;
    vec4 reflected = textureLod(uReflection, coord, max(uMatKind==12?1.8:.7,rough * 4.));
    color = mix(color,reflected.rgb,reflected.a * max(0.,(uMatKind==12 ? .264 : .39)-rough*.72));
  }
  fragColor = vec4(color, alpha);
}`;

const SIGN_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUv;
uniform mat4 uVP;
out vec2 vUv;
void main() { vUv = aUv; gl_Position = uVP * vec4(aPos, 1.0); }`;
const SIGN_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uTex;
out vec4 fragColor;
void main() { vec4 c = texture(uTex, vUv); if (c.a < 0.05) discard; fragColor = c; }`;

const PARTICLE_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 aColor;
layout(location=2) in float aSize;
uniform mat4 uVP;
uniform float uDpr;
out vec4 vColor;
void main() {
  vColor = aColor;
  vec4 clip = uVP * vec4(aPos, 1.0);
  gl_Position = clip;
  gl_PointSize = clamp((aSize * 340.0 * uDpr) / max(clip.w, 1.0), 2.0, 96.0);
}`;
const PARTICLE_FS = `#version 300 es
precision mediump float;
in vec4 vColor;
out vec4 fragColor;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  fragColor = vec4(vColor.rgb, vColor.a * pow(1.0 - r2, 1.7));
}`;

const uniformMaps=new WeakMap();
function uniform(gl, program, name) {
  let locations=uniformMaps.get(program);
  if(!locations) {
    locations=new Map();
    uniformMaps.set(program,locations);
  }
  if(!locations.has(name))locations.set(name,gl.getUniformLocation(program,name));
  return locations.get(name);
}

function compileProgram(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  return prog;
}

function getMatKind(matName) {
  if (/^(tiles|ridge|coal|glaze|ash)$/.test(matName)) return 2;
  if (/^(lime|chalk|pearl)$/.test(matName)) return 3;
  if (/^(panorama|smoked|lakeglass)$/.test(matName)) return 14;
  if (/^auto[0-9]+$/.test(matName)) return 15;
  if (matName === 'glass_clear') return 10;
  if (matName === 'lagoon') return 11;
  if (matName === 'pavers') return 4;
  if (matName.startsWith('leaf')) return 6;
  if (matName.startsWith('distant')) return 8;
  if (/^(ebony|oak|teak|paper|silk|tea)$/.test(matName)) return 9;
  if (matName === 'porcelain') return 12;
  if (matName === 'asphalt') return 1;
  if (matName === 'tile_charcoal') return 2;
  if (matName === 'stucco_white') return 3;
  if (matName === 'plaza_stone' || matName === 'curb_stone') return 4;
  if (matName === 'taihu_water' || matName === 'water_blue') return 5;
  if (matName === 'lawn_green') return 13;
  if (matName.startsWith('foliage_')) return 6;
  if (matName === 'window_warm') return 7;
  return 0;
}

// Rounded aisle loops in site metres. A shared speed profile keeps the
// spacing stable when cars slow at the crossing or steer around a corner.
function lotRoute(left,top,right,bottom,r,crossing) {
  const legs=[right-left-2*r,bottom-top-2*r];
  const arc=Math.PI*r/2;
  const length=2*(legs[0]+legs[1])+4*arc;
  const starts=[[left+r,top],[right,top+r],[right-r,bottom],[left,bottom-r]];
  function sample(distance) {
    let d=distance%length;
    for(let i=0;i<4;i++){
      const n=legs[i%2],a=i*Math.PI/2;
      if(d<=n+arc || i===3){
        const turn=Math.max(0,d-n)/r;
        const u=Math.min(d,n)+r*Math.sin(turn),v=r*(1-Math.cos(turn));
        const x=starts[i][0]+u*Math.cos(a)-v*Math.sin(a);
        const z=starts[i][1]+u*Math.sin(a)+v*Math.cos(a);
        const bend=1-Math.min(1,Math.max(0,Math.min(d,n-d))/6);
        const slow=i===0?Math.max(0,1-Math.abs(x-crossing)/9):0;
        return {x,z,dx:Math.cos(a+turn),dz:Math.sin(a+turn),speed:4.25-1.85*bend-1.55*slow};
      }
      d-=n+arc;
    }
  }
  return {sample,length};
}

export class DigitalTwinScene {
  constructor(container, labelsLayer, engine, onSelectSensor) {
    this.container = container;
    this.labelsLayer = labelsLayer;
    this.engine = engine;
    this.onSelectSensor = onSelectSensor;

    this.xrayEnabled = false;
    this.lens = CAMERA_PRESETS.overview.lens;
    this.cutaway = false;
    this.pipesVisible = false;
    this.sensorsVisible = true;
    this.labelsVisible = true;
    this.isCustomModel = false;

    this.target = [...CAMERA_PRESETS.overview.target];
    this.camPos = [...CAMERA_PRESETS.overview.pos];
    this.syncSphericalFromPos();
    this.camTransition = null;

    this.isDragging = false;
    this.dragButton = 0;
    this.lastMouse = { x: 0, y: 0 };
    this.downMouse = { x: 0, y: 0 };

    this.elapsed = 0;
    this.lastTime = performance.now();
    this.meshes = [];
    this.glTextures = [];
    this.signBoards = [];
    this.projectedSensors = [];
    this.modelRootMat = mat4Identity();

    this.initWebGL();
    this.initRealSignageBoards();
    this.initDynamicData();
    this.initLabels();
    this.resize();
    this.bindEvents();
    this.initIndoorWalk();
    this.loadChunkedGzipGLB(
      ['./models/taihu_fire_twin.glb.gz.part0', './models/taihu_fire_twin.glb.gz.part1'],
      caseAsset('./models/taihu_fire_twin.glb?case=1'),
      false
    ).then(result => {
      const chip = document.getElementById('render-mode-chip');
      if (chip) chip.textContent = result ? '影像推建 · 非测绘' : '模型未加载';
    });
    this.loop();
  }

  syncSphericalFromPos() {
    const dx = this.camPos[0] - this.target[0];
    const dy = this.camPos[1] - this.target[1];
    const dz = this.camPos[2] - this.target[2];
    this.radius = Math.hypot(dx, dy, dz) || 55;
    this.theta = Math.atan2(dx, dz);
    this.phi = Math.acos(Math.max(-0.98, Math.min(0.98, dy / this.radius)));
  }

  updatePosFromSpherical() {
    this.phi = Math.max(0.002, Math.min(Math.PI * 0.73, this.phi));
    this.radius = Math.max(2.0, Math.min(820, this.radius));
    this.camPos[0] = this.target[0] + this.radius * Math.sin(this.phi) * Math.sin(this.theta);
    this.camPos[1] = Math.max(.68,this.target[1] + this.radius * Math.cos(this.phi));
    this.camPos[2] = this.target[2] + this.radius * Math.sin(this.phi) * Math.cos(this.theta);
  }

  createSolid1x1Tex(r, g, b, a) {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, a]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return t;
  }

  initWebGL() {
    this.canvas = document.createElement('canvas');
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.container.appendChild(this.canvas);

    const gl = this.canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;
    this.anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
    const modes=fmt=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES));
    this.sampleCount=modes(gl.RGBA8).filter(x=>x<=4&&modes(gl.DEPTH_COMPONENT24).includes(x)).sort((a,b)=>b-a)[0]||1;
    this.quality=localStorage.getItem('taihu-quality')||'auto';
    const mode=document.getElementById('quality');
    mode.value=this.quality;
    mode.onchange=()=>{
      this.quality=mode.value;
      localStorage.setItem('taihu-quality',mode.value);
      this.resize();
    };

    this.finalProg=compileProgram(gl,SKY_VS,FINAL_FS);
    this.skyProg = compileProgram(gl, SKY_VS, SKY_FS);
    this.shadowProg = compileProgram(gl, SHADOW_VS, SHADOW_FS);
    this.pbrProg = compileProgram(gl, PBR_VS, PBR_FS);
    this.signProg = compileProgram(gl, SIGN_VS, SIGN_FS);
    this.particleProg = compileProgram(gl, PARTICLE_VS, PARTICLE_FS);

    this.emptyVao = gl.createVertexArray();
    this.whiteTex = this.createSolid1x1Tex(255, 255, 255, 255);
    this.groundContact=this.whiteTex;
    this.flatNormalTex = this.createSolid1x1Tex(128, 128, 255, 255);
    this.blackTex = this.createSolid1x1Tex(0, 0, 0, 255);

    this.shadowSize = Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));
    this.shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, this.shadowSize, this.shadowSize, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    this.shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const lightView = mat4LookAt([-46,34,54], [0, 0, 0]);
    const lightProj = mat4Ortho(-46, 46, -34, 34, 4, 115);
    this.lightVP = mat4Multiply(lightProj, lightView);

    this.unitCube = this.createUnitBoxMesh();
    this.skyTexture = this.createSolid1x1Tex(144, 163, 189, 255);
    const panorama = new Image();
    panorama.onload = () => {
      this.gl.deleteTexture(this.skyTexture);
      this.skyTexture = this.uploadGLTexture(panorama);
      this.lastReflection = null;
    };
    panorama.src = caseAsset('./models/taihu_dusk.jpg');
    this.mirrorFbo = gl.createFramebuffer();
    this.mirrorTexture = gl.createTexture();
    this.mirrorDepth = gl.createRenderbuffer();

    this.maxParticles = 650;
    this.particleData = new Float32Array(this.maxParticles * 8);
    this.particleVao = gl.createVertexArray();
    gl.bindVertexArray(this.particleVao);
    this.particleBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.particleBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.particleData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 28);
    gl.bindVertexArray(null);
  }

  uploadGLTexture(bitmap, sampler = {}) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    const ext=this.anisotropy;
    if(ext) gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, sampler.wrapS || gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, sampler.wrapT || gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  uploadMeshToGPU(m) {
    const gl = this.gl;
    // Slight irregularity for linked crown shells. Coincident vertices use
    // the same offset so the silhouette stays closed in both shadow passes.
    if (!this.isCustomModel && m.instances && /^leaf[0-9]/.test(m.matName)){
      const v=m.positions;
      for(let i=0;i<v.length;i+=3){
        const k=v[i]*12.73+v[i+1]*25.51+v[i+2]*8.09;
        const amp=m.name.startsWith('10')?.024:.058;
        v[i]+=amp*Math.sin(k);
        v[i+1]+=amp*Math.sin(k*1.2);
        v[i+2]+=amp*Math.cos(k*.87);
      }
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const pBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    gl.bufferData(gl.ARRAY_BUFFER, m.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const nBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nBuf);
    gl.bufferData(gl.ARRAY_BUFFER, m.normals, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    const uBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uBuf);
    gl.bufferData(gl.ARRAY_BUFFER, m.uvs || new Float32Array((m.positions.length / 3) * 2), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);

    if (m.instances) {
      // Reserve one extra transform per vehicle finish. The static batch
      // stays cached and the shadow pass sees only parked vehicles.
      const fleet=!this.isCustomModel && /^Fleet([0-5])_/.exec(m.name);
      if(fleet)m.driver=this.lotCars[Number(fleet[1])];
      const transforms = new Float32Array((m.instances.length+(m.driver?1:0))*16);
      m.instances.forEach((matrix,i) => transforms.set(matrix, i*16));
      m.transformBuffer=gl.createBuffer();
      m.transforms=transforms;
      gl.bindBuffer(gl.ARRAY_BUFFER,m.transformBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, transforms, gl.DYNAMIC_DRAW);
      for (let i=0; i<4; i++) {
        gl.enableVertexAttribArray(3+i);
        gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,64,16*i);
        gl.vertexAttribDivisor(3+i,1);
      }
    }
    let indexType = null;
    let count = m.positions.length / 3;
    if (m.indices) {
      const iBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
      count = m.indices.length;
      indexType = m.indices instanceof Uint32Array ? gl.UNSIGNED_INT : m.indices instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.UNSIGNED_SHORT;
    }

    gl.bindVertexArray(null);
    return {
      ...m,
      vao,
      count,
      indexType,
      matKind: getMatKind(m.matName)
    };
  }

  // A compact contact map anchors the linked trees and parked vehicles.
  // One stamp per instance, independent of the number of material slots.
  bakeContactMap(meshes) {
    const c=document.createElement('canvas');
    c.width=c.height=2048;
    const g=c.getContext('2d');
    g.fillStyle='white';g.fillRect(0,0,2048,2048);
    const seen=new Set();
    for(const m of meshes){
      if(!m.instances)continue;
      const kind=m.name.split('_')[0];
      if(seen.has(kind))continue;
      seen.add(kind);
      const truck=kind.startsWith('Haul'),car=kind.startsWith('Fleet');
      for(const a of m.instances){
        const x=(a[12]+384)*4,z=(a[14]+80)*4;
        g.save();
        g.translate(x,z);
        g.rotate(Math.atan2(a[2],a[0]));
        g.fillStyle=car||truck?'#292b2c':'#717575';
        g.shadowColor='#161a1d';
        g.shadowBlur=car||truck?3.4:6;
        if(car||truck){
          const w=truck?4.7:3.57,h=truck?25:8.36;
          g.fillRect(-w,-h,2*w,2*h);
        } else {
          const r=(kind.startsWith('08')?3.6:1.8)*Math.hypot(a[0],a[2]);
          g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
        }
        g.restore();
      }
    }
    const gl=this.gl;
    this.groundContact=this.uploadGLTexture(c,{wrapS:gl.CLAMP_TO_EDGE,wrapT:gl.CLAMP_TO_EDGE});
  }

  async loadGLBArrayBuffer(arrayBuffer, normalizeAndCenter = true, label = 'custom.glb') {
    const parsed = await parseGLBFull(arrayBuffer);

    // Upload embedded PBR textures
    this.glTextures = parsed.textures.map((tDef) => {
      const bmp = tDef.source !== undefined ? parsed.images[tDef.source] : null;
      if (!bmp) return null;
      const samp = tDef.sampler !== undefined ? parsed.samplers[tDef.sampler] : {};
      return this.uploadGLTexture(bmp, samp);
    });

    for(const bmp of parsed.images)bmp?.close();

    // Normalize bounding box for user-imported GLB (Hunyuan3D / Tripo3D / Meshy / Blender)
    let rootMat = mat4Identity();
    if (normalizeAndCenter && parsed.meshes.length > 0) {
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (const m of parsed.meshes) {
        const wm = m.worldMatrix;
        for (let i = 0; i < m.positions.length; i += 3) {
          const [wx, wy, wz] = mat4TransformPoint(wm, m.positions[i], m.positions[i + 1], m.positions[i + 2]);
          if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
          if (wy < minY) minY = wy; if (wy > maxY) maxY = wy;
          if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
        }
      }
      const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.001);
      const scale = 30.0 / span;
      const cx = (minX + maxX) * 0.5;
      const cz = (minZ + maxZ) * 0.5;
      rootMat = mat4TranslateScale(-cx * scale, -minY * scale, -cz * scale, scale, scale, scale);
    }

    this.modelRootMat = rootMat;
    this.isCustomModel = normalizeAndCenter;
    if(normalizeAndCenter){
      this.walking=false;
      this.walkBox.hidden=true;
      document.getElementById('compare').hidden=true;
      document.getElementById('btn-open-gallery').disabled=true;
    }
    if(!normalizeAndCenter)this.bakeContactMap(parsed.meshes);
    this.meshes = parsed.meshes.map((m) => this.uploadMeshToGPU(m));
    this.movingParts=this.meshes.filter(m=>m.driver);
    for (const mesh of this.meshes) {
      const vehicle = /^Traffic(\d+)_/.exec(mesh.name);
      if (vehicle && !normalizeAndCenter) mesh.car = this.highwayCars[Number(vehicle[1])];
    }
    this.shadowDirty = true;
    this.lastReflection = null;

    if (normalizeAndCenter) {
      this.flyTo([-24, 16, 28], [0, 4.5, 0], 0.9);
    }

    const texCount = this.glTextures.filter(Boolean).length;
    return { meshCount: this.meshes.length, texCount, label };
  }

  async loadGLBFromUrl(url, normalizeAndCenter = false) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await this.loadGLBArrayBuffer(await resp.arrayBuffer(), normalizeAndCenter, url);
    } catch (err) {
      console.error('Failed to load GLB model:', err);
      return null;
    }
  }

  async loadChunkedGzipGLB(partUrls, fallbackUrl, normalizeAndCenter = false) {
    const chip = document.getElementById('render-mode-chip');
    const setStatus = (text) => { if (chip) chip.textContent = text; };
    try {
      if (typeof DecompressionStream !== 'function') {
        throw new Error('DecompressionStream unavailable');
      }
      const loaded = new Array(partUrls.length).fill(0);
      const totals = new Array(partUrls.length).fill(0);
      const updateProgress = () => {
        const sumLoaded = loaded.reduce((a, b) => a + b, 0);
        const sumTotal = totals.reduce((a, b) => a + b, 0);
        if (sumTotal > 0) {
          const pct = Math.min(99, Math.round((sumLoaded / sumTotal) * 100));
          setStatus(`正在加载三维模型 ${pct}%…`);
        } else {
          setStatus(`正在加载三维模型 ${(sumLoaded / 1048576).toFixed(1)} MB…`);
        }
      };

      const partBuffers = await Promise.all(
        partUrls.map(async (url, idx) => {
          const resp = await fetch(caseAsset(url));
          if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
          const cl = Number(resp.headers.get('content-length') || 0);
          if (cl > 0) totals[idx] = cl;
          if (!resp.body || !resp.body.getReader) {
            const ab = await resp.arrayBuffer();
            loaded[idx] = ab.byteLength;
            totals[idx] = totals[idx] || ab.byteLength;
            updateProgress();
            return new Uint8Array(ab);
          }
          const reader = resp.body.getReader();
          const chunks = [];
          let bytes = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            bytes += value.byteLength;
            loaded[idx] = bytes;
            updateProgress();
          }
          const merged = new Uint8Array(bytes);
          let off = 0;
          for (const c of chunks) { merged.set(c, off); off += c.byteLength; }
          return merged;
        })
      );

      setStatus('正在解压三维模型…');
      const gzBlob = new Blob(partBuffers);
      const ds = new DecompressionStream('gzip');
      const decompressedResp = new Response(gzBlob.stream().pipeThrough(ds));
      const arrayBuffer = await decompressedResp.arrayBuffer();
      setStatus('正在构建三维场景…');
      return await this.loadGLBArrayBuffer(arrayBuffer, normalizeAndCenter, 'taihu_fire_twin.glb');
    } catch (err) {
      console.warn('Chunked gzip GLB load failed, falling back to direct GLB:', err);
      return await this.loadGLBFromUrl(fallbackUrl, normalizeAndCenter);
    }
  }

  createSignTexture(text, subtext, bg, fg, borderCol, w = 512, h = 160, vertical = false) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    if (borderCol) { ctx.strokeStyle = borderCol; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12); }
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (vertical) {
      ctx.font = `bold ${Math.round(w * 0.56)}px "PingFang SC", "Noto Sans SC", serif`;
      const chars = [...text]; const step = (h - 40) / chars.length;
      chars.forEach((ch, i) => ctx.fillText(ch, w * 0.5, 24 + step * (i + 0.5)));
    } else if (subtext) {
      ctx.font = `bold ${Math.round(h * 0.36)}px "PingFang SC", "Noto Sans SC", sans-serif`;
      ctx.fillText(text, w * 0.5, h * 0.38);
      ctx.font = `500 ${Math.round(h * 0.21)}px "PingFang SC", "Noto Sans SC", sans-serif`;
      ctx.globalAlpha = 0.88; ctx.fillText(subtext, w * 0.5, h * 0.74);
    } else {
      ctx.font = `bold ${Math.round(h * 0.52)}px "PingFang SC", "Noto Sans SC", serif`;
      ctx.fillText(text, w * 0.5, h * 0.52);
    }
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  addSignQuad(cx, cy, cz, w, h, tex, facing = '+z') {
    const gl = this.gl;
    const hw = w * 0.5, hh = h * 0.5;
    const verts = facing === '+z'
      ? new Float32Array([cx-hw,cy+hh,cz,0,0, cx+hw,cy+hh,cz,1,0, cx+hw,cy-hh,cz,1,1, cx-hw,cy+hh,cz,0,0, cx+hw,cy-hh,cz,1,1, cx-hw,cy-hh,cz,0,1])
      : new Float32Array([cx,cy+hh,cz-hw,0,0, cx,cy+hh,cz+hw,1,0, cx,cy-hh,cz+hw,1,1, cx,cy+hh,cz-hw,0,0, cx,cy-hh,cz+hw,1,1, cx,cy-hh,cz-hw,0,1]);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindVertexArray(null);
    this.signBoards.push({ vao, tex });
  }

  initRealSignageBoards() {
    // Signs are geometry in the exported GLB.
    this.signBoards = [];
  }

  createUnitBoxMesh() {
    const p = [
      -0.5,-0.5, 0.5,  0.5,-0.5, 0.5,  0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
       0.5,-0.5,-0.5, -0.5,-0.5,-0.5, -0.5, 0.5,-0.5,  0.5, 0.5,-0.5,
       0.5,-0.5, 0.5,  0.5,-0.5,-0.5,  0.5, 0.5,-0.5,  0.5, 0.5, 0.5,
      -0.5,-0.5,-0.5, -0.5,-0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5,-0.5,
      -0.5, 0.5, 0.5,  0.5, 0.5, 0.5,  0.5, 0.5,-0.5, -0.5, 0.5,-0.5,
      -0.5,-0.5,-0.5,  0.5,-0.5,-0.5,  0.5,-0.5, 0.5, -0.5,-0.5, 0.5
    ];
    const n = [
      0,0,1, 0,0,1, 0,0,1, 0,0,1,  0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
      1,0,0, 1,0,0, 1,0,0, 1,0,0, -1,0,0, -1,0,0, -1,0,0, -1,0,0,
      0,1,0, 0,1,0, 0,1,0, 0,1,0,  0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0
    ];
    const idx = [];
    for (let f = 0; f < 6; f++) { const b = f * 4; idx.push(b, b+1, b+2, b, b+2, b+3); }
    return this.uploadMeshToGPU({
      name: 'dyn_box', matName: 'dyn', worldMatrix: mat4Identity(),
      positions: new Float32Array(p), normals: new Float32Array(n), indices: new Uint16Array(idx),
      baseColor: [0.9, 0.9, 0.95, 1], metallic: 0.4, roughness: 0.3, emissive: [0,0,0], transparent: false,
      baseColorTexIdx: -1, metalRoughTexIdx: -1, normalTexIdx: -1, emissiveTexIdx: -1
    });
  }

  initDynamicData() {
    this.pumpFlow=new PumpFlow(this.gl,compileProgram,site.pipes);
    this.pumpHud=document.getElementById('pump-hud');
    this.pumpSwitch=document.getElementById('pump-switch');
    this.pumpTags=['消火栓','喷淋','稳压'].map((text,i)=>{
      const el=document.createElement('div');
      el.className='pump-branch';
      el.innerHTML='<i></i>'+text+'<span></span>';
      el.hidden=true;
      this.labelsLayer.appendChild(el);
      return el;
    });
    this.pumpSwitch.onclick=()=>{
      if(this.pumpSection){
        this.setCameraPreset('water',false);
        // Keep both water levels and the façade visible above the toolbar.
        this.flyTo([-66.5,6.62,11.46],[-59,3.84,-7.45],.95);
        Object.assign(this.camTransition,{startLens:this.lens,endLens:Math.min(23,45*this.height/this.width)});
      }else this.setCameraPreset('water');
    };
    this.highwayCars=Array.from({length:8},(_,i)=>({
      start:-273+78*i,dir:i%2?-1:1,speed:19+3*(i%3),offset:0,lane:4+3.8*(Math.floor(i/2)%3)
    }));
    this.trafficPositions = new Float32Array(16);
    const east=lotRoute(-34.3,66.8,25.3,102.1,6.4,-20);
    const west=lotRoute(-123,304.2,-99,324.4,5,-111);
    this.lotPositions=new Float32Array(24);
    this.lotCars=[east,east,east,east,west,west].map((route,i)=>({
      route,distance:route.length*(i<4 ? .07+i*.25 : .12+(i-4)*.5),matrix:mat4Identity()
    }));
    this.fireParticles = Array.from({ length: 75 }, () => ({ x: (Math.random()-0.5)*1.5, y: Math.random()*2.8, z: (Math.random()-0.5)*1.5, vy: 1.9+Math.random()*2.2, size: 0.78+Math.random()*0.75 }));
    this.sprayParticles = Array.from({ length: 180 }, () => ({ x: (Math.random()-0.5)*2.6, y: Math.random()*4.4, z: (Math.random()-0.5)*2.6, vy: 4.2+Math.random()*2.0 }));
  }

  initLabels() {
    this.towerBadgeEls = TOWER_BADGES.map((tb) => {
      const el=document.createElement('button');
      const sensor=this.engine.sensors.find(s=>s.id===tb.sensorId);
      el.className='tower-badge '+sensor.category;
      el.dataset.id=sensor.id;
      el.title=sensor.code+' · '+sensor.zone+' · '+sensor.name;
      el.innerHTML='<b>'+tb.num+'</b>'+tb.label;
      const line=document.createElement('div');
      line.className='badge-leader '+sensor.category;
      this.labelsLayer.prepend(line);
      el.addEventListener('click', (e) => { e.stopPropagation(); this.focusOnSensor(tb.sensorId); this.onSelectSensor(tb.sensorId); });
      this.labelsLayer.appendChild(el);
      return { ...tb,el,line,sensor };
    });
    this.sensorLabels = new Map();
    this.engine.sensors.forEach((s) => {
      const el = document.createElement('div');
      el.className = `spatial-label ${s.category}`;
      el.innerHTML = `<span class="lbl-title">${s.name}</span><span class="lbl-val">${s.value}${s.unit}</span>`;
      el.addEventListener('click', (e) => { e.stopPropagation(); this.focusOnSensor(s.id); this.onSelectSensor(s.id); });
      this.labelsLayer.appendChild(el);
      this.sensorLabels.set(s.id, { el, valEl: el.querySelector('.lbl-val') });
    });
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const gl=this.gl;
    const maxSize=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    const budget=this.quality==='eco'?2600000:10000000;
    this.dpr=Math.min(window.devicePixelRatio||1,Math.sqrt(budget/(w*h)),maxSize/w,maxSize/h);
    this.width=w;this.height=h;
    const W=this.canvas.width=Math.max(1,Math.round(w*this.dpr));
    const H=this.canvas.height=Math.max(1,Math.round(h*this.dpr));
    releaseFrame(gl,this.fullFrame);
    releaseFrame(gl,this.previewFrame);
    this.fullFrame=allocateFrame(gl,W,H,this.quality==='eco'?1:this.sampleCount);
    this.previewFrame=null;
    if(this.quality==='auto' && (W*H>1650000 || this.fullFrame.samples>1)){
      const k=Math.min(1,Math.sqrt(1650000/(W*H)));
      this.previewFrame=allocateFrame(gl,Math.round(W*k),Math.round(H*k));
    }
    this.frame=this.fullFrame;
    document.getElementById('quality').title=W+' × '+H+'  ·  '+this.fullFrame.samples+'× MSAA';
    this.mirrorW=Math.min(1920,Math.ceil(W*.69),Math.max(1,Math.floor(1920*w/h)));
    this.mirrorH = Math.ceil(this.mirrorW*h/w);
    gl.bindTexture(gl.TEXTURE_2D, this.mirrorTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,this.mirrorW,this.mirrorH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindRenderbuffer(gl.RENDERBUFFER,this.mirrorDepth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,this.mirrorW,this.mirrorH);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.mirrorFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.mirrorTexture,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.mirrorDepth);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    this.lastReflection=null;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  initIndoorWalk() {
    const box=this.walkBox=document.getElementById('indoor-walk');
    const slider=this.walkSlider=document.getElementById('walk-track');
    const move=()=>{
      const upstairs=this.preset==='upper';
      const a=-1.14+Number(slider.value)/1000*(upstairs?1.72:.88);
      // Follow the open aisle between the service counter and the tables.
      const r=upstairs?23.87:30.87;
      const y=upstairs?6.76:2.10;
      this.camTransition=null;
      this.walking=true;
      this.camPos=[r*Math.sin(a),y,r*Math.cos(a)];
      this.lookYaw=a+this.walkDirection*(Math.PI/2+(upstairs ? .24 : .135));
      this.lookPitch=upstairs?-.035:.065;
      this.lens=20;
      this.lookFromEye();
    };
    slider.oninput=move;
    box.querySelector('#walk-floor').onclick=()=>this.setCameraPreset(this.preset==='hall'?'upper':'hall');
    box.querySelector('#walk-direction').onclick=()=>{this.walkDirection*=-1;move();};
  }
  lookFromEye() {
    const [x,y,z]=this.camPos;
    const h=6*Math.cos(this.lookPitch);
    this.target=[x+h*Math.sin(this.lookYaw),y+6*Math.sin(this.lookPitch),z+h*Math.cos(this.lookYaw)];
    this.syncSphericalFromPos();
  }
  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true; this.dragButton = e.button;
      this.lastMouse = { x: e.clientX, y: e.clientY }; this.downMouse = { x: e.clientX, y: e.clientY };
      this.camTransition = null;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x, dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      if(this.walking){
        this.lookYaw+=dx*.005;
        this.lookPitch=Math.min(1.25,Math.max(-1.25,this.lookPitch+dy*.005));
        this.lookFromEye();
        return;
      }
      if (this.dragButton === 2 || e.shiftKey) {
        const panScale = this.radius * 0.0014;
        const sinT = Math.sin(this.theta), cosT = Math.cos(this.theta);
        this.target[0] -= cosT * dx * panScale + sinT * dy * panScale;
        this.target[2] += sinT * dx * panScale - cosT * dy * panScale;
      } else {
        this.theta -= dx * 0.006; this.phi -= dy * 0.005;
      }
      this.updatePosFromSpherical();
    });
    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (Math.hypot(e.clientX - this.downMouse.x, e.clientY - this.downMouse.y) < 6) {
        const rect = this.canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        for (const p of this.projectedSensors) {
          if (Math.hypot(p.sx - mx, p.sy - my) < 26) { this.focusOnSensor(p.id); this.onSelectSensor(p.id); break; }
        }
      }
    });
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault(); this.camTransition = null;
      if(this.walking){
        this.lens=Math.min(46,Math.max(16,this.lens*Math.exp(-e.deltaY*.001)));
        return;
      }
      this.radius *= 1 + e.deltaY * 0.001;
      this.updatePosFromSpherical();
    }, { passive: false });
  }

  flyTo(posArr, targetArr, duration = 0.95) {
    this.camTransition = { startPos: [...this.camPos], endPos: [...posArr], startTarget: [...this.target], endTarget: [...targetArr], progress: 0, duration };
  }
  setCameraPreset(key,section=true) {
    const cut=key==='water' && section && !this.isCustomModel && document.getElementById('compare').hidden;
    const clear=document.getElementById('app').classList.contains('immersive-mode');
    const lens=clear?Math.min(28,43*this.height/this.width):Math.min(22,Math.max(16,42*(this.width-690)/this.width),39*this.height/this.width);
    const p=cut ? {
      pos:[-75.6,12.15,1.3],target:[-59,this.engine.activeScenario?4.34:3.02,-7.75],
      lens:this.engine.activeScenario?lens*.86:lens
    } : CAMERA_PRESETS[key];
    if(!p) return;
    this.preset=key;
    this.pumpSection=cut;
    this.pumpSwitch.textContent=cut?'查看外观':'泵房剖面';
    this.walking=false;
    this.walkDirection=1;
    this.walkBox.hidden=!['hall','upper'].includes(key)||!!this.engine.activeScenario||this.isCustomModel;
    this.walkSlider.value=key==='hall'?227:611;
    document.getElementById('walk-level').textContent=key==='hall'?'一层巡检':'二层巡检';
    this.cutaway=key==='cut';
    this.lastReflection=null;
    this.shadowDirty=true;
    this.flyTo(p.pos,p.target,1);
    Object.assign(this.camTransition,{startLens:this.lens,endLens:p.lens});
    document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===key));
    const select=document.querySelector('#view-select');
    if(select) select.value=key;
  }
  focusOnSensor(id) {
    const device=site.devices[id];
    if(device) this.setCameraPreset(device.view);
  }
  hidden(m) {
    if(this.waterFX && /^(rt_(tank|water)|cistern_(glass|water))/.test(m.name))return true;
    if(this.pumpCut && /^(ph_(?!pad)|03 · 消防泵站_(edge|skirt|whiteLED|消|glass))/.test(m.name))return true;
    return !this.isCustomModel && this.cutaway && /^(Roof_|Floor2_)/.test(m.name);
  }
  setXray(enabled) { this.xrayEnabled = enabled; }
  setPipesVisible(visible) { this.pipesVisible = visible; this.shadowDirty = true; }
  setSensorsVisible(visible) { this.sensorsVisible = visible; this.pinOverview=visible; }
  setLabelsVisible(visible) { this.projectedSensors = []; this.labelsVisible = visible; this.labelsLayer.style.display = visible ? 'block' : 'none'; }

  projectPoint(vp, pt) {
    const x = pt[0], y = pt[1], z = pt[2];
    const cx = vp[0]*x + vp[4]*y + vp[8]*z + vp[12];
    const cy = vp[1]*x + vp[5]*y + vp[9]*z + vp[13];
    const cz = vp[2]*x + vp[6]*y + vp[10]*z + vp[14];
    const cw = vp[3]*x + vp[7]*y + vp[11]*z + vp[15];
    if (cw <= 0.1) return null;
    const ndcX = cx / cw, ndcY = cy / cw, ndcZ = cz / cw;
    if (ndcZ < -1 || ndcZ > 1) return null;
    return { sx: (ndcX * 0.5 + 0.5) * this.width, sy: (-ndcY * 0.5 + 0.5) * this.height };
  }

  updatePumpMode(comparing){
    const e=this.engine,ws=e.waterState;
    const focus=!this.isCustomModel && !comparing && (this.preset==='water'||this.preset==='tank');
    const cut=focus && this.pumpSection;
    const nearby=this.radius<32 && Math.hypot(this.target[0]+59,this.target[2]+8)<8;
    const fx=!this.isCustomModel && !comparing && (focus||nearby||this.pipesVisible);
    if(this.pumpCut!==cut||this.waterFX!==fx){
      this.shadowDirty=true;this.lastReflection=null;
      this.pumpCut=cut;this.waterFX=fx;
    }
    if(this.pumpHud.hidden===focus)this.pumpHud.hidden=!focus;
    if(!cut)for(const el of this.pumpTags)if(!el.hidden)el.hidden=true;
    if(!focus)return;
    const low=e.activeScenario?.id==='water-drop';
    const status=low?'模拟失压':ws.flowRate>.05?'模拟供水':'稳压待命';
    const values=[status,ws.hydrantPressure.toFixed(2),ws.sprinklerPressure.toFixed(2),ws.flowRate.toFixed(1)];
    const key=values.join('/')+e.pumps.map(p=>p.status).join();
    if(key===this.pumpKey)return;
    this.pumpTags.forEach((el,i)=>{
      const p=e.pumps[i];
      el.querySelector('span').textContent=p.rpm>0?'运行':'待命';
      el.classList.toggle('running',p.rpm>0);
    });
    this.pumpKey=key;
    this.pumpHud.classList.toggle('low',low);
    ['state','hyd','spr','flow'].forEach((id,i)=>document.getElementById('pump-'+id).textContent=values[i]);
  }

  // Test the mesh-local glTF bounds against all six clip planes.
  outsideView(mesh,vp) {
    const {min,max}=mesh.bounds || {};
    if(!min || !max || mesh.instances || mesh.car || this.isCustomModel)return false;
    const m=mat4Multiply(vp,mesh.worldMatrix);
    for(let i=0;i<3;i++)for(let sign=-1;sign<=1;sign+=2){
      let d=m[15]+sign*m[12+i];
      for(let j=0;j<3;j++){
        const a=m[j*4+3]+sign*m[j*4+i];
        d+=a*(a>0?max[j]:min[j]);
      }
      if(d<-.001)return true;
    }
    return false;
  }

  filterInstances(vp) {
    const gl=this.gl;
    const leafRange=Math.min(395,this.frame.w*this.lens/335);
    for(const m of this.meshes){
      if (!m.instances) {m.culled=vp && this.outsideView(m,vp);continue;}
      const fine=m.matName.startsWith('leafFine');
      let count=0;
      for(const a of m.instances){
        // The underlying broadleaf canopy is always present.
        if(fine && (!vp || (a[12]-this.camPos[0])**2+(a[14]-this.camPos[2])**2+this.camPos[1]**2>leafRange**2))continue;
        if(vp){
          const x=a[12],y=a[13]+2,z=a[14];
          const w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
          const dx=vp[0]*x+vp[4]*y+vp[8]*z+vp[12];
          const dy=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
          const pad=9*Math.max(1,this.lens/12);
          if(w < -10 || Math.abs(dx)>w+pad || Math.abs(dy)>w+pad) continue;
        }
        m.transforms.set(a,count++*16);
      }
      m.visibleCount=count;
      if(m.driver)m.parkedCount=count;
      gl.bindBuffer(gl.ARRAY_BUFFER,m.transformBuffer);
      if(count) gl.bufferSubData(gl.ARRAY_BUFFER,0,m.transforms,0,count*16);
    }
  }

  updateLotTraffic(dt) {
    if(this.isCustomModel)return;
    const gl=this.gl;
    this.lotCars.forEach((car,i)=>{
      const {route,matrix:m}=car;
      const {x,z,dx,dz,speed}=route.sample(car.distance);
      car.distance=(car.distance+dt*speed)%route.length;
      m[0]=dz;m[2]=-dx;m[8]=dx;m[10]=dz;
      m[12]=x;m[13]=.035;m[14]=z;
      this.lotPositions.set([x,z,dx,dz],4*i);
    });
    for(const m of this.movingParts){
      gl.bindBuffer(gl.ARRAY_BUFFER,m.transformBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER,m.parkedCount*64,m.driver.matrix);
      m.visibleCount=m.parkedCount+1;
    }
  }

  drawPBRMesh(mesh, modelMat, isAlarm) {
    if(mesh.visibleCount===0)return;
    const gl = this.gl, p = this.pbrProg;
    gl.uniformMatrix4fv(uniform(gl,p, 'uModel'), false, modelMat);

    let emissive = mesh.emissive;
    if (mesh.name.startsWith('pipes_') && this.engine.waterState.pipeBoost) {
      emissive = mesh.matName === 'fire_red' || mesh.matName === 'fire_red_glow' ? [1.25, 0.14, 0.16] : [0.0, 0.55, 0.95];
    }
    if (mesh.name === 'ft_lightB') {
      const p = 0.55 + 0.95 * (0.5 + 0.5 * Math.sin(this.elapsed * 11.0));
      emissive = [0.15 * p, 0.65 * p, 2.4 * p];
    } else if (mesh.name === 'ft_lightR') {
      const p = 0.55 + 0.95 * (0.5 - 0.5 * Math.sin(this.elapsed * 11.0));
      emissive = [2.4 * p, 0.14 * p, 0.18 * p];
    } else if (mesh.name === 'ev_thermal_ring') {
      const pulse = 0.75 + 0.45 * Math.sin(this.elapsed * 6.0);
      const isEvAlarm = this.engine.activeScenario && this.engine.activeScenario.id === 'ev-thermal';
      emissive = isEvAlarm ? [2.8 * pulse, 0.35 * pulse, 0.12 * pulse] : [1.2 * pulse, 0.52 * pulse, 0.12 * pulse];
    }
    if (mesh.name.startsWith('towers__red_led') && isAlarm) {
      const pulse = 0.6 + 0.4 * Math.sin(this.elapsed * 12.0);
      emissive = [1.8 * pulse, 0.15 * pulse, 0.25 * pulse];
    }

    const baseTex = mesh.baseColorTexIdx >= 0 ? this.glTextures[mesh.baseColorTexIdx] : null;
    const normTex = mesh.normalTexIdx >= 0 ? this.glTextures[mesh.normalTexIdx] : null;
    const mrTex = mesh.metalRoughTexIdx >= 0 ? this.glTextures[mesh.metalRoughTexIdx] : null;
    const emTex = mesh.emissiveTexIdx >= 0 ? this.glTextures[mesh.emissiveTexIdx] : null;

    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, baseTex || this.whiteTex);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, normTex || this.flatNormalTex);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, mrTex || this.whiteTex);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, emTex || this.blackTex);

    gl.uniform1f(uniform(gl,p, 'uHasBaseTex'), baseTex ? 1.0 : 0.0);
    gl.uniform1f(uniform(gl,p, 'uHasNormalTex'), normTex ? 1.0 : 0.0);
    gl.uniform1f(uniform(gl,p, 'uHasMRTex'), mrTex ? 1.0 : 0.0);
    gl.uniform1f(uniform(gl,p, 'uHasEmissiveTex'), emTex ? 1.0 : 0.0);

    gl.uniform4fv(uniform(gl,p, 'uBaseColor'), mesh.baseColor);
    gl.uniform1f(uniform(gl,p, 'uMetallic'), mesh.metallic);
    gl.uniform1f(uniform(gl,p, 'uRoughness'), mesh.roughness);
    gl.uniform3fv(uniform(gl,p, 'uEmissive'), emissive);
    gl.uniform1i(uniform(gl,p, 'uMatKind'), mesh.matKind);
    if(this.pumpCut)gl.uniform1i(uniform(gl,p,'uPumpFrame'),mesh.name.startsWith('03 · 消防泵站_'));

    gl.uniform1i(uniform(gl,p, 'uInstanced'), !!mesh.instances);
    gl.bindVertexArray(mesh.vao);
    if (mesh.instances && mesh.indexType !== null) {
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, mesh.indexType, 0, mesh.visibleCount ?? mesh.instances.length);
    } else if (mesh.indexType !== null) {
      gl.drawElements(gl.TRIANGLES, mesh.count, mesh.indexType, 0);
    } else {
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }
  }

  buildDynamicParticles(dt, isAlarm, sc) {
    let idx = 0;
    const pushP = (x, y, z, r, g, b, a, size) => {
      if (idx >= this.maxParticles) return;
      const o = idx * 8;
      this.particleData[o]=x; this.particleData[o+1]=y; this.particleData[o+2]=z;
      this.particleData[o+3]=r; this.particleData[o+4]=g; this.particleData[o+5]=b; this.particleData[o+6]=a;
      this.particleData[o+7]=size; idx++;
    };
    if (sc && sc.firePos && !this.isCustomModel) {
      const [fx, fy, fz] = this.isCustomModel ? [0, 2.5, 0] : sc.firePos;
      if (sc.id === 'ev-thermal' && !this.isCustomModel) {
        // Glowing Crimson Concentric Thermal Radar Rings under Solar EV Canopy Ceiling!
        for (let ring = 0; ring < 3; ring++) {
          const rad = (ring === 0 ? 0.78 : ring === 1 ? 1.42 : 2.08) + 0.14 * Math.sin(this.elapsed * 5.0 - ring * 1.4);
          for (let k = 0; k < 32; k++) {
            const ang = (k / 32) * Math.PI * 2 + this.elapsed * (ring % 2 === 0 ? 0.65 : -0.45);
            pushP(fx + Math.cos(ang) * rad, 4.05 - ring * 0.12, fz + Math.sin(ang) * rad, 1.0, 0.24, 0.08, 0.96, 0.54);
          }
        }
        // 4-Nozzle Conical Mist Sprinkler Curtain along Solar EV Canopy!
        const nozzles=[-4.2,-1.4,1.4,4.2].map(dx=>[fx+dx,4.22,fz]);
        this.sprayParticles.forEach((wp, i) => {
          wp.y -= wp.vy * dt * 0.82;
          if (wp.y < 0.1) { wp.y = 3.55; wp.x = (Math.random() - 0.5) * 1.8; wp.z = (Math.random() - 0.5) * 1.8; }
          const nz = nozzles[i % nozzles.length];
          const spread = (3.55 - wp.y) / 3.55;
          pushP(nz[0] + wp.x * spread * 1.15, 0.65 + wp.y, nz[2] + wp.z * spread * 1.15, 0.72, 0.94, 1.0, 0.82 * (0.45 + 0.55 * (1 - spread)), .12+spread*.11);
        });
      } else {
        this.fireParticles.forEach((fp) => {
          fp.y += fp.vy * dt;
          if (fp.y > 2.8) { fp.y = 0.05; fp.x = (Math.random()-0.5)*1.5; fp.z = (Math.random()-0.5)*1.5; }
          const life = 1 - fp.y / 2.8;
          pushP(fx + fp.x, fy + fp.y, fz + fp.z, 1., .19+life*.48, .042, .71*life, fp.size*(.24+.78*life));
        });
        if (sc.sprinklerActive && this.engine.completedSteps.length >= 4) {
          this.sprayParticles.forEach((wp) => {
            wp.y -= wp.vy * dt;
            if (wp.y < 0) { wp.y = 2.9; wp.x = (Math.random()-0.5)*2.5; wp.z = (Math.random()-0.5)*2.5; }
            pushP(fx + wp.x, fy + wp.y, fz + wp.z, 0.45, 0.86, 1., .59, .112);
          });
        }
      }
    }
    return idx;
  }

  updateOverlayLabels(vp) {
    if (!this.labelsVisible || this.canvas.style.display === 'none') return;
    this.projectedSensors = [];
    const immersive = document.getElementById('app').classList.contains('immersive-mode');
    const sidePad = !immersive && this.width > 1180 ? 378 : 24;
    if(this.pumpCut) {
      let last=-Infinity;
      // Suppress overlapping tags when orbiting along the axis of the pump bank.
      for(let i=2;i>=0;i--){
        const el=this.pumpTags[i];
        const p=this.projectPoint(vp,[-62,.53,-2.4-i*2.4]);
        const show=this.sensorsVisible && !this.camTransition && p && Math.abs(p.sx-last)>64 &&
          p.sx>sidePad+33 && p.sx<this.width-sidePad-33 && p.sy<this.height-125 && p.sy>140;
        el.hidden=!show;
        if(show){
          last=p.sx;
          el.style.left=p.sx+'px';el.style.top=(p.sy+24)+'px';
        }
      }
    }
    const used=[];
    const overview=this.preset==='site'||this.preset==='cut';
    const enabled=this.sensorsVisible && !this.isCustomModel &&
      (overview || this.pinOverview || !immersive) && this.radius>=25 &&
      !this.engine.activeScenario && !document.querySelector('.promo-caption-bar.visible');
    const minX=sidePad+51,maxX=this.width-minX;
    for(const tb of this.towerBadgeEls) {
      const p=enabled && this.projectPoint(vp,tb.pos);
      let chosen;
      if(p && p.sx>=sidePad-10 && p.sx<=this.width-sidePad+10 && p.sy>62 && p.sy<this.height-62) {
        const align=Math.sign(tb.dx);
        const wide=this.preset==='site' && this.width>960;
        const offsets=[[wide?tb.dx:align*65,wide?tb.dy:-28]];
        for(const x of [67,118,171])for(const dy of [-36,36,-75,75,0,-112,112]){
          offsets.push([align*x,dy],[-align*x,dy]);
        }
        for(const [dx,dy] of offsets) {
          const x=p.sx+dx,y=p.sy+dy;
          if(x<minX||x>maxX||y<99||y>this.height-112)continue;
          if(used.some(q=>Math.abs(x-q.x)<104 && Math.abs(y-q.y)<36))continue;
          chosen={x,y,dx,dy};used.push(chosen);break;
        }
      }
      tb.el.style.display=chosen?'flex':'none';
      tb.line.style.display=chosen?'block':'none';
      if(!chosen)continue;
      const {x,y,dx,dy}=chosen;
      tb.el.style.left=x+'px';tb.el.style.top=y+'px';
      tb.line.style.left=p.sx+'px';tb.line.style.top=p.sy+'px';
      tb.line.style.width=Math.hypot(dx,dy)+'px';
      tb.line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
      tb.el.classList.toggle('alarm',tb.sensor.status==='alarm');
      tb.el.classList.toggle('warning',tb.sensor.status==='warning');
    }
    this.engine.sensors.forEach((s) => {
      const item = this.sensorLabels.get(s.id);
      if (this.isCustomModel) { if (item) item.el.style.display = 'none'; return; }
      const p = this.projectPoint(vp, s.position);
      if (!p) { if (item) item.el.style.display = 'none'; return; }

      if (!item) return;
      item.valEl.textContent = `${s.value}${s.unit}`;
      item.el.classList.remove('alarm', 'warning');
      if (s.status === 'alarm') item.el.classList.add('alarm');
      if (s.status === 'warning') item.el.classList.add('warning');
      const local = Math.hypot(s.position[0]-this.target[0],s.position[2]-this.target[2]) < 10;
      const show = !(this.pumpCut && this.engine.activeScenario && p.sy<303) && this.sensorsVisible && (!this.engine.activeScenario || this.engine.activeScenario.targetSensorId===s.id) && (s.status !== 'normal' || (local && this.radius < 28)) &&
        p.sx >= sidePad + 45 && p.sx <= this.width - sidePad - 45 && p.sy >= 118 && p.sy <= this.height - 88;
      item.el.style.display = show ? 'block' : 'none';
      if (show) { this.projectedSensors.push({ id:s.id, sx:p.sx, sy:p.sy }); item.el.style.left = `${p.sx}px`; item.el.style.top = `${p.sy - 14}px`; }
    });
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    if (this.canvas.style.display === 'none' || !this.meshes.length) return;

    const now = performance.now();
    const trafficDt=Math.min((now-this.lastTime)/1000,.25);
    const dt = Math.min(trafficDt, 0.05);
    this.lastTime = now; this.elapsed += dt;

    if (this.camTransition) {
      const tr = this.camTransition;
      tr.started ??= now;
      tr.progress=(now-tr.started)/(tr.duration*1000);
      const t = Math.min(1, tr.progress), ease = 1 - Math.pow(1 - t, 3);
      for (let i = 0; i < 3; i++) {
        this.camPos[i] = lerp(tr.startPos[i], tr.endPos[i], ease);
        this.target[i] = lerp(tr.startTarget[i], tr.endTarget[i], ease);
      }
      if(tr.endLens) this.lens=lerp(tr.startLens,tr.endLens,ease);
      this.syncSphericalFromPos();
      if(t>=1){this.camTransition=null;this.shadowDirty=true;}
    }

    this.highwayCars.forEach((c,i) => {
      c.offset+=c.dir*c.speed*trafficDt;
      c.x=c.start+c.offset;
      if(Math.abs(c.x)>598){c.x=-c.dir*597;c.offset=c.x-c.start;}
      c.z=191-.083*c.x+c.dir*c.lane;
      this.trafficPositions[2*i] = c.x;
      this.trafficPositions[2*i+1] = c.z;
    });

    const gl = this.gl;
    const sc = this.engine.activeScenario;
    const isAlarm = !!(sc && sc.severity === 'alarm');
    const firePos = sc && sc.firePos ? (this.isCustomModel ? [0, 2.5, 0] : sc.firePos) : [0, -100, 0];
    const fireInt = sc && sc.firePos && !this.isCustomModel ? .58 : 0.;

    const view = mat4LookAt(this.camPos, this.target);
    const aspect = this.width / Math.max(1, this.height);
    const comparing=!document.getElementById('compare').hidden;
    this.updatePumpMode(comparing);
    const verticalFov=2*Math.atan(18/this.lens/Math.max(comparing?16/9:.72,aspect));
    const proj=mat4Perspective(verticalFov,aspect,Math.max(.062,this.radius*.016),2200);
    for(const mesh of this.meshes) if(mesh.car) {
      mesh.worldMatrix[12]=mesh.car.offset;
      mesh.worldMatrix[14]=-.083*mesh.car.offset;
    }
    const vp = mat4Multiply(proj, view);

    // Cache static architecture and vegetation shadows.
    // Refresh the sun frustum after manual pan or a significant zoom.
    if (!this.camTransition && !this.isDragging && this.shadowAnchor &&
      (Math.hypot(this.target[0]-this.shadowAnchor.x,this.target[2]-this.shadowAnchor.z)>this.shadowAnchor.size*.25 ||
      this.radius>this.shadowAnchor.radius*1.35 || this.radius<this.shadowAnchor.radius*.69))
      this.shadowDirty=true;
    if (this.shadowDirty) {
      this.filterInstances(null);
      this.instanceKey=null;
      const [x,y,z]=this.target;
      const size=Math.max(23,Math.min(385,this.radius*.85));
      this.shadowAnchor={x,z,radius:this.radius,size};
      const dist=size*1.7+45;
      const lightView=mat4LookAt([x-dist*46/79,y+dist*34/79,z+dist*54/79],this.target);
      this.lightVP=mat4Multiply(mat4Ortho(-size,size,-size,size,1,dist*2),lightView);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
      gl.viewport(0, 0, this.shadowSize, this.shadowSize);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.useProgram(this.shadowProg);
      gl.uniformMatrix4fv(uniform(gl,this.shadowProg, 'uLightVP'), false, this.lightVP);
      for (const m of this.meshes) {
        if (m.transparent || this.hidden(m)) continue;
        if (!this.pipesVisible && m.name.startsWith('pipes_')) continue;
        const mMat = mat4Multiply(this.modelRootMat, m.worldMatrix);
        gl.uniformMatrix4fv(uniform(gl,this.shadowProg, 'uModel'), false, mMat);
        if (m.car || m.matKind === 8 || (this.pumpCut && /^03 · 消防泵站_(frame|silver)/.test(m.name))) continue;
        gl.uniform1i(uniform(gl,this.shadowProg,'uInstanced'),!!m.instances);
        gl.bindVertexArray(m.vao);
        if (m.instances && m.indexType !== null)
          gl.drawElementsInstanced(gl.TRIANGLES,m.count,m.indexType,0,m.visibleCount);
        else if (m.indexType !== null) gl.drawElements(gl.TRIANGLES, m.count, m.indexType, 0);
        else gl.drawArrays(gl.TRIANGLES, 0, m.count);
      }
      this.shadowDirty = false;
    }
    gl.disable(gl.BLEND);
    const cameraKey=vp.join(',');
    if(cameraKey!==this.instanceKey&&this.instanceKey!=null)this.lastMove=now;
    const moving=this.quality==='auto' && (this.isDragging||this.camTransition||now-this.lastMove<145);
    this.frame=(moving && this.previewFrame)||this.fullFrame;
    const {w:rw,h:rh}=this.frame;
    if(this.reportedFrame!==this.frame){
      this.canvas.dataset.renderSize=rw+'x'+rh;
      this.canvas.dataset.msaa=this.frame.samples;
      this.reportedFrame=this.frame;
    }
    if(this.instanceKey!==cameraKey || this.instanceWidth!==rw){
      this.filterInstances(vp);
      this.instanceKey=cameraKey;
      this.instanceWidth=rw;
    }
    this.updateLotTraffic(trafficDt);
    // PASS 2: Sky Dome
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.frame.draw);
    gl.viewport(0, 0, rw,rh);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.useProgram(this.skyProg);
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D,this.skyTexture);
    gl.uniform1i(gl.getUniformLocation(this.skyProg,'uSky'),5);
    gl.uniform2f(gl.getUniformLocation(this.skyProg,'uRayScale'),1/proj[0],1/proj[5]);
    gl.uniformMatrix3fv(gl.getUniformLocation(this.skyProg,'uViewRotation'),false,
      [view[0],view[4],view[8],view[1],view[5],view[9],view[2],view[6],view[10]]);
    gl.uniform1f(gl.getUniformLocation(this.skyProg, 'uAlarm'), isAlarm ? 1.0 : 0.0);
    gl.bindVertexArray(this.emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // PASS 3: Opaque Full-Textured PBR Meshes
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    if (this.xrayEnabled) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
    else gl.disable(gl.BLEND);

    gl.useProgram(this.pbrProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.pbrProg, 'uVP'), false, vp);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.pbrProg, 'uLightVP'), false, this.lightVP);
    gl.uniform3fv(gl.getUniformLocation(this.pbrProg, 'uCamPos'), this.camPos);
    gl.uniform1f(gl.getUniformLocation(this.pbrProg, 'uXray'), this.xrayEnabled ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.pbrProg, 'uAlarm'), isAlarm ? 1.0 : 0.0);
    gl.uniform3fv(gl.getUniformLocation(this.pbrProg, 'uFirePos'), firePos);
    gl.uniform1f(gl.getUniformLocation(this.pbrProg, 'uFireIntensity'), fireInt);
    gl.uniform1f(gl.getUniformLocation(this.pbrProg, 'uTime'), this.elapsed);

    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg, 'uShadowMap'), 0);
    gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,this.groundContact);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg,'uContact'),7);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg, 'uBaseColorMap'), 1);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg, 'uNormalMap'), 2);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg, 'uMetalRoughMap'), 3);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg, 'uEmissiveMap'), 4);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg,'uSky'),5);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg,'uReflection'),6);
    gl.uniform2f(gl.getUniformLocation(this.pbrProg,'uViewport'),rw,rh);
    gl.uniform1i(gl.getUniformLocation(this.pbrProg,'uBuiltIn'),!this.isCustomModel);
    gl.uniform1i(uniform(gl,this.pbrProg,'uPumpCut'),!!this.pumpCut);
    gl.uniform2fv(gl.getUniformLocation(this.pbrProg,'uTraffic[0]'),this.trafficPositions);
    gl.uniform4fv(uniform(gl,this.pbrProg,'uLotCars[0]'),this.lotPositions);
    const floor= Math.hypot(this.camPos[0],this.camPos[2])<43 && this.camPos[1]<10 ? .438 : .036;
    gl.uniform1f(gl.getUniformLocation(this.pbrProg,'uFloor'),floor);
    const key = cameraKey;
    if (!this.pumpCut && !moving && !this.isCustomModel && !this.xrayEnabled && key !== this.lastReflection && this.camPos[1] > 1) {
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.mirrorFbo);
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D,this.blackTex);
      gl.viewport(0,0,this.mirrorW,this.mirrorH);
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(gl.getUniformLocation(this.pbrProg,'uMirror'),1);
      gl.uniform3f(gl.getUniformLocation(this.pbrProg,'uCamPos'),this.camPos[0],2*floor-this.camPos[1],this.camPos[2]);
      for (const m of this.meshes) {
        if (this.hidden(m) || m.instances || m.car || m.transparent || [1,5,6,8].includes(m.matKind) || m.name.startsWith('pipes_')) continue;
        this.drawPBRMesh(m,m.worldMatrix,isAlarm);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.frame.draw);
      gl.viewport(0,0,rw,rh);
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D,this.mirrorTexture);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform3fv(gl.getUniformLocation(this.pbrProg,'uCamPos'),this.camPos);
      this.lastReflection=key;
    }
    gl.uniform1i(gl.getUniformLocation(this.pbrProg,'uMirror'),0);
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D,moving || this.pumpCut || this.isCustomModel || this.xrayEnabled ? this.blackTex : this.mirrorTexture);

    for (const m of this.meshes) {
      if (m.culled || m.transparent || this.hidden(m)) continue;
      if (!this.pipesVisible && m.name.startsWith('pipes_')) continue;
      const mMat = mat4Multiply(this.modelRootMat, m.worldMatrix);
      this.drawPBRMesh(m, mMat, isAlarm);
    }

    // Ground pedestal under user-imported custom GLB
    if (this.isCustomModel) {
      this.unitCube.baseColor = [0.12, 0.16, 0.22, 1];
      this.unitCube.emissive = [0, 0, 0];
      this.unitCube.matKind = 4;
      this.drawPBRMesh(this.unitCube, mat4TranslateScale(0, -0.35, 0, 44, 0.7, 44), isAlarm);
    } else {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.signProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.signProg, 'uVP'), false, vp);
      gl.activeTexture(gl.TEXTURE0); gl.uniform1i(gl.getUniformLocation(this.signProg, 'uTex'), 0);
      for (const sb of this.signBoards) {
        gl.bindTexture(gl.TEXTURE_2D, sb.tex); gl.bindVertexArray(sb.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }

    // PASS 4: Transparent Meshes
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(this.pbrProg);
    for (const m of this.meshes) {
      if (m.culled || !m.transparent || this.hidden(m)) continue;
      this.drawPBRMesh(m, mat4Multiply(this.modelRootMat, m.worldMatrix), isAlarm);
    }

    if(this.waterFX){
      this.pumpFlow.draw(gl,vp,this.camPos,this.engine,this.elapsed,trafficDt,this.pipesVisible);
    }
    // PASS 5: GPU Particles
    const pCount = this.buildDynamicParticles(dt, isAlarm, sc);
    if (pCount > 0) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.particleProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.particleProg, 'uVP'), false, vp);
      gl.uniform1f(gl.getUniformLocation(this.particleProg, 'uDpr'), rw/this.width);
      gl.bindVertexArray(this.particleVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.particleBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.particleData.subarray(0, pCount * 8));
      gl.drawArrays(gl.POINTS, 0, pCount);
    }

    gl.depthMask(true);
    gl.bindVertexArray(null);
    finishFrame(gl,this.finalProg,this.emptyVao,this.frame,proj);
    this.updateOverlayLabels(vp);
  }
}
