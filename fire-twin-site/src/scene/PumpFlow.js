// Local schematic connections meet the GLB pump centre lines and the site
// manifold in site.json. Distances on each tube are measured in scene metres.
const vs = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 params;
uniform mat4 vp;
uniform vec3 eye;
uniform vec2 fill;
uniform float halo, time;
out vec3 N, V, P;
out vec4 info;
void main(){
  vec3 p=point;
  if(params.z>=6.){
    bool roof=params.z==6.;
    float h=roof?fill.x:fill.y;
    float base=roof?6.42:.56;
    float extent=roof?2.10:.80;
    if(params.w>0.)p.y=base+extent*h+.017*sin(p.z*5.+time*1.7)*cos(p.x*4.-time);
  }else{
    float scale=params.z==4.?clamp(length(eye-point)/92.,1.,3.4):1.;
    p+=normal*params.y*scale*(1.+halo*.55);
  }
  gl_Position=vp*vec4(p,1.);
  N=normal;V=eye-p;P=p;info=params;
}`;
const fs = `#version 300 es
precision highp float;
in vec3 N,V,P;
in vec4 info;
uniform float time, halo, fault;
uniform vec4 shifts, loads;
out vec4 color;
void main(){
  int kind=int(info.z+.5);
  float face=dot(normalize(N),normalize(V));
  if(kind>=6){
    if(halo>0.)discard;
    bool roof=kind==6;
    vec3 box=roof?vec3(1.55,1.05,1.20):vec3(3.28,.40,2.27);
    vec3 pos=P-(roof?vec3(-59.,7.47,-11.):vec3(-59.,.96,-12.));
    vec3 d=box-abs(pos);
    float u=abs(N.x)>.5?pos.z:pos.x;
    vec2 grid=abs(fract(vec2(u,pos.y)*vec2(2.,5.))-.5);
    float ticks=1.-smoothstep(.01,.05,min(grid.x,grid.y));
    float wave=.5+.5*sin(P.x*6.+sin(P.z*2.+time)+time*1.2)*cos(P.z*4.-time);
    float edge=abs(N.y)>.5?min(d.x,d.z):min(abs(N.x)>.5?d.z:d.x,d.y);
    float rim=1.-smoothstep(.008,.044,edge);
    vec3 c=mix(vec3(.008,.14,.36),vec3(.01,.72,1.),.35+pos.y*.3+.28*wave);
    c+=vec3(.2,.84,1.)*(.16*ticks+.77*rim+.62*smoothstep(.956,.987,info.w));
    if(abs(N.y)>.5){
      vec2 uv=pos.xz;
      float ripple=fract(length(uv+vec2(1.92,-.57))*1.5-time*.48);
      float a=sin(dot(uv,vec2(4.41,6.2))+time);
      float b=sin(dot(uv,vec2(-5.8,3.17))-time*1.34);
      float caustic=pow(.5+.5*cos(3.4*a+2.4*b+wave),10.);
      c=vec3(.015,.31,.58)+vec3(.01,.21,.26)*wave+vec3(.11,.19,.21)*caustic;
      if(!roof)c+=vec3(.13,.53,.46)*smoothstep(.83,.99,ripple)*exp(-length(uv+vec2(1.92,-.57))*.66);
      c+=vec3(.21,.69,.77)*rim;
    }
    color=vec4(c,.72+.25*rim);return;
  }
  if(face<0.)discard;
  int branch=int(info.w+.5);
  float power=loads[branch];
  float speed=shifts[branch];
  float spacing=kind==4?7.1:1.42;
  float phase=fract((info.x-speed)/spacing);
  float crest=smoothstep(.53,.93,phase)*(1.-smoothstep(.94,1.,phase));
  float bands=smoothstep(.79,.88,phase)*(1.-smoothstep(.89,.94,phase));
  float idle=.5+.5*sin(2.9*time+float(branch));
  // The moving diagnostic sweep is independent of the flow-rate display.
  float scan=pow(.5+.5*cos(info.x*1.32-time*2.7),9.);
  float rim=pow(1.-face,1.65);
  vec3 tint=kind==0?vec3(.016,.80,1.):vec3(.04,.48,1.);
  if(kind==3)tint=vec3(.27,.67,1.);
  if(kind==5)tint=vec3(.16,.86,1.);
  if(branch==2)tint=vec3(.10,.99,.74);
  tint=mix(tint,vec3(1.,.39,.06),fault);
  // Symmetric breathing on standby, directional highlights only for active branches.
  float pulse=mix(.055+.19*idle,crest,power);
  float seam=1.-smoothstep(.022,.04,abs(fract(info.x*2.)-.5));
  vec3 lit=tint*(.42+.33*face+.71*rim+pulse*.94)+vec3(.48,.81,1.)*(bands*power+.41*rim);
  lit+=vec3(.13,.38,.48)*seam;
  if(kind==5)lit=tint*(.66+.32*idle)+vec3(.48)*pulse;
  if(halo>0. && kind==2)discard;
  if(halo>0.){
    color=vec4(tint,(.085+.17*pulse)*(.2+.8*face));return;
  }
  float alpha=kind==5?.96:.78+.21*pulse;
  if(kind==4){
    alpha=.94;
    lit+=vec3(.24,.51,.53)*scan*(1.-power);
  }
  if(kind==2){
    lit=vec3(.12,.62,.86);
    alpha=.65;
  }
  color=vec4(lit,alpha);
}`;

const sub=(a,b)=>a.map((n,i)=>n-b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=v=>v.map(a=>a/(Math.hypot(...v)||1));
const offset=(a,t,d)=>a.map((x,i)=>x+t[i]*d);
function network(paths){
  const data=[];
  const quad=(a,b,c,d)=>data.push(...a,...b,...c,...a,...c,...d);
  function tube(points,r,kind,branch=0){
    const pts=points.filter((p,i)=>!i||Math.hypot(...sub(p,points[i-1]))>.0001);
    let last,dist=0,axis;
    const sides=kind===4?8:16;
    pts.forEach((p,j)=>{
      const a=pts[j-1]||p,b=pts[j+1]||p;
      const tangent=unit(offset(unit(sub(p,a)),unit(sub(b,p)),1));
      if(j)dist+=Math.hypot(...sub(p,a));
      let side=cross(tangent,axis||[0,1,0]);
      if(Math.hypot(...side)<.001)side=cross(tangent,[1,0,0]);
      side=unit(side);axis=unit(cross(side,tangent));
      const ring=[];
      for(let i=0;i<=sides;i++){
        const t=i*Math.PI*2/sides;
        const n=side.map((v,k)=>v*Math.cos(t)+axis[k]*Math.sin(t));
        ring.push([...p,...n,dist,r,kind,branch]);
        if(i&&last)quad(last[i-1],last[i],ring[i],ring[i-1]);
      }
      last=ring;
    });
  }
  function tank(x,y,z,w,h,d,kind){
    const v=(i,j,k,n)=>[x+i*w,y+j*h,z+k*d,...n,0,0,kind,j];
    for(const a of [-1,1]){
      const X=(j,k)=>v(a,j,k,[a,0,0]),Z=(i,j)=>v(i,j,a,[0,0,a]);
      quad(X(0,-1),X(0,1),X(1,1),X(1,-1));
      quad(Z(-1,0),Z(1,0),Z(1,1),Z(-1,1));
      for(const b of [-1,1])tube([[x+a*w,y,z+b*d],[x+a*w,y+h,z+b*d]],.029,5);
    }
    const top=(i,k)=>v(i,1,k,[0,1,0]);
    quad(top(-1,-1),top(-1,1),top(1,1),top(1,-1));
    for(const Y of [y,y+h])tube([[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,k])=>[x+i*w,Y,z+k*d]),.034,5);
  }
  // Feed, three pump branches, discharge header and roof equalisation line.
  tube([[-60.96,1.06,-11.4],[-60.96,.72,-11.4],[-60.96,.72,-2.4]],.172,0);
  [-2.4,-4.8,-7.2].forEach((z,i)=>{
    const branch=[1,2,3][i];
    tube([[-60.96,.72,z],[-60.96,1.3,z],[-59.9,1.3,z]],.202,0,branch);
    tube([[-59.9,1.3,z],[-59.9,3.26,z]],.211,1,branch);
    for(const y of [1.95,2.78,3.19])tube([[-59.9,y,z],[-59.9,y+.042,z]],.283,5,branch);
    for(const x of [-58.43,-57.05])tube(Array.from({length:25},(_,j)=>
      [x,1.3+.566*Math.cos(j*Math.PI/12),z+.566*Math.sin(j*Math.PI/12)]),.022,5,branch);
    tube([[-61.95,.736,z+.73],[-56.47,.736,z+.73],[-56.47,.736,z-.73],[-61.95,.736,z-.73],[-61.95,.736,z+.73]],.022,5,branch);
  });
  tube([[-59.9,3.26,-9.2],[-59.9,3.26,-5],[-59,3.2,-5]],.195,1);
  tube([[-59.9,3.26,-2.02],[-59.9,3.26,-5]],.195,1);
  tube(paths[11],.165,3,3);
  // Retain the roof support line in section so the upper tank has a datum.
  for(const z of [-10.03,-11.97]){
    tube([[-63.53,.47,z],[-63.53,5.84,z],[-54.47,5.84,z],[-54.47,.47,z]],.025,2);
  }
  for(const x of [-60.46,-57.54])tube([[x,5.84,-12.18],[x,5.84,-9.82]],.047,2);
  // Pressure vessel bypass and instrument collars.
  tube([[-62.2,3.05,-2.6],[-62.2,3.56,-2.6],[-62.2,3.56,-3.9],[-59.9,3.56,-3.9],[-59.9,3.26,-3.9]],.085,3,3);
  for(const y of [.77,2.92])tube([[-62.2,y,-2.6],[-62.2,y+.04,-2.6]],.593,5,3);
  for(const y of [3.6,5.99,6.27])tube([[-59,y,-11],[-59,y+.08,-11]],.236,5,3);
  for(const z of [-8.6,-6.31,-4.04,-2.2])tube([[-59.9,3.26,z],[-59.9,3.26,z+.056]],.244,5);
  for(const x of [-60.35,-57.65])for(const z of [-10.03,-11.97]){
    tube([[x,5.85,z],[x,6.42,z]],.068,2);
  }
  tube([[-59,3.2,-5],[-59,.28,-5],[-59,.28,-.6]],.16,1);
  tank(-59,6.42,-11,1.55,2.1,1.2,6);
  tank(-59,.56,-12,3.28,.8,2.27,7);
  const room=data.length/10;
  paths.forEach((p,i)=>{
    if(i===11)return;
    tube(i===0?[[-59,.28,-.6],...p.slice(2)]:p,.21,4,i===9||i===12||i===13?2:1);
  });
  return {vertices:new Float32Array(data),room};
}

export class PumpFlow {
  constructor(gl,compile,paths){
    const {vertices,room}=network(paths);
    this.room=room;this.count=vertices.length/10;
    this.phase=new Float32Array(4);
    this.program=compile(gl,vs,fs);
    this.u=Object.fromEntries('time vp eye fill halo fault shifts loads'.split(' ').map(k=>[k,gl.getUniformLocation(this.program,k)]));
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    [3,3,4].forEach((n,i)=>{
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,12*i);
    });
    gl.bindVertexArray(null);
  }

  draw(gl,vp,eye,engine,time,dt,full){
    const {u,phase}=this,ws=engine.waterState;
    const fault=engine.activeScenario?.id==='water-drop';
    const active=engine.pumps.slice(0,3).map(p=>+(p.status==='boost'));
    const loads=[+(ws.flowRate>.05||active.some(Boolean)),...active];
    // The roof line shows the simulated pressure-maintenance cycle.
    if(engine.pumps[2].rpm>0)loads[3]=1;
    if(fault)loads[1]=1;
    for(let i=0;i<4;i++){
      const speed=i===3 && !active[2] ? .82 : 1.6+ws.flowRate*.065;
      phase[i]=(phase[i]+dt*(fault ? .52 : 1)*speed)%227.2;
    }
    gl.useProgram(this.program);gl.bindVertexArray(this.vao);
    gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.eye,eye);
    gl.uniform2f(u.fill,Math.min(1,ws.roofLevel/4),Math.min(1,ws.poolLevel/4.5));
    gl.uniform4fv(u.loads,loads);gl.uniform4fv(u.shifts,phase);
    gl.uniform1f(u.fault,+fault);gl.uniform1f(u.time,time);
    for(const halo of [0,1]){
      gl.blendFunc(gl.SRC_ALPHA,halo?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u.halo,halo);
      gl.drawArrays(gl.TRIANGLES,0,full?this.count:this.room);
    }
    gl.bindVertexArray(null);
  }
}
