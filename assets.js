'use strict';
// Small, dependency-free ZIP and media helpers. SB2/SB3/SB4 files are ZIP archives.
const enc=new TextEncoder(),dec=new TextDecoder();
function crc(u){let c=~0;for(const x of u){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^(0xEDB88320&-(c&1))}return~c>>>0}
function zipParts(files){
 const out=[],dir=[];let off=0;
 const rec=(size,fields)=>{const u=new Uint8Array(size),v=new DataView(u.buffer);for(const[at,val,n]of fields)v[n===2?'setUint16':'setUint32'](at,val,true);return u};
 for(const[name,data]of files){
  const n=enc.encode(name),c=crc(data),len=data.length;
  const head=rec(30,[[0,0x04034b50],[4,20,2],[6,0x800,2],[14,c],[18,len],[22,len],[26,n.length,2]]);
  dir.push(rec(46,[[0,0x02014b50],[4,20,2],[6,20,2],[8,0x800,2],[16,c],[20,len],[24,len],[28,n.length,2],[42,off]]),n);
  out.push(head,n,data);off+=30+n.length+len;
 }
 const size=dir.reduce((t,u)=>t+u.length,0);
 return[...out,...dir,rec(22,[[0,0x06054b50],[8,files.length,2],[10,files.length,2],[12,size],[16,off]])];
}
async function unzip(u){
 if(!(u instanceof Uint8Array))u=new Uint8Array(u);
 const v=new DataView(u.buffer,u.byteOffset,u.byteLength),files={};let e=u.length-22;
 while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw Error('This is not a ZIP project file.');
 const count=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);
 for(let i=0;i<count;i++){
  if(p+46>u.length)throw Error('The ZIP directory is damaged.');
  const method=v.getUint16(p+10,true),compressed=v.getUint32(p+20,true),len=v.getUint32(p+24,true),n=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),comment=v.getUint16(p+32,true),at=v.getUint32(p+42,true);
  const name=dec.decode(u.subarray(p+46,p+46+n));
  const start=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true);
  let data=u.slice(start,start+compressed);
  if(method===8){
   if(typeof DecompressionStream==='undefined')throw Error('This browser cannot decompress ZIP files.');
   data=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }else if(method!==0)throw Error('Unsupported ZIP compression method '+method+'.');
  if(data.length!==len&&method===0)data=data.slice(0,len);
  files[name]=data;p+=46+n+extra+comment;
 }
 return files;
}
const MIME={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',bmp:'image/bmp',wav:'audio/wav',mp3:'audio/mpeg',ogg:'audio/ogg',m4a:'audio/mp4',webm:'audio/webm'};
function asset(name,ext,data){
 ext=String(ext||'bin').toLowerCase().replace(/^\./,'');
 const a={name,ext,data:data instanceof Uint8Array?data:new Uint8Array(data)};
 a.url=URL.createObjectURL(new Blob([a.data],{type:MIME[ext]||'application/octet-stream'}));
 if((MIME[ext]||'').startsWith('image')){a.img=new Image();a.img.src=a.url}
 return a;
}
function beep(){
 const rate=22050,n=5512,u=new Uint8Array(44+n*2),v=new DataView(u.buffer);
 const text=(at,s)=>u.set(enc.encode(s),at);text(0,'RIFF');text(8,'WAVEfmt ');text(36,'data');
 v.setUint32(4,36+n*2,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)v.setInt16(44+i*2,9000*Math.sin(i*440*2*Math.PI/rate)*(1-i/n),true);
 return u;
}
function downloadBlob(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
