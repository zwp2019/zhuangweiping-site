// Positions in the bind-pose mesh, in metres. All variants share the animated mesh.
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const faces = [
  [1.546, 0.171, 0.052],
  [1.459, 0.15, 0.048],
  [1.476, 0.111, 0],
]
const wardrobe = [
  [0x577861, 0x374356],
  [0x7186a2, 0x313544],
  [0x394866, 0x555765],
  [0xa05646, 0x243442],
  [0xd8cbb6, 0x304259],
  [0x363b42, 0x5b6066],
  [0x31545c, 0x49536b],
  [0xb98588, 0x34394b],
  [0xc0c6ca, 0x303849],
]
const cache = new WeakMap()
function style(source, id, k) {
  if (!cache.has(source)) cache.set(source, [])
  const variants = cache.get(source)
  if (variants[k]) return variants[k]
  const mat = source.clone(),
    [eye, nose, center] = faces[id]
  const [shirt, pants] = wardrobe[k]
  mat.customProgramCacheKey = () => 'student-v2'
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      hasCap: { value: id === 0 && [6, 8].includes(k) ? 1 : 0 },
      face: { value: new T.Vector3(eye, nose, center) },
      shirt: { value: new T.Color(shirt) },
      pants: { value: new T.Color(pants) },
      options: { value: new T.Vector3(id, k % 3, Math.floor(k / 3)) },
    })
    const header = 'uniform float hasCap;varying vec3 restPos;uniform vec3 face,options;\n'
    shader.vertexShader =
      header +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 restPos=position;
 float h=position.y-face.x;
 float side=abs(position.x);
 float mask=smoothstep(-.13,-.055,h)*smoothstep(face.z-.07,face.z+.05,position.z);
 float cheek=exp(-pow(abs(h+.036)*19.,2.));
 transformed.x*=1.+mask*cheek*(.035+.022*options.z);
 transformed.z-=mask*exp(-pow(side*43.,2.)-pow(abs(h+.017)*31.,2.))*.007;
 float crown=smoothstep(.022,.115,h);
 transformed.y-=crown*(.003+.014*options.z);
 transformed.x*=1.-crown*(.018+.074*options.z);
 float tuck=hasCap*smoothstep(.023,.064,h);
 transformed.x*=1.-.23*tuck;
 transformed.z=mix(transformed.z,face.z+(transformed.z-face.z)*.67,tuck);
 transformed.y-=.03*tuck;
 transformed.y-=mask*exp(-pow(abs(side-.036)*44.,2.)-pow(abs(h)*40.,2.))*h*.14;
 `,
      )
    shader.fragmentShader =
      header +
      'uniform vec3 shirt,pants;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
 #include <map_fragment>
 vec3 c=diffuseColor.rgb;
 float y=restPos.y;
 float h=y-face.x;
 float l=dot(c,vec3(.299,.587,.114));
 float front=smoothstep(face.z-.035,face.z+.05,restPos.z);
 float head=smoothstep(-.12,-.095,h);
 float hair=head*max(smoothstep(.034,.065,h),1.-smoothstep(.069,.21,l));
 hair*=1.-front*(1.-smoothstep(.056,.099,abs(restPos.x)))*(1.-smoothstep(.015,.038,h));
 vec3 ink=vec3(1.,.92,.89)*(.004+min(.125,l*(options.x<.5?.72:.245)))*(1.+options.y*.15);
 c=mix(c,ink,hair);
 float eye=exp(-pow(abs(abs(restPos.x)-.036)*82.,2.)-pow(abs(h)*112.,2.))*front;
 c=mix(c,vec3(.032,.016,.009),eye*(1.-smoothstep(.22,.46,l))*.96);
 float skin=smoothstep(.025,.16,c.r-c.b)*smoothstep(.08,.3,c.r);
 c*=mix(vec3(1.),vec3(.98,.944,.89),skin);
 float blue=step(1.5,options.x);
 float cloth=mix(smoothstep(.003,.035,c.g-c.r)*smoothstep(.008,.047,c.g-c.b),smoothstep(.018,.072,c.b-c.r),blue);
 float torso=smoothstep(.78,.92,y)*(1.-smoothstep(-.105,-.067,h));
 float value=mix(options.x<.5?.36:.139,.185,blue);
 c=mix(c,shirt*clamp(l/value,.025,2.4),cloth*torso);
 float denim=smoothstep(.09,.18,y)*(1.-smoothstep(.74,.89,y))*(1.-skin);
 c=mix(c,pants*clamp(l/.13,.04,2.45),denim*.85);
 diffuseColor.rgb=c;
 `,
      )
  }
  variants[k] = mat
  return mat
}
const frameMat = new T.MeshStandardMaterial({ color: 0x302f34, roughness: 0.36, metalness: 0.23 })
const hairMat = new T.MeshStandardMaterial({ color: 0x201c1b, roughness: 0.72 })
const capMat = new T.MeshStandardMaterial({ color: 0x26334b, roughness: 0.86, side: T.DoubleSide })
const accessories = new Map()
function accessory(type) {
  if (accessories.has(type)) return accessories.get(type)
  const parts = []
  const pipe = (pts, r, closed = false) =>
    parts.push(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          pts.map((a) => new T.Vector3(...a)),
          closed,
        ),
        closed ? 32 : 10,
        r,
        5,
        closed,
      ),
    )
  if (type === 'cap') {
    const dome = new T.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)
    dome.scale(0.117, 0.1, 0.138)
    const brim = new T.SphereGeometry(1, 32, 8)
    brim.scale(0.092, 0.005, 0.077)
    brim.translate(0, 0, 0.136)
    const v = brim.attributes.position
    for (let i = 0; i < v.count; i++) v.setY(i, v.getY(i) - 2 * v.getX(i) ** 2 - 0.11 * (v.getZ(i) - 0.12))
    brim.computeVertexNormals()
    parts.push(dome, brim, new T.SphereGeometry(0.007, 10, 6).translate(0, 0.099, 0))
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3
      const pts = []
      for (let i = 0; i < 10; i++) {
        const b = (i * Math.PI) / 18
        pts.push([0.117 * Math.sin(a) * Math.cos(b), 0.1 * Math.sin(b), 0.138 * Math.cos(a) * Math.cos(b)])
      }
      pipe(pts, 0.001)
    }
  } else if (type === 'tail') {
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        s = Math.sin(a),
        c = Math.cos(a),
        r = i < 10 ? 0.027 : 0.014
      pipe(
        [
          [0, 0.042, 0.055],
          [r * c, 0.027, 0.014 + s * r],
          [r * c, 0.007, -0.018 + s * r],
          [c * r * 1.15, -0.066, -0.048 + s * r],
          [c * r * 0.86, -0.136, -0.044 + s * r],
          [0.016 + c * r * 0.48, -0.2 + i * 0.002, -0.04 + s * 0.013],
        ],
        0.011,
      )
    }
  } else {
    for (const d of [-1, 1]) {
      const outline = []
      for (let j = 0; j < 32; j++) {
        const t = (j * Math.PI) / 16
        const curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), type === 'round' ? 0.92 : 0.59)
        outline.push([
          d * (0.036 + 0.029 * curve(Math.cos(t))),
          0.021 * curve(Math.sin(t)),
          -0.005 * Math.cos(t),
        ])
      }
      pipe(outline, 0.0021, true)
      pipe(
        [
          [0.064 * d, 0.006, -0.004],
          [0.079 * d, 0.006, -0.023],
          [0.087 * d, 0.001, -0.087],
          [0.088 * d, -0.017, -0.117],
        ],
        0.0018,
      )
    }
    pipe(
      [
        [-0.008, 0.004, 0.004],
        [0, 0.007, 0.006],
        [0.008, 0.004, 0.004],
      ],
      0.0018,
    )
  }
  const geometry = mergeGeometries(parts)
  accessories.set(type, geometry)
  return geometry
}
export function dress(model, head, id, k) {
  if (id > 2) return
  const body = model.getObjectByProperty('isSkinnedMesh', true)
  body.material = style(body.material, id, k)
  const [eye, nose] = faces[id]
  function wear(type, y, z) {
    const item = new T.Mesh(accessory(type), type === 'cap' ? capMat : type === 'tail' ? hairMat : frameMat)
    // Attach in the undeformed pose before the animation mixer starts.
    body.add(item)
    item.position.set(0, 100 * y, 100 * z)
    item.scale.setScalar(100)
    head.attach(item)
    item.castShadow = type === 'tail'
  }
  if ([0, 4, 7].includes(k)) wear(k === 0 ? 'rect' : 'round', eye, nose + 0.004)
  if (id === 0 && [6, 8].includes(k)) wear('cap', eye + 0.038, 0.055)
  if (id === 1 && k % 3 === 1) wear('tail', eye, -0.074)
}
