// All stair dimensions are in metres. Local +Z points down the flight.
import * as T from 'three'
import { box, group, rod, batch, sign, pi } from './art.js'

export const libraryYaw = -Math.atan2(40.09, 126.88)
export const libraryFoot = [
  104.51 + Math.cos(libraryYaw)*9.35 + Math.sin(libraryYaw)*17.6,
  136.02 - Math.sin(libraryYaw)*9.35 + Math.cos(libraryYaw)*17.6,
  libraryYaw,-.135
]
const flights=[]
function rail(o,x,front,tread,rise,count,back){
 const end=front-(count-1)*tread
 const posts=Math.max(1,Math.ceil((count-1)*tread/1.26))
 for(let i=0;i<=posts;i++){
   const k=Math.round(i*(count-1)/posts)
   const z=front-k*tread-.07,y=(k+1)*rise
   rod(o,0x606663,[x,y-.04,z],[x,y+.91,z],.031)
   box(o,0x434945,x,y+.015,z,.14,.035,.14)
 }
 for(const h of [.46,.92]){
   const r=h===.92?.042:.021
   rod(o,0x787d78,[x,rise+h,front-.07],[x,count*rise+h,end-.07],r)
   if(back<end-.3)rod(o,0x787d78,[x,count*rise+h,end-.07],[x,count*rise+h,back],r)
 }
 if(back<end-.3)rod(o,0x606663,[x,count*rise,back],[x,count*rise+.92,back],.031)
}
function treads(o,width,back,front,count,tread,rise,hollow=false){
 for(let j=0;j<count;j++){
   const nose=front-j*tread,depth=j===count-1?nose-back:tread
   const y=(j+1)*rise,h=hollow?.255:y
   box(o,0x918e85,0,y-h*.5,nose-depth*.5,width,h,depth)
   box(o,0xc0bdb4,0,y-.017,nose-depth*.5+.006,width,.034,depth+.016)
   box(o,0x575957,0,y+.002,nose-.045,width-.08,.006,.028)
   if(j===0||j===count-1)box(o,0xc3a16b,0,y+.002,nose-.091,width-.08,.006,.033)
 }
}
export function outdoorSteps(parent,{width,count,front,back=.38,tread=.34,rise=.15,rails=true,library=false}){
  const o=group(parent)
  o.updateWorldMatrix(true,false)
  const e=o.matrixWorld.elements,x=e[12],z=e[14],c=e[0],s=e[8]
  const bars=library?[-10.63,-6.15,6.15,10.63]:rails?[-width/2+.15,width/2-.15]:[]
  flights.push({x,z,c,s,half:width/2,back,front,count,tread,rise,bars})
  treads(o,width,back,front,count,tread,rise)
  for(const u of bars) rail(o,u,front,tread,rise,count,library?2.1:front-(count-1)*tread)
  return rise*count
}
// One spatial query is shared by stepping, bicycle collision and foot placement.
export function stairSurface(x,z){
 for(const f of flights){
  const dx=x-f.x,dz=z-f.z
  if(Math.abs(dx)>f.half+f.front||Math.abs(dz)>f.half+f.front)continue
  const v=dx*f.s+dz*f.c
  if(v<f.back||v>=f.front)continue
  const u=dx*f.c-dz*f.s
  if(Math.abs(u)>f.half)continue
  const index=Math.min(f.count,1+Math.floor((f.front-v)/f.tread))
  return {height:index*f.rise,blocked:f.bars.some(b=>Math.abs(u-b)<.18)}
 }
 return null
}
export function elevation(x,z){return stairSurface(x,z)?.height??0}

