'use strict';
// Scratch project readers. The readers deliberately keep unknown blocks as visible,
// disabled blocks so importing never silently destroys a user's program.
const SB3_ALIASES={
 event_whenflagclicked:'flag',event_whenkeypressed:'key',event_whenthispriteclicked:'click','event_whenbackdropswitches to':'bg',event_whenbackdropswitchesto:'bg',event_whenbackdropswitches:'bg',event_whenbroadcastreceived:'receive',event_broadcast:'send',event_broadcastandwait:'sendwait',
 control_wait:'wait',control_forever:'forever',control_repeat:'repeat',control_if:'if',control_if_else:'ifelse',control_wait_until:'waituntil',control_repeat_until:'until',control_while:'while',control_stop:'stop',control_start_as_clone:'cloned',control_create_clone_of:'clone',control_delete_this_clone:'unclone',
 motion_movesteps:'move',motion_turnright:'turn',motion_turnleft:'turnl',motion_gotoxy:'goto2',motion_glidesecstoxy:'glide2',motion_changexby:'cx',motion_changeyby:'cy',motion_changezby:'cz',motion_setx:'setx',motion_sety:'sety',motion_setz:'setz',motion_ifonedgebounce:'bounce',motion_setrotatestyle:'rotstyle',motion_xposition:'xpos',motion_yposition:'ypos',motion_zposition:'zpos',motion_direction:'direction',motion_pointindirection:'point',motion_pointtowards:'towards',
 looks_say:'say',looks_think:'think',looks_sayforsecs:'sayfor',looks_thinkforsecs:'thinkfor',looks_switchcostumeto:'costume',looks_nextcostume:'nextcostume',looks_switchbackdropto:'backdrop',looks_switchbackdroptoandwait:'bgwait',looks_nextbackdrop:'nextbg',looks_changesizeby:'csize',looks_setsizeto:'size',looks_changeeffectby:'ceffect',looks_set_effect_to:'effect',looks_cleargraphiceffects:'cleareffects',looks_show:'show',looks_hide:'hide',looks_gotofront:'front',looks_gobacklayers:'layers',looks_size:'rsize',looks_costumenumbername:'costumenum',looks_backdropnumbername:'bgnum',
 sound_play:'play',sound_playuntildone:'playwait',sound_stopallsounds:'quiet',sound_changeeffectby:'cpitch',sound_set_effect_to:'spitch',sound_cleareffects:'clearsound',sound_changevolumeby:'cvol',sound_setvolumeto:'vol',sound_volume:'rvol',
 sensing_touchingobject:'touching',sensing_touchingcolor:'touchingcolor',sensing_distanceto:'distance',sensing_answer:'answer',sensing_keypressed:'keydown',sensing_mousedown:'mousedown',sensing_mousex:'mousex',sensing_mousey:'mousey',sensing_timer:'timer',sensing_resettimer:'resettimer',sensing_of:'of',sensing_current:'current',sensing_dayssince2000:'days',sensing_username:'username',
 data_setvariableto:'setvar',data_changevariableby:'changevar',data_showvariable:'showvar',data_hidevariable:'hidevar',data_showlist:'showlist',data_hidelist:'hidelist',data_deleteoflist:'ldel',data_deletealleoflist:'lclear',data_addtolist:'ladd',data_insertatlist:'linsert',data_replaceitemoflist:'lset',data_itemoflist:'litem',data_itemnumoflist:'lindex',data_lengthoflist:'llen',data_listcontainsitem:'lhas',
 operator_add:'add',operator_subtract:'sub',operator_multiply:'mul',operator_divide:'div',operator_mod:'mod',operator_random:'random',operator_gt:'gt',operator_lt:'lt',operator_equals:'eq',operator_and:'and',operator_or:'or',operator_not:'not',operator_join:'join',operator_letter_of:'letter',operator_length:'length',operator_contains:'contains',operator_round:'round',operator_mathop:'math'
};
const SB2_COMMANDS={
 'whenGreenFlag':'flag','whenKeyPressed':'key','whenClicked':'click','whenBroadcastReceived':'receive','broadcast':'send','doBroadcast':'send','broadcastAndWait':'sendwait','doBroadcastAndWait':'sendwait',
 'wait':'wait','doWait':'wait','forever':'forever','doForever':'forever','repeat':'repeat','doRepeat':'repeat','if':'if','doIf':'if','ifElse':'ifelse','doIfElse':'ifelse','waitUntil':'waituntil','doWaitUntil':'waituntil','repeatUntil':'until','doRepeatUntil':'until','stop':'stop','doStop':'stop',
 'moveSteps':'move','doMove':'move','turnRight':'turn','doTurnRight':'turn','turnLeft':'turnl','doTurnLeft':'turnl','goToX:y:':'goto2','goTo':'gototarget','changeXby:':'cx','changeYby:':'cy','setX:to:':'setx','setY:to:':'sety','pointInDirection:':'point','pointTowards:':'towards','xpos':'xpos','ypos':'ypos','direction':'direction',
 'say':'say','say:':'say','sayForSecs':'sayfor','say:forSecs:':'sayfor','think':'think','think:':'think','thinkForSecs':'thinkfor','switchCostumeTo':'costume','nextCostume':'nextcostume','switchBackdropTo':'backdrop','nextBackdrop':'nextbg','changeSizeBy':'csize','setSizeTo':'size','show':'show','hide':'hide','comeToFront':'front','goBackLayers':'layers',
 'playSound':'play','doPlaySound':'play','startSound':'play','stopAllSounds':'quiet','changeVolumeBy':'cvol','setVolumeTo':'vol','volume':'rvol',
 'touching':'touching','touching:':'touching','keyPressed':'keydown','mousePressed':'mousedown','mouseX':'mousex','mouseY':'mousey','timer':'timer','resetTimer':'resettimer','answer':'answer',
 'setVar:to:':'setvar','changeVarby:':'changevar','add:toList:':'ladd','delete:ofList:':'ldel','deleteAllOfList':'lclear','itemOfList':'litem','lineOfList':'litem','lengthOfList':'llen','list:contains:':'lhas',
 '+':'add','-':'sub','*':'mul','/':'div','<':'lt','>':'gt','=':'eq','and':'and','or':'or','not':'not','join':'join','item:of:':'litem','randomFrom:to:':'random','round':'round'
};
function impId(prefix='b'){return prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)}
function impSlots(label,count){
 const slots=[];let i=0;
 for(const part of String(label).split(/([#$?]|\{\w+\})/)){
  if(/^([#$?]|\{\w+\})$/.test(part)&&i<count){slots.push({index:i++,type:part[0]==='{'?'menu':part});}
 }
 return slots;
}
function impIsOpcode(x){return typeof x==='string'&&(!!SB3_ALIASES[x]||!!OPS[x]||x.startsWith('procedures_'))}
function impField(v){if(Array.isArray(v))return v[0];if(v&&typeof v==='object')return v.value??v.name??'';return v}
function impContext(blocks,procedures=new Map()){return{blocks:blocks||{},cache:new Map(),warnings:[],procedures}}
function impUnknown(raw,value){return{id:impId(),op:value?'unknownReporter':'unknown',opcode:raw.opcode||'unknown',args:[],unknown:true}}
function impProcedureBlock(id,ctx,value){
 const raw=ctx.blocks[id],proc=ctx.procedures?.get(id);if(!proc||!ctx.procedures.has(id))return null;
 if(raw.opcode!=='procedures_definition'&&raw.opcode!=='procedures_call')return null;
 const key=id+(value?'?value':'?stack');if(ctx.cache.has(key))return ctx.cache.get(key);const mb=proc.mb;
 if(raw.opcode==='procedures_definition'){
  const blk={id:impId(),op:'define',blockId:mb.id,opcode:raw.opcode,args:[mb.name,mb.inputs.map(x=>x.name).join(',')],body:[]};ctx.cache.set(key,blk);return blk;
 }
 const blk={id:impId(),op:'call',blockId:mb.id,opcode:raw.opcode,args:mb.inputs.map(input=>{const rawInput=raw.inputs?.[input.id]??raw.inputs?.[input.name]??raw.inputs?.[String(mb.inputs.indexOf(input))];return rawInput===undefined?input.default??'':impInput(rawInput,ctx)})};ctx.cache.set(key,blk);return blk;
}
function impBlock(id,ctx,value=false){
 if(id&&typeof id==='object'&&id.opcode){const temp=impId();ctx.blocks[temp]=id;return impBlock(temp,ctx,value)}
 const raw=ctx.blocks[id];if(!raw)return impUnknown({opcode:'missing'},value);
 const key=id+(value?'?value':'?stack');if(ctx.cache.has(key))return ctx.cache.get(key);
 const procedure=impProcedureBlock(id,ctx,value);if(procedure)return procedure;
 if(raw.opcode?.startsWith('arguments_reporter_')){
  if(ctx.cache.has(key))return ctx.cache.get(key);const blk={id:impId(),op:'param',opcode:raw.opcode,args:['']};ctx.cache.set(key,blk);
  const field=raw.fields?.ARGUMENTNAME||raw.fields?.ARGUMENTID||raw.fields?.ARGUMENTNAME_MENU,fieldValue=impField(field),argumentId=impField(raw.fields?.ARGUMENTID);
  for(const proc of ctx.procedures?.values()||[]){const input=proc.mb.inputs.find(x=>x.id===argumentId||x.name===fieldValue);if(input){blk.args[0]=input.name;break}}
  if(!blk.args[0])blk.args[0]=fieldValue||'';return blk;
 }
 const alias=SB3_ALIASES[raw.opcode]||(OPS[raw.opcode]?raw.opcode:null);
 const op=alias||(value?'unknownReporter':'unknown'),def=OPS[op];
 if(!alias)ctx.warnings.push('Preserved unsupported block: '+raw.opcode);
 if(!def)return impUnknown(raw,value);
 const blk={id:impId(),op,opcode:raw.opcode,args:def.d?def.d.slice():[]};
 if(def.kind==='c'||def.kind==='e'){blk.body=[];if(def.kind==='e')blk.other=[]}
 ctx.cache.set(key,blk);
 const slots=impSlots(def.l,(def.d||[]).length),values=slots.filter(x=>x.type!=='menu'),menus=slots.filter(x=>x.type==='menu');
 let vi=0,mi=0;
 for(const[name,input]of Object.entries(raw.inputs||{})){
  if(name==='SUBSTACK'||name==='SUBSTACK2'){
   const body=impBody(input,ctx);if(name==='SUBSTACK')blk.body=body;else blk.other=body;continue;
  }
  const slot=values[vi++];if(slot)blk.args[slot.index]=impInput(input,ctx);
 }
 for(const[name,field]of Object.entries(raw.fields||{})){
  const slot=menus[mi++];if(slot)blk.args[slot.index]=impField(field);
 }
 // A few Scratch fields do not have a corresponding menu in the compact runtime.
 if(raw.opcode==='looks_gobacklayers'&&blk.args.length>0)blk.args[0]='backward';
 if(raw.opcode==='looks_gotofront'&&blk.args.length>0)blk.args[0]='front';
 if(raw.opcode==='sound_changeeffectby'||raw.opcode==='sound_set_effect_to'){/* pitch is the useful default */}
 return blk;
}
function impInput(input,ctx){
 if(input===undefined||input===null)return'';
 let payload=input;
 if(Array.isArray(input)&&input.length>=2&&typeof input[0]==='number')payload=input[1];
 if(payload&&typeof payload==='object'&&!Array.isArray(payload)&&payload.opcode){const id=impId();ctx.blocks[id]=payload;return impBlock(id,ctx,true)}
 if(Array.isArray(payload)){
  if(payload.length>=2&&typeof payload[0]==='string'){
   const id=payload[1];if(id&&ctx.blocks[id])return impBlock(id,ctx,true);
   if(impIsOpcode(payload[0]))return id??'';
   return payload[1]??'';
  }
  if(typeof payload[0]==='number')return payload[1]??'';
  return payload.length?payload[0]:'';
 }
 return payload;
}
function impBody(input,ctx){
 if(!input)return[];
 let payload=input;if(Array.isArray(input)&&input.length>=2&&typeof input[0]==='number')payload=input[1];
 if(typeof payload==='string'&&ctx.blocks[payload])return impSequence(payload,ctx);
 if(Array.isArray(payload)&&payload[1]&&ctx.blocks[payload[1]])return impSequence(payload[1],ctx);
 if(payload&&typeof payload==='object'&&payload.opcode){const id=impId();ctx.blocks[id]=payload;return impSequence(id,ctx)}
 return[];
}
function impSequence(id,ctx){
 const out=[];const seen=new Set();let guard=0;
 while(id&&ctx.blocks[id]&&!seen.has(id)&&guard++<10000){seen.add(id);const raw=ctx.blocks[id];if(raw.opcode==='procedures_definition'){const blk=impBlock(id,ctx,false);if(blk.op==='define'){blk.body=impSequence(raw.next,ctx);out.push(blk);return out}}out.push(impBlock(id,ctx,false));id=raw.next}
 return out;
}
function impAsset(info,files,warnings){
 const ext=String(info.dataFormat||info.ext||(info.md5ext||'').split('.').pop()||'png').toLowerCase();
 const file=info.md5ext||(info.assetId?info.assetId+'.'+ext:'')||info.path;
 const data=file&&files?files[file]:null;
 if(data)return asset(info.name||'asset',ext,data);
 warnings.push('Missing media: '+(info.name||file||'asset'));
 return asset(info.name||'asset','svg',enc.encode('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="none"/></svg>'));
}
function impAssets(list,files,warnings){return(list||[]).map(x=>impAsset(x,files,warnings))}
function impRotation(v){return v==='leftRight'?'left-right':v==="don't rotate"?"don't rotate":v||'all around'}
function impSprite(t,files,warnings,index){
 const costumes=impAssets(t.costumes,files,warnings),sounds=impAssets(t.sounds,files,warnings);
 const current=Number.isInteger(t.currentCostume)?t.currentCostume:0;
 return{id:impId('sprite'),name:t.name||'Sprite '+(index+1),shape:'cube',color:'#ff8c1a',x:N(t.x),y:N(t.y),z:N(t.z),yaw:N(t.direction??90),pitch:0,roll:0,size:N(t.size??100),rot:impRotation(t.rotationStyle),hidden:t.visible===false,costumes,sounds,costume:costumes[current]?.name||costumes[0]?.name||'',scripts:[],dimension:'2d',model:null,vars:{},lists:{},layer:t.layerOrder||0,volume:t.volume??100,draggable:!!t.isDraggable,clone:false};
}
function impData(target,sprite,state,warnings){
 const addVars=(obj,global)=>{for(const[id,v]of Object.entries(obj||{})){const name=Array.isArray(v)?v[0]:String(id),value=Array.isArray(v)?v[1]:v;if(global){state.vars[name]=value;state.varMeta[name]={cloud:!!(Array.isArray(v)&&v[2]),scope:'global'}}else if(sprite){sprite.vars[name]=value;state.varMeta[name]={cloud:!!(Array.isArray(v)&&v[2]),scope:sprite.name}}else{state.vars[name]=value;state.varMeta[name]={cloud:!!(Array.isArray(v)&&v[2]),scope:'global'}}}};
 const addLists=(obj,global)=>{for(const[id,v]of Object.entries(obj||{})){const name=Array.isArray(v)?v[0]:String(id),items=Array.isArray(v)?v[1]:[];if(global)state.lists[name]=items;else if(sprite)sprite.lists[name]=items;else state.lists[name]=items;state.listMeta[name]={scope:global||!sprite?'global':sprite.name}}};
 addVars(target.variables,!!target.isStage);addLists(target.lists,!!target.isStage);
}
function prepareProcedures(target,state){
 const blocks=target.blocks||{},map=new Map(),byName=new Map(state.myBlocks.map(x=>[x.name,x]));
 const reference=id=>{let v=id;if(Array.isArray(v)&&v.length>=2&&typeof v[0]==='number')v=v[1];if(Array.isArray(v))v=v[1];return typeof v==='string'?v:null};
 for(const[id,raw]of Object.entries(blocks))if(raw.opcode==='procedures_prototype'){
  const m=raw.mutation||{},code=m.proccode||'custom block',types=[...code.matchAll(/%([ntsb])/g)].map(x=>x[1]==='n'?'number':x[1]==='b'?'boolean':'text'),names=m.argumentnames||[],ids=m.argumentids||[],defaults=m.argumentdefaults||[];
  const inputs=names.length?names.map((name,i)=>({id:ids[i]||id+'-arg-'+i,name,type:types[i]||'text',default:defaults[i]??(types[i]==='number'?0:types[i]==='boolean'?false:'')})):types.map((type,i)=>({id:id+'-arg-'+i,name:'input '+(i+1),type,default:type==='number'?0:type==='boolean'?false:''}));
  const mb={id,name:code.replace(/\s*%[ntsb]/g,'').trim()||'custom block',inputs};state.myBlocks.push(mb);byName.set(mb.name,mb);map.set(id,{mb});
 }
 for(const[id,raw]of Object.entries(blocks))if(raw.opcode==='procedures_definition'){
  const prototype=reference(raw.inputs?.custom_block),found=map.get(prototype),mb=found?.mb||found||byName.get(prototype);if(mb)map.set(id,{mb});
 }
 for(const[id,raw]of Object.entries(blocks))if(raw.opcode==='procedures_call'){
  const m=raw.mutation||{},callName=String(m.name||m.proccode||'').replace(/\s*%[ntsb]/g,'').trim(),mb=byName.get(callName)||byName.get(m.name)||byName.get(m.proccode)||state.myBlocks[0];if(mb)map.set(id,{mb});
 }
 return map;
}
function convertSB3(p,files){
 const warnings=[],state={project:[],stage:{backdrops:[],backdrop:'',ground:true},vars:{},lists:{},tables:{},varMeta:{},listMeta:{},tableMeta:{},shown:new Set(),exts:[],myBlocks:[],broadcasts:{},projectName:p.meta?.projectName||'Imported Scratch project'};
 const targets=p.targets||[],stageTarget=targets.find(t=>t.isStage)||targets[0],spriteTargets=targets.filter(t=>!t.isStage);
 if(stageTarget){state.stage.backdrops=impAssets(stageTarget.costumes,files,warnings);state.stage.backdrop=state.stage.backdrops[Number(stageTarget.currentCostume)||0]?.name||state.stage.backdrops[0]?.name||'';state.stage.ground=true}
 spriteTargets.forEach((t,i)=>{const s=impSprite(t,files,warnings,i);state.project.push(s);impData(t,s,state,warnings)});
 if(stageTarget)impData(stageTarget,null,state,warnings);
 // Variables and lists on the stage are global; sprite-local values remain on the sprite.
 for(const t of targets){
  const owner=t.isStage?null:state.project[spriteTargets.indexOf(t)],ctx=impContext(t.blocks,prepareProcedures(t,state));
  const roots=Object.entries(t.blocks||{}).filter(([,b])=>b.topLevel);
  if(t.isStage){
   state.stage.scripts=[];
   roots.forEach(([id,b],i)=>{const script=impSequence(id,ctx);if(!script.length)return;script.id=impId('script');script.x=Number.isFinite(b.x)?b.x:30;script.y=Number.isFinite(b.y)?b.y:30+i*200;state.stage.scripts.push(script)});
  }else if(owner){
   roots.forEach(([id,b],i)=>{const script=impSequence(id,ctx);if(!script.length)return;script.id=impId('script');script.x=Number.isFinite(b.x)?b.x:30+(i%4)*260;script.y=Number.isFinite(b.y)?b.y:30+Math.floor(i/4)*220;owner.scripts.push(script)});
  }
  warnings.push(...ctx.warnings);
 }
 // Stage scripts need a real target in the runtime. Keep them as a stage sprite only
 // when they exist, just as Scratch does.
 if(state.stage.scripts?.length){const st={id:impId('sprite'),name:'Stage',shape:'cube',color:'#fff',x:0,y:0,z:0,yaw:90,pitch:0,roll:0,size:100,rot:'all around',hidden:true,costumes:[],sounds:[],costume:'',scripts:state.stage.scripts,dimension:'2d',model:null,vars:{},lists:{},isStage:true};state.project.unshift(st)}
 state.exts=(p.extensions||[]).map(x=>({pen:'pen',music:'music',text2speech:'text to speech',translate:'translate',videoSensing:'video',faceSensing:'face',JSON:'JSON',localStorage:'local storage'}[x]||x));
 for(const[id,name]of Object.entries(stageTarget?.broadcasts||{}))state.broadcasts[id]=Array.isArray(name)?name[0]:name;
 for(const m of p.monitors||[]){if(!m.visible)continue;const name=m.mode==='list'?state.lists[m.id]?.[0]:null;if(name)state.shown.add('list:'+name)}
 return{state,warnings:[...new Set(warnings)]};
}
function impTupleBlock(tuple,ctx,value=false){
 if(!Array.isArray(tuple)||!tuple.length)return impUnknown({opcode:'empty'},value);
 const cmd=tuple[0],op=SB2_COMMANDS[cmd]||(OPS[cmd]?cmd:null),def=OPS[op];
 if(!def)return impUnknown({opcode:String(cmd)},value);
 const blk={id:impId(),op,opcode:String(cmd),args:def.d?def.d.slice():[]};if(def.kind==='c'||def.kind==='e'){blk.body=[];if(def.kind==='e')blk.other=[]}
 const slots=impSlots(def.l,(def.d||[]).length),values=slots.filter(x=>x.type!=='menu'),menus=slots.filter(x=>x.type==='menu');let vi=0,mi=0;
 const convertArg=a=>{if(Array.isArray(a)&&a.length&&typeof a[0]==='string')return impTupleBlock(a,ctx,true);if(Array.isArray(a))return a.map(convertArg);return a??''};
 tuple.slice(1).forEach((a,i)=>{
  if(Array.isArray(a)&&a.length&&Array.isArray(a[0])){const body=a.map(x=>impTupleBlock(x,ctx,false));if(i===0&&(cmd==='forever'||cmd==='doForever'))blk.body=body;else if(i===1&&['repeat','doRepeat','if','doIf','waitUntil','doWaitUntil','repeatUntil','doRepeatUntil'].includes(cmd))blk.body=body;else if(i===1&&['ifElse','doIfElse'].includes(cmd))blk.body=body;else if(i===2&&['ifElse','doIfElse'].includes(cmd))blk.other=body;else blk.args[values[vi++]?.index??i]=body;return}
  const slot=values[vi++];if(slot)blk.args[slot.index]=convertArg(a);else if(menus[mi])blk.args[menus[mi++].index]=convertArg(a);
 });
 return blk;
}
function impTupleSequence(list,ctx){return(list||[]).map(x=>impTupleBlock(x,ctx,false)).filter(Boolean)}
function convertSB2(p,files){
 const warnings=[],state={project:[],stage:{backdrops:[],backdrop:'',ground:true,scripts:[]},vars:{},lists:{},tables:{},varMeta:{},listMeta:{},tableMeta:{},shown:new Set(),exts:[],myBlocks:[],broadcasts:{},projectName:'Imported Scratch 2 project'};
 const unpackInfo=(list,kind)=> (list||[]).map((a,i)=>{const name=a.costumeName||a.soundName||a.name||kind+' '+(i+1),md5=a.baseLayerMD5||a.md5||'';return{name,ext:md5.split('.').pop()||(kind==='sound'?'wav':'png'),md5ext:md5,assetId:md5.split('.')[0],dataFormat:md5.split('.').pop()||'png'}});
 const stageCostumes=unpackInfo(p.costumes,'backdrop');state.stage.backdrops=impAssets(stageCostumes,files,warnings);state.stage.backdrop=state.stage.backdrops[p.currentCostumeIndex||0]?.name||state.stage.backdrops[0]?.name||'';
 const addVars=(list,owner)=>{for(const v of list||[]){if(!Array.isArray(v))continue;const[name,value]=v;if(owner)owner.vars[name]=value;else{state.vars[name]=value;state.varMeta[name]={scope:'global'}}}};
 const addLists=(list,owner)=>{for(const v of list||[]){if(!Array.isArray(v))continue;const[name,items]=v;if(owner)owner.lists[name]=items;else state.lists[name]=items;state.listMeta[name]={scope:owner?owner.name:'global'}}};
 addVars(p.variables,null);addLists(p.lists,null);
 const makeSprite=(t,i)=>{const costumes=impAssets(unpackInfo(t.costumes,'costume'),files,warnings),sounds=impAssets(unpackInfo(t.sounds,'sound'),files,warnings);const s=impSprite({name:t.objName,x:t.scratchX,y:t.scratchY,direction:t.direction,size:(t.scale??1)*100,visible:t.visible,currentCostume:t.currentCostumeIndex||0,costumes:[],sounds:[]},files,warnings,i);s.costumes=costumes;s.sounds=sounds;s.costume=costumes[s.currentCostumeIndex||0]?.name||costumes[0]?.name||'';s.rot=t.rotationStyle==='leftRight'?'left-right':t.rotationStyle==='don\'t rotate'?'don\'t rotate':'all around';s.draggable=!!t.isDraggable;addVars(t.variables,s);addLists(t.lists,s);return s};
 const children=(p.children||[]).filter(x=>x&&x.objName&&!x.listName);
 children.forEach((t,i)=>{const s=makeSprite(t,i);const ctx=impContext({});for(const script of t.scripts||[]){if(!Array.isArray(script)||script.length<3)continue;const blocks=impTupleSequence(script[2],ctx);if(blocks.length){blocks.id=impId('script');blocks.x=Number(script[0])||30;blocks.y=Number(script[1])||30+i*180;s.scripts.push(blocks)}}state.project.push(s)});
 const stageCtx=impContext({});for(const [i,script] of (p.scripts||[]).entries()){if(!Array.isArray(script)||script.length<3)continue;const blocks=impTupleSequence(script[2],stageCtx);if(!blocks.length)continue;blocks.id=impId('script');blocks.x=Number(script[0])||30;blocks.y=Number(script[1])||30+i*180;state.stage.scripts.push(blocks)}if(state.stage.scripts.length)state.project.unshift({id:impId('sprite'),name:'Stage',shape:'cube',color:'#fff',x:0,y:0,z:0,yaw:90,pitch:0,roll:0,size:100,rot:'all around',hidden:true,costumes:[],sounds:[],costume:'',scripts:state.stage.scripts,dimension:'2d',model:null,vars:{},lists:{},isStage:true})
 return{state,warnings:[...new Set(warnings)]};
}
function impNormalizeBlock(b){
 if(!b||typeof b!=='object')return null;const def=OPS[b.op];if(!def)return impUnknown(b,false);const out={...b,id:b.id||impId(),op:b.op,args:(b.args||def.d||[]).map(x=>x&&typeof x==='object'?impNormalizeBlock(x):x)};if(def.kind==='c'||def.kind==='e'||b.body||b.other){out.body=(b.body||[]).map(impNormalizeBlock).filter(Boolean);if(def.kind==='e'||b.other)out.other=(b.other||[]).map(impNormalizeBlock).filter(Boolean)}return out;
}
function impNormalizeScript(s,i){const blocks=Array.isArray(s)?s.map(impNormalizeBlock).filter(Boolean):(s.blocks||[]).map(impNormalizeBlock).filter(Boolean);blocks.id=s.id||impId('script');blocks.x=Number.isFinite(s.x)?s.x:30+(i%4)*260;blocks.y=Number.isFinite(s.y)?s.y:30+Math.floor(i/4)*220;return blocks}
function convertInternal(p,files){
 const warnings=[],src=p.project&&!p.targets?p.project:p,sourceSprites=src.sprites||src.project||[];
 const state={project:[],stage:{backdrops:[],backdrop:'',ground:true,scripts:[]},vars:src.vars||{},lists:src.lists||{},tables:src.tables||{},varMeta:src.varMeta||{},listMeta:src.listMeta||{},tableMeta:src.tableMeta||{},shown:new Set(src.shown||[]),exts:src.exts||[],myBlocks:src.myBlocks||[],broadcasts:src.broadcasts||{},projectName:src.projectName||p.projectName||'Scratch 4 project'};
 const unpack=list=> (list||[]).map(a=>{if(a?.data instanceof Uint8Array||Array.isArray(a?.data))return asset(a.name,a.ext||'png',a.data);const path=a?.path||a?.md5ext;const data=path&&files?files[path]:null;if(data)return asset(a.name,a.ext||path.split('.').pop(),data);if(a?.url&&a?.img)return a;warnings.push('Missing media: '+(a?.name||'asset'));return asset(a?.name||'asset','svg',enc.encode('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>'))});
 state.project=sourceSprites.map((s,i)=>{const out={...s,id:s.id||impId('sprite'),name:s.name||'Sprite '+(i+1),shape:s.shape||'cube',color:s.color||'#ff8c1a',x:N(s.x),y:N(s.y),z:N(s.z),yaw:N(s.yaw??s.direction??90),pitch:N(s.pitch),roll:N(s.roll),size:N(s.size??100),hidden:!!s.hidden,costumes:unpack(s.costumes),sounds:unpack(s.sounds),scripts:(s.scripts||[]).map(impNormalizeScript),dimension:s.dimension||'2d',model:s.model||null,vars:s.vars||{},lists:s.lists||{}};out.costume=s.costume||out.costumes[0]?.name||'';return out});
 const st=src.stage||p.stage||{};state.stage={...state.stage,...st,backdrops:unpack(st.backdrops),scripts:(st.scripts||[]).map(impNormalizeScript)};state.stage.backdrop=st.backdrop||state.stage.backdrops[0]?.name||'';
 return{state,warnings:[...new Set(warnings)]};
}
async function importProjectFile(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),isZip=bytes[0]===80&&bytes[1]===75,files=isZip?await unzip(bytes):null;
 let raw;try{raw=JSON.parse(dec.decode(files?files['project.json']:bytes))}catch(e){throw Error('The project.json inside this file is not valid JSON.')}
 let result;if(raw.targets)result=convertSB3(raw,files||{});else if(raw.objName)result=convertSB2(raw,files||{});else result=convertInternal(raw,files||{});
 result.state.projectName=file.name.replace(/\.[^.]+$/,'');return result;
}
