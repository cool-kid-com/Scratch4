'use strict';
const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const bytes=url=>Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
const replaceData=(a,ext,data)=>{URL.revokeObjectURL(a.url);const n=asset(a.name,ext,data);delete a.img;Object.assign(a,n)};

// paint editor. back = backdrop (fixed 480x360), otherwise a costume cropped around its centre
function paintEditor(a,back){
 const cv=el('canvas',{className:'paint',width:480,height:360}),g=cv.getContext('2d',{willReadFrequently:true});
 const color=el('input',{type:'color',value:'#855cd6'}),size=el('input',{type:'range',min:1,max:60,value:6,title:'Size'}),filled=el('input',{type:'checkbox'});
 let tool='brush',undo=[],redo=[],from=null,before=null;
 const snap=()=>g.getImageData(0,0,cv.width,cv.height),put=d=>g.putImageData(d,0,0);
 const load=()=>{const im=a.img,w=back?480:Math.max(480,Math.ceil(im.width)),h=back?360:Math.max(360,Math.ceil(im.height));cv.width=w;cv.height=h;
  if(im.width)g.drawImage(im,back?0:(w-im.width)/2,back?0:(h-im.height)/2,back?480:im.width,back?360:im.height)};
 a.img.complete?load():a.img.addEventListener('load',load);
 function commit(){
  let w=cv.width,h=cv.height,src=cv;
  if(!back){const d=snap().data;let dx=1,dy=1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){dx=Math.max(dx,Math.abs(x+.5-w/2));dy=Math.max(dy,Math.abs(y+.5-h/2))}
   const cw=Math.ceil(dx)*2,ch=Math.ceil(dy)*2;src=el('canvas',{width:cw,height:ch});src.getContext('2d').drawImage(cv,(cw-w)/2,(ch-h)/2)}
  replaceData(a,'png',bytes(src.toDataURL('image/png')));
 }
 const edit=fn=>{undo.push(snap());if(undo.length>30)undo.shift();redo=[];if(fn){fn();commit()}};
 const step=(x,y)=>{if(!x.length)return;y.push(snap());put(x.pop());commit()};
 function fill(x,y){
  const img=snap(),d=img.data,w=cv.width,h=cv.height,at=(y*w+x)*4,old=d.slice(at,at+4),seen=new Uint8Array(w*h),todo=[y*w+x];
  const rgb=[1,3,5].map(i=>parseInt(color.value.slice(i,i+2),16)).concat(255);
  while(todo.length){const p=todo.pop();if(seen[p])continue;seen[p]=1;const i=p*4;if(old.some((v,c)=>Math.abs(d[i+c]-v)>40))continue;d.set(rgb,i);
   if(p%w)todo.push(p-1);if(p%w<w-1)todo.push(p+1);if(p>=w)todo.push(p-w);if(p<w*(h-1))todo.push(p+w)}
  put(img);
 }
 const pos=e=>{const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left)*cv.width/r.width),Math.floor((e.clientY-r.top)*cv.height/r.height)]};
 function stroke([x,y]){
  if(tool!=='brush'&&tool!=='eraser')put(before);
  g.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';
  g.strokeStyle=g.fillStyle=color.value;g.lineWidth=+size.value;g.lineCap=g.lineJoin='round';g.beginPath();
  const[x0,y0]=from;
  if(tool==='rect')g.rect(x0,y0,x-x0,y-y0);
  else if(tool==='circle')g.ellipse((x0+x)/2,(y0+y)/2,Math.abs(x-x0)/2,Math.abs(y-y0)/2,0,0,7);
  else{g.moveTo(x0,y0);g.lineTo(x,y)}
  filled.checked&&(tool==='rect'||tool==='circle')?g.fill():g.stroke();
  g.globalCompositeOperation='source-over';if(tool==='brush'||tool==='eraser')from=[x,y];
 }
 cv.onpointerdown=e=>{const p=pos(e);
  if(tool==='fill')return edit(()=>fill(...p));
  if(tool==='text'){const t=prompt('Text to add');if(t)edit(()=>{g.fillStyle=color.value;g.font=`bold ${12+ +size.value}px sans-serif`;g.fillText(t,...p)});return}
  if(tool==='pick'){const d=g.getImageData(...p,1,1).data;if(d[3])color.value='#'+[0,1,2].map(i=>d[i].toString(16).padStart(2,'0')).join('');return}
  cv.setPointerCapture(e.pointerId);edit();before=snap();from=p;stroke(p)};
 cv.onpointermove=e=>{if(from)stroke(pos(e))};
 cv.onpointerup=cv.onpointercancel=()=>{if(from){from=null;commit()}};
 const tools=el('div',{className:'bar'});
 for(const t of['brush','eraser','line','rect','circle','fill','text','pick']){const btn=el('button',{textContent:t,className:t===tool?'on':'',onclick:()=>{tool=t;for(const x of tools.children)x.className=x===btn?'on':''}});tools.append(btn)}
 const flip=(sx,sy)=>edit(()=>{const c=el('canvas',{width:cv.width,height:cv.height});c.getContext('2d').drawImage(cv,0,0);g.clearRect(0,0,cv.width,cv.height);g.save();g.translate(sx<0?cv.width:0,sy<0?cv.height:0);g.scale(sx,sy);g.drawImage(c,0,0);g.restore()});
 const act=(t,f)=>el('button',{textContent:t,onclick:f});
 return el('div',{className:'editor'},tools,el('div',{className:'bar'},color,'Size',size,el('label',{},filled,'Filled shapes'),
  act('Undo',()=>step(undo,redo)),act('Redo',()=>step(redo,undo)),act('Flip sideways',()=>flip(-1,1)),act('Flip upside down',()=>flip(1,-1)),act('Clear',()=>edit(()=>g.clearRect(0,0,cv.width,cv.height)))),cv);
}

