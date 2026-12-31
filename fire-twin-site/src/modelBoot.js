const boot=document.querySelector('#model-boot');
const app=document.querySelector('#app');
const track=document.querySelector('#boot-track');
const stage=document.querySelector('#boot-stage');
const size=document.querySelector('#boot-size');
const percent=document.querySelector('#boot-percent');
const retry=document.querySelector('#boot-retry');
retry.onclick=()=>location.reload();

export function progress(value,message,detail=''){
  const n=Math.floor(value);
  track.firstElementChild.style.width=n+'%';
  track.setAttribute('aria-valuenow',n);
  percent.textContent=n+'%';
  if(stage.textContent!==message)stage.textContent=message;
  size.textContent=detail;
}

// Let the browser paint a phase before synchronous geometry or GPU work.
export function paint(){
  return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
}

export async function readModel(response){
  if(!response.ok)throw Error('HTTP '+response.status);
  const total=response.headers.get('Content-Encoding') ? 0 : Number(response.headers.get('Content-Length'));
  const label='正在读取三维模型';
  const mb=n=>(n/1048576).toFixed(1);
  progress(5,label);
  if(!response.body)return response.arrayBuffer();
  const reader=response.body.getReader();
  const chunks=[];
  let loaded=0,last=-Infinity;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    chunks.push(value);
    loaded+=value.length;
    if(performance.now()-last>40 || loaded===total){
      last=performance.now();
      progress(total?5+55*Math.min(loaded/total,1):5,label,
        mb(loaded)+(total?' / '+mb(total):'')+' MiB');
    }
  }
  const bytes=new Uint8Array(loaded);
  let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
  return bytes.buffer;
}

export async function readChunkedGzipModel(urls){
  if(typeof DecompressionStream!=='function')throw Error('DecompressionStream unavailable');
  const label='正在读取三维模型';
  const mb=n=>(n/1048576).toFixed(1);
  const loaded=new Array(urls.length).fill(0);
  const totals=new Array(urls.length).fill(0);
  let last=-Infinity;
  const update=(force=false)=>{
    const sumLoaded=loaded.reduce((a,b)=>a+b,0);
    const sumTotal=totals.reduce((a,b)=>a+b,0);
    if(force || performance.now()-last>40 || (sumTotal>0 && sumLoaded===sumTotal)){
      last=performance.now();
      progress(sumTotal?5+50*Math.min(sumLoaded/sumTotal,1):5,label,
        mb(sumLoaded)+(sumTotal?' / '+mb(sumTotal):'')+' MiB');
    }
  };
  progress(5,label);
  const parts=await Promise.all(urls.map(async(url,idx)=>{
    const response=await fetch(url);
    if(!response.ok)throw Error('HTTP '+response.status);
    const cl=response.headers.get('Content-Encoding') ? 0 : Number(response.headers.get('Content-Length'));
    if(cl>0)totals[idx]=cl;
    if(!response.body){
      const ab=await response.arrayBuffer();
      loaded[idx]=ab.byteLength;
      totals[idx]=totals[idx]||ab.byteLength;
      update(true);
      return new Uint8Array(ab);
    }
    const reader=response.body.getReader();
    const chunks=[];
    let n=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      chunks.push(value);
      n+=value.length;
      loaded[idx]=n;
      update();
    }
    const out=new Uint8Array(n);
    let off=0;
    for(const c of chunks){out.set(c,off);off+=c.length}
    return out;
  }));
  update(true);
  progress(57,'正在解压三维模型','');
  await paint();
  const gzBlob=new Blob(parts);
  const decompressed=new Response(gzBlob.stream().pipeThrough(new DecompressionStream('gzip')));
  const buffer=await decompressed.arrayBuffer();
  progress(60,'正在解析三维模型',mb(buffer.byteLength)+' MiB');
  return buffer;
}

let hideTimer;
export async function loadScene(load,initial=false){
  clearTimeout(hideTimer);
  boot.hidden=false;
  boot.classList.remove('failed','done');
  app.inert=true;
  progress(0,'正在初始化三维场景');
  await paint();
  try{
    const result=await load();
    await paint();
    progress(100,'三维场景已就绪');
    setTimeout(()=>{
      boot.classList.add('done');
      app.inert=false;
      hideTimer=setTimeout(()=>{boot.hidden=true},360);
    },200);
    return result;
  }catch(error){
    if(!initial){
      boot.hidden=true;
      app.inert=false;
      throw error;
    }
    console.error(error);
    stage.textContent=error.message.includes('WebGL2')?'请启用浏览器硬件加速后重试':'三维场景加载失败，请检查网络或模型文件';
    size.textContent='';
    boot.classList.add('failed');
    retry.hidden=false;
    retry.focus();
  }
}
