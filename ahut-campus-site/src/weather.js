import * as T from 'three'

// Layer 1 is exclusive to the player's camera. The lake's virtual camera must
// never sample its own reflection target or draw the nearby falling drops.
export function precipitation(scene, ground, lake) {
  const time = { value: 0 },
    rain = { value: 0 },
    wet = { value: 0 },
    light = { value: 1 }
  const mirror = lake.reflection.uniforms
  const sheen = new T.Mesh(
    new T.PlaneGeometry(155, 155),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        time,
        wet,
        rain,
        ground: { value: ground },
        reflection: mirror.tDiffuse,
        matrixUV: mirror.textureMatrix,
      },
      vertexShader: `uniform mat4 matrixUV;
    varying vec4 coord; varying vec3 world;
    void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     // Convert world space to the horizontal mirror's local plane.
     coord=matrixUV*vec4(world.x,-world.z,0.,1.);
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
      fragmentShader: `uniform sampler2D reflection,ground;
    uniform float time,wet,rain;
    varying vec4 coord; varying vec3 world;
    float hash(vec2 x){
      vec3 p=fract(x.xyx*vec3(.1031,.103,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 p=world.xz;
      float dist=distance(world,cameraPosition);
      vec3 mark=texture2D(ground,vec2(.5+p.x/1664.,(640.-p.y)/1152.)).rgb;
      float asphalt=1.-smoothstep(.02,.077,abs(mark.r-mark.g)+abs(mark.g-mark.b));
      float tile=smoothstep(.63,.85,mark.r)*smoothstep(.4,.75,mark.g);
      float road=max(asphalt,tile*.76);
      if(road<.05 || dist>66.)discard;
      float level=noise(p*.47)*.62+noise(p*1.63)*.25+noise(p*5.4)*.13;
      float puddle=smoothstep(.49,.635,level)*wet;
      vec2 uv=coord.xy/coord.w;
      vec2 jitter=vec2(noise(p*18.),noise(p*21.+23.))-.5;
      uv+=jitter*(.019-.015*puddle)+.003*(vec2(noise(p*3.),noise(p*3.+12.))-.5);
      vec2 cell=p*3.2, id=floor(cell);
      float age=fract(time*1.88+hash(id)*17.);
      vec2 local=fract(cell)-.25-.5*vec2(hash(id),hash(id+5.));
      float ring=(1.-smoothstep(.008,.05,abs(length(local)-age*.34)))*(1.-age)*rain*puddle;
      uv+=.008*ring*normalize(local+.00001);
      vec2 blur=vec2(0.,.01-.008*puddle);
      vec3 c=.54*texture2D(reflection,uv).rgb+.23*(texture2D(reflection,uv+blur).rgb+texture2D(reflection,uv-blur).rgb);
      float grazing=1.-abs(normalize(cameraPosition-world).y);
      float fresnel=.11+.69*pow(grazing,3.);
      float weight=road*wet*(.29+puddle*.45)*(1.-smoothstep(28.,66.,dist));
      gl_FragColor=vec4(c*(.25+.75*puddle)*fresnel+vec3(.08*ring),weight);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
  )
  sheen.layers.set(1)
  sheen.rotation.x = -Math.PI / 2
  sheen.renderOrder = -3
  scene.add(sheen)
  const points = new Float32Array(4600 * 6)
  let state = 103
  const rnd = () => (state = (state * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < points.length; i += 6) {
    const x = rnd() * 32,
      y = rnd() * 16,
      z = rnd() * 32
    points.set([x, y, z, x, y + 32, z], i)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(points, 3))
  const drops = new T.LineSegments(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time, light },
      vertexShader: `uniform float time; varying float fade;
    void main(){
      float tip=step(31.,position.y);
      float seed=fract(position.x*2.7+position.z*.19);
      float y=mod(position.y-time*(8.5+seed*3.8),16.);
      vec2 offset=mod(position.xz-cameraPosition.xz+vec2(16.)+vec2(.96,.44)*time,32.)-16.;
      vec3 p=vec3(offset.x+cameraPosition.x,y,offset.y+cameraPosition.z)+vec3(-.019,.21,-.007)*tip;
      float d=length(p-cameraPosition);
      fade=(1.-.82*tip)*smoothstep(.7,2.5,d)*(1.-smoothstep(7.,16.,d))*(.12+.28*seed);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
      fragmentShader: `uniform float light; varying float fade;
    void main(){gl_FragColor=vec4(vec3(.73,.84,.95)*(.54+.46*light),fade);}`,
    }),
  )
  drops.layers.set(1)
  drops.frustumCulled = false
  drops.renderOrder = 4
  scene.add(drops)
  return (t, pos, flying, day, raining, wetness) => {
    time.value = t
    light.value = day
    wet.value = wetness
    rain.value = raining
    sheen.position.set(pos.x, 0.014, pos.z)
    sheen.visible = !flying && wetness > 0
    drops.visible = !flying && raining > 0
  }
}