// sound editor, works on mono samples
function wav(samples,rate){
 const u=new Uint8Array(44+samples.length*2),v=new DataView(u.buffer),text=(at,s)=>u.set(enc.encode(s),at);
 text(0,'RIFF');text(8,'WAVEfmt ');text(36,'data');v.setUint32(4,36+samples.length*2,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,samples.length*2,true);
 samples.forEach((x,i)=>v.setInt16(44+i*2,Math.max(-1,Math.min(1,x))*32767,true));return u;
}
const EFFECTS={
 Faster:x=>resample(x,1.25),Slower:x=>resample(x,.8),Louder:x=>x.map(v=>v*1.3),Softer:x=>x.map(v=>v/1.3),Mute:x=>x.map(()=>0),Reverse:x=>x.slice().reverse(),
 'Fade in':x=>x.map((v,i)=>v*i/x.length),'Fade out':x=>x.map((v,i)=>v*(1-i/x.length)),
 Echo:(x,rate)=>{const d=Math.round(rate*.2),o=new Float32Array(x.length+d*3);o.set(x);for(let i=d;i<o.length;i++)o[i]+=o[i-d]*.45;return o},
 Robot:(x,rate)=>x.map((v,i)=>v*Math.sin(i*2*Math.PI*60/rate)*1.5)};
function resample(x,k){const o=new Float32Array(Math.floor(x.length/k));for(let i=0;i<o.length;i++){const p=i*k,j=Math.floor(p);o[i]=x[j]+((x[j+1]??x[j])-x[j])*(p-j)}return o}
const join=(...parts)=>{const o=new Float32Array(parts.reduce((t,p)=>t+p.length,0));let at=0;for(const p of parts){o.set(p,at);at+=p.length}return o};
function soundEditor(a){
 const cv=el('canvas',{className:'wave',width:480,height:140}),g=cv.getContext('2d'),info=el('p',{textContent:'Loading…'});
 let x=new Float32Array(0),rate=22050,sel=[0,1],start=null,undo=[],redo=[];
 function show(){
  g.clearRect(0,0,480,140);g.fillStyle='#f3d9f3';const[s,e]=sel;if(s!==0||e!==1)g.fillRect(s*480,0,(e-s)*480,140);g.fillStyle='#cf63cf';
  for(let i=0;i<480;i++){let m=0;for(let j=Math.floor(i*x.length/480);j<(i+1)*x.length/480;j++)m=Math.max(m,Math.abs(x[j]));g.fillRect(i,70-m*68,1,Math.max(1,m*136))}
  info.textContent=(x.length/rate).toFixed(2)+' seconds. Drag on the wave to select part of it.';
 }
 const ctx=new AudioContext();
 ctx.decodeAudioData(a.data.slice().buffer).then(b=>{rate=b.sampleRate;x=b.getChannelData(0).slice();
  for(let c=1;c<b.numberOfChannels;c++){const y=b.getChannelData(c);x=x.map((v,i)=>(v*c+y[i])/(c+1))}show()})
  .catch(()=>info.textContent='This sound could not be read. Import a WAV or MP3 file instead.').finally(()=>ctx.close());
 const range=()=>sel.map(v=>Math.round(v*x.length));
 const set=v=>{x=v;sel=[0,1];replaceData(a,'wav',wav(x,rate));show()};
 const change=fn=>{if(!x.length)return;undo.push(x);if(undo.length>15)undo.shift();redo=[];const[s,e]=range();set(fn(x.slice(s,e),x.slice(0,s),x.slice(e)))};
 const at=ev=>{const r=cv.getBoundingClientRect();return Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width))};
 cv.onpointerdown=ev=>{cv.setPointerCapture(ev.pointerId);start=at(ev);sel=[start,start];show()};
 cv.onpointermove=ev=>{if(start===null)return;const p=at(ev);sel=[Math.min(start,p),Math.max(start,p)];show()};
 cv.onpointerup=cv.onpointercancel=()=>{start=null;if(sel[1]-sel[0]<.005)sel=[0,1];show()};
 const act=(t,f)=>el('button',{textContent:t,onclick:f});
 return el('div',{className:'editor'},cv,info,el('div',{className:'bar'},
  act('Play',()=>{const[s,e]=range();if(e>s)play(asset('part','wav',wav(x.slice(s,e),rate)))}),act('Stop',hush),
  act('Undo',()=>{if(undo.length){redo.push(x);set(undo.pop())}}),act('Redo',()=>{if(redo.length){undo.push(x);set(redo.pop())}}),
  act('Keep selection',()=>change(part=>part)),act('Delete selection',()=>change((p,l,r)=>join(l,r)))),
  el('div',{className:'bar'},...Object.entries(EFFECTS).map(([n,f])=>act(n,()=>change((p,l,r)=>join(l,f(p,rate),r))))));
}

let recorder=null;
async function record(list,done){
 if(recorder){recorder.stop();return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),chunks=[];
  recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>chunks.push(e.data);
  recorder.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());const type=recorder.mimeType;recorder=null;
   const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';done(ext,new Uint8Array(await new Blob(chunks).arrayBuffer()))};
  recorder.start();done()}
 catch{alert('The microphone could not be used. Allow microphone access for this page, then try again.')}
}
