'use strict';
const $=q=>document.querySelector(q),$$=(q,root=document)=>[...root.querySelectorAll(q)];
const KEYS=[' ','arrowup','arrowdown','arrowleft','arrowright','any',...'abcdefghijklmnopqrstuvwxyz0123456789'];
function uid(prefix='id'){return prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)}
const sprite=(name,shape,color,x=0,z=0)=>({id:uid('sprite'),name,shape,color,x,y:0,z,yaw:90,pitch:0,roll:0,size:100,rot:'all around',hidden:false,scripts:[],costumes:[],costume:'',sounds:[],dimension:'3d',model:null,vars:{},lists:{},tables:{},layer:0,volume:100,draggable:false,clone:false});
const b=(op,args,body)=>{const o=OPS[op];if(!o)return impUnknown({opcode:op},false);const k={id:uid('block'),op,args:args?args.slice():[...o.d]};if(o.kind==='c'||o.kind==='e'){k.body=body||[];if(o.kind==='e')k.other=[]}return k};
function starter(){
 const cat=sprite('Sprite1','cube','#ff8c1a');cat.dimension='3d';cat.model=[{id:uid('shape'),kind:'cube',x:0,y:0,z:0,sx:70,sy:70,sz:70,rx:0,ry:0,rz:0,color:'#ff8c1a',group:0}];
 cat.costumes=[asset('costume1','svg',enc.encode(CAT_SVG))];cat.costume='costume1';return[cat];
}
let project=starter(),cur=0,target=null,drag=null,threads=[],cam={x:0,y:0,z:0,yaw:35,tilt:25};
const down=new Set(),playing=new Set(),mouse={x:0,y:0,down:false,hit:false};
let stage={backdrops:[],backdrop:'',ground:true,scripts:[]},tab='Code',activeCategory='motion';
let vars={'my variable':0},lists={'my list':[]},tables={'my table':[]},varMeta={},listMeta={},tableMeta={};
let shown=new Set(),lines=[],stamps=[],answer='',t0=performance.now(),projectName='My Scratch 4 project';
let myBlocks=[],broadcasts={},dropdownOptions=['option 1','option 2','option 3'],editing=null,editorEl=null,modelEditor=null,running=false,dirty=false;
const exts=new Set(['motion3d','camera','pen','music','text to speech','JSON','local storage']);
const CATEGORY_INFO=[
 {id:'motion',name:'Motion',color:'#4c97ff',icon:'↗'}, {id:'looks',name:'Looks',color:'#9966ff',icon:'◉'},
 {id:'sound',name:'Sound',color:'#cf63cf',icon:'♪'}, {id:'events',name:'Events',color:'#ffbf00',icon:'⚑'},
 {id:'control',name:'Control',color:'#ffab19',icon:'↻'}, {id:'sensing',name:'Sensing',color:'#5cb1d6',icon:'⌖'},
 {id:'operators',name:'Operators',color:'#59c059',icon:'+−'}, {id:'data',name:'Data',color:'#ff8c1a',icon:'▤'},
 {id:'my blocks',name:'My Blocks',color:'#ff6680',icon:'◇'}, {id:'pen',name:'Pen',color:'#0fbd8c',icon:'✎'}
];
const EXTENSION_INFO=[
 {id:'motion3d',name:'3D Motion',target:'Motion',categories:['3D'],description:'Yaw, pitch, roll and 3D position blocks.'},
 {id:'camera',name:'Camera',target:'Motion',categories:['camera'],description:'Camera movement and tilt blocks.'},
 {id:'pen',name:'Pen + Pen+',target:'Pen',categories:['pen'],description:'Drawing, stamps, RGB color and transparency.'},
 {id:'music',name:'Music',target:'Sound',categories:['music'],description:'Notes, drums, tempo and instruments.'},
 {id:'text to speech',name:'Text to Speech',target:'Looks',categories:['text to speech'],description:'Uses the browser speech synthesizer.'},
 {id:'JSON',name:'JSON',target:'Operators',categories:['JSON'],description:'Local JSON reading and writing blocks.'},
 {id:'local storage',name:'Local Storage',target:'Data',categories:['local storage'],description:'Saves values in this browser.'},
 {id:'translate',name:'Translate',target:'Looks',categories:[],description:'Online translation needs a service adapter.'},
 {id:'video',name:'Video Sensing',target:'Sensing',categories:[],description:'Webcam sensing needs a camera adapter.'},
 {id:'face',name:'Face Sensing',target:'Sensing',categories:[],description:'Face sensing needs a camera/ML adapter.'},
 {id:'hardware',name:'LEGO / micro:bit / Makey Makey',target:'Sensing',categories:[],description:'Requires the original hardware and Scratch Link.'}
];
const MENUS={
 key:()=>KEYS,costume:()=>['',...(currentSprite()?.costumes||[]).map(a=>a.name)],sound:()=>['',...(currentSprite()?.sounds||[]).map(a=>a.name)],backdrop:()=>['',...stage.backdrops.map(a=>a.name)],
 var:()=>varNames(currentSprite()),list:()=>listNames(currentSprite()),table:()=>tableNames(currentSprite()),choice:()=>dropdownOptions,
 target:()=>['random position','mouse-pointer',...names()],touch:()=>['mouse-pointer','edge',...names()],clonee:()=>['myself',...names()],
 prop:()=>['x','y','z','direction','size','costume name','volume',...varNames(currentSprite())],stop:()=>['all','this script','other scripts in sprite'],rotation:()=>["don't rotate",'left-right','all around'],
 effect:()=>['color','brightness','ghost'],layer:()=>['front','back'],fb:()=>['forward','backward'],numname:()=>['number','name'],date:()=>['year','month','date','day of week','hour','minute','second'],
 drum:()=>['kick','snare','hi-hat'],wave:()=>['triangle','sine','square','sawtooth'],voice:()=>['normal','high','low'],lang:()=>['en','es','fr','de','it','ja','pt'],
 math:()=>['abs','floor','ceiling','sqrt','sin','cos','tan','asin','acos','atan','ln','log','e ^','10 ^'],pen:()=>['color','saturation','brightness','transparency'],drag:()=>['not draggable','draggable']
};
function currentSprite(){return project[cur]&&!project[cur].isStage?project[cur]:project.find(p=>!p.isStage&&!p.clone)||project[0]}
function find(n){return project.find(p=>p.name===n&&!p.clone)}
function names(){return project.filter(p=>!p.clone&&!p.isStage).map(p=>p.name)}
function allScripts(){return[...project.flatMap(p=>p.scripts||[]),...(stage.scripts||[])]}
function stateMyBlock(id){return myBlocks.find(x=>x.id===id)}
function hasOwn(o,k){return Object.prototype.hasOwnProperty.call(o||{},k)}
function varNames(s=currentSprite()){return[...new Set([...Object.keys(vars),...Object.keys(s?.vars||{})])]}
function listNames(s=currentSprite()){return[...new Set([...Object.keys(lists),...Object.keys(s?.lists||{})])]}
function tableNames(s=currentSprite()){return[...new Set([...Object.keys(tables),...Object.keys(s?.tables||{})])]}
function getVar(name,s){return s&&hasOwn(s.vars,name)?s.vars[name]:vars[name]??0}
function setVar(name,value,s){if(s&&hasOwn(s.vars,name))s.vars[name]=value;else vars[name]=value;dirty=true}
function getList(name,s){if(s&&hasOwn(s.lists,name))return s.lists[name];return lists[name]||(lists[name]=[])}
function getTable(name,s){if(s&&hasOwn(s.tables,name))return s.tables[name];return tables[name]||(tables[name]=[])}
function dataStore(kind,scope,s=currentSprite()){
 const plural=kind==='var'?'vars':kind==='list'?'lists':'tables';
 if(scope==='global'||!s)return kind==='var'?vars:kind==='list'?lists:tables;
 return s[plural]||(s[plural]={});
}
function dataEntries(kind,s=currentSprite()){
 const out=[],globalStore=dataStore(kind,'global',s);for(const name of Object.keys(globalStore))out.push({name,scope:'global',store:globalStore,value:globalStore[name]});
 const local=dataStore(kind,s?.id,s);for(const name of Object.keys(local))out.push({name,scope:s?.id||'local',store:local,value:local[name]});
 return out;
}
function blockCategory(op){const c=OPS[op]?.c||'unknown';return({variables:'data',lists:'data','3D':'motion',camera:'motion',music:'sound','text to speech':'looks',JSON:'operators','local storage':'data','my blocks':'my blocks',unknown:'unknown',unknownReporter:'unknown'})[c]||c}
function extensionForCategory(c){return EXTENSION_INFO.find(x=>x.categories.includes(c))?.id}
function opEnabled(op){const c=OPS[op]?.c, id=extensionForCategory(c);return!id||exts.has(id)}
function visibleOps(category){return Object.keys(OPS).filter(op=>blockCategory(op)===category&&opEnabled(op)&&!['define','call','param','unknown','unknownReporter'].includes(op))}
function markDirty(){dirty=true;const e=$('#save-state');if(e)e.textContent='Unsaved changes'}
function toast(message,type='info'){let host=$('#toast-host');if(!host){host=document.createElement('div');host.id='toast-host';document.body.append(host)}const t=document.createElement('div');t.className='toast '+type;t.textContent=message;host.append(t);setTimeout(()=>t.remove(),4200)}
function addAsset(list,name,ext,data){let n=name,i=2;while(list.some(a=>a.name===n))n=name+' '+i++;const a=asset(n,ext,data);list.push(a);return a}
function play(a,s){const x=new Audio(a.url);if(s){x.volume=Math.max(0,Math.min(100,(s.volume??100)))/100;x.preservesPitch=false;x.playbackRate=Math.min(4,Math.max(.25,2**((s.pitchfx||0)/120)))}playing.add(x);x.onended=x.onerror=()=>playing.delete(x);x.play().catch(()=>playing.delete(x));return x}
function hush(){window.speechSynthesis?.cancel();try{ac?.close()}catch{}ac=null;playing.forEach(x=>x.pause());playing.clear()}
function cloneBlock(blk){const o=OPS[blk.op],copy={...blk,id:uid('block'),args:(blk.args||[]).map(x=>x&&typeof x==='object'?cloneBlock(x):x)};if(o?.kind==='c'||o?.kind==='e'||blk.body||blk.other){copy.body=(blk.body||[]).map(cloneBlock);if(o?.kind==='e'||blk.other)copy.other=(blk.other||[]).map(cloneBlock)}return copy}
function serializeBlock(blk){const o=OPS[blk.op],out={id:blk.id,op:blk.op,args:(blk.args||[]).map(x=>x&&typeof x==='object'?serializeBlock(x):x)};if(blk.blockId)out.blockId=blk.blockId;if(blk.opcode)out.opcode=blk.opcode;if(blk.unknown)out.unknown=true;if(o?.kind==='c'||o?.kind==='e'||blk.body||blk.other){out.body=(blk.body||[]).map(serializeBlock);if(o?.kind==='e'||blk.other)out.other=(blk.other||[]).map(serializeBlock)}return out}
function serializeScript(s){return{id:s.id||uid('script'),x:s.x||0,y:s.y||0,blocks:s.map(serializeBlock)}}
function packAssets(list,files){return(list||[]).map(a=>{const path='assets/'+files.length+'.'+a.ext;files.push([path,a.data]);return{name:a.name,ext:a.ext,path}})}
function projectJSON(){const files=[];const packSprite=s=>{const{_hitCanvas,_hitAsset,_hitData,...clean}=s;return{...clean,costumes:packAssets(s.costumes,files),sounds:packAssets(s.sounds,files),scripts:(s.scripts||[]).map(serializeScript)}};const json={format:'scratch4',version:4,projectName,sprites:project.filter(p=>!p.clone).map(packSprite),stage:{...stage,backdrops:packAssets(stage.backdrops,files),scripts:(stage.scripts||[]).map(serializeScript)},vars,lists,tables,varMeta,listMeta,tableMeta,shown:[...shown],exts:[...exts],myBlocks,broadcasts,dropdownOptions};return{json,files}}
function saveProject(){const{json,files}=projectJSON(),parts=zipParts([['project.json',enc.encode(JSON.stringify(json))],...files]);downloadBlob(new Blob(parts,{type:'application/octet-stream'}),projectName.replace(/[^a-z0-9_-]+/gi,'_')+'.sb4');dirty=false;const e=$('#save-state');if(e)e.textContent='Saved just now';toast('Saved '+projectName+'.sb4','success')}
function applyImported(result){hush();threads=[];lines=[];stamps=[];down.clear();running=false;cam={x:0,y:0,z:0,yaw:35,tilt:25};const s=result.state;project=s.project?.length?s.project:starter();stage=s.stage||{backdrops:[],backdrop:'',ground:true,scripts:[]};vars=s.vars||{};lists=s.lists||{};tables=s.tables||{};varMeta=s.varMeta||{};listMeta=s.listMeta||{};tableMeta=s.tableMeta||{};shown=new Set(s.shown||[]);myBlocks=s.myBlocks||[];broadcasts=s.broadcasts||{};dropdownOptions=s.dropdownOptions?.length?s.dropdownOptions:dropdownOptions;projectName=s.projectName||'Imported project';exts.clear();(s.exts?.length?s.exts:['motion3d','camera','pen','music','text to speech','JSON','local storage']).forEach(x=>exts.add(x));cur=Math.max(0,project.findIndex(p=>!p.isStage&&!p.clone));target=null;editing=null;editorEl=null;modelEditor=null;tab='Code';activeCategory='motion';dirty=false;render();toast('Opened '+projectName+(result.warnings?.length?' with '+result.warnings.length+' compatibility note(s)':''),result.warnings?.length?'warn':'success');if(result.warnings?.length)console.warn('Scratch 4 import warnings:',result.warnings)}
async function openProjectFile(file){if(!file)return;try{const result=await importProjectFile(file);applyImported(result)}catch(e){console.error(e);toast(e.message||'That project could not be opened.','error')}}
function newProject(){if(!confirm('Start a new project? Save your current project first if you want to keep it.'))return;hush();threads=[];project=starter();stage={backdrops:[],backdrop:'',ground:true,scripts:[]};vars={'my variable':0};lists={'my list':[]};tables={'my table':[]};varMeta={};listMeta={};tableMeta={};myBlocks=[];broadcasts={};shown=new Set();lines=[];stamps=[];cam={x:0,y:0,z:0,yaw:35,tilt:25};exts.clear();['motion3d','camera','pen','music','text to speech','JSON','local storage'].forEach(x=>exts.add(x));projectName='My Scratch 4 project';cur=0;target=null;tab='Code';render();toast('New project created')}