const halfFloor=1.8, count=10, rise=halfFloor/count, tread=.35, end=count*tread/2
export const stairwellTop=6*halfFloor
// Use the last supporting height to distinguish stacked landings at the same X/Z.
export function stairwellHeight(x,z,previous){
 if(Math.abs(x)>2.43||Math.abs(z)>4.22)return null
 const landing=z>=end||z<=-end
 if(Math.abs(x)<.31&&Math.abs(z)<end+.22)return null
 let y
 if(landing){
   const odd=z<0?1:0
   y=(2*Math.round((previous/halfFloor-odd)/2)+odd)*halfFloor
 }else{
   const left=x<0
   const n=Math.ceil((end+(left?-z:z))/tread)
   const local=(left?0:halfFloor)+Math.min(count,n)*rise
   const floor=Math.round((previous-local)/(halfFloor*2))
   if(floor<0||floor>2)return null
   y=floor*halfFloor*2+local
 }
 return Math.abs(previous-y)<.19&&y>=0&&y<=stairwellTop+.001?y:null
}
export function stairwell(){
 const scene=new T.Scene(),o=group(scene)
 scene.background=new T.Color(0xb1c6d4)
 scene.add(new T.HemisphereLight(0xf4f7ff,0xe5d6be,1.77))
 const sun=new T.DirectionalLight(0xfff0d4,1.48);sun.position.set(2,6,-3);scene.add(sun)
 const wall=0xe1dfd5,trim=0x65817e,slab=0xa8a69c
 for(const side of [-1,1]){
   box(o,wall,side*2.81,7.25,0,.2,14.9,9.48)
   box(o,wall,0,7.25,side*4.7,5.72,14.9,.2)
 }
 for(let i=0;i<=6;i++){
   const y=i*halfFloor,odd=i%2===1,d=odd?-1:1,z=d*(end+4.6)*.5
   box(o,slab,0,y-.106,z,5.51,.212,4.6-end+.01)
   for(let j=-3;j<=3;j++)box(o,0x777a76,j*.725,y+.002,z,.009,.003,2.82)
   for(let j=0;j<4;j++)box(o,0x777a76,0,y+.002,d*(end+j*.72),5.41,.003,.01)
   for(let k of [-1,1]){
     box(o,trim,k*2.693,y+.5,z,.04,1,2.84)
     box(o,0x424c49,k*2.67,y+.072,z,.05,.144,2.84)
   }
   box(o,trim,0,y+.5,4.575*d,5.42,1,.06)
   box(o,0x565c5a,0,y+.07,4.53*d,5.4,.14,.08)
   box(o,0xfffbeb,0,y+3.24,z,1.1,.053,.24)
   if(odd){
     box(o,0x526463,0,y+1.79,-4.52,3.72,1.93,.19)
     for(let j=-1;j<=1;j++)box(o,0xcee2ea,j*1.2,y+1.79,-4.41,1.15,1.79,.08)
     box(o,0x566865,0,y+2.23,-4.34,3.68,.062,.085)
     box(o,0xece5cf,0,y+.82,-4.37,3.95,.086,.46)
     sign(o,'↑  '+((i+3)/2)+'F    →',0,y+1.49,-4.31,1.49,.42,'#214e53','#fff9e7')
   }else{
     const floor=i/2+1
     box(o,0x434c4f,0,y+1.22,4.49,2.32,2.45,.19)
     for(const j of [-1,1]){
       box(o,0x85674d,j*.548,y+1.17,4.38,1.077,2.34,.06)
       box(o,0x38494a,j*.548,y+1.57,4.33,.73,.81,.064)
       box(o,0xc9c9bd,j*.135,y+1.04,4.27,.041,.51,.064)
     }
     sign(o,floor+'F',1.85,y+1.63,4.38,.93,.76,'#285054','#f4edda').rotation.y=pi
     sign(o,i===0?'一层  ·  校园出口':i===6?'四层  ·  自习室':floor+' 层  ·  数理楼',0,y+2.66,4.42,2.78,.39,'#285054','#fff9e7').rotation.y=pi
   }
   if(i===6)break
   const flight=group(o,-d*1.39,y,0)
   flight.rotation.y=odd?pi:0
   treads(flight,2.57,-end,end,count,tread,rise,true)
   for(const side of [-1,1]){
     rail(flight,side*1.17,end,tread,rise,count,-end)
     box(flight,trim,side*1.30,halfFloor*.5,.06,.045,.32,Math.hypot(2*end,halfFloor)).rotation.x=Math.atan(rise/tread)
   }
 }
 // Guard the open edge of the last landing.
 for(let j=0;j<=5;j++)box(o,0x535f60,-.13-j*.5,stairwellTop+.49,1.84,.05,.98,.05)
 for(let j=0;j<3;j++)box(o,0x535f60,-1.38,stairwellTop+.32+j*.33,1.84,2.54,.054,.054)
 box(o,wall,0,14.31,0,5.5,.18,9.4)
 batch(o)
 return scene
}
