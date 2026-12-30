'use strict';
function initScratch4(){
 const name=$('#project-name');name.value=projectName;name.onchange=()=>{projectName=name.value.trim()||'Untitled Scratch 4 project';name.value=projectName;markDirty()};
 $('#new').onclick=newProject;$('#save').onclick=saveProject;$('#open').onchange=e=>{const file=e.target.files[0];openProjectFile(file);e.target.value=''};
 $('#go').onclick=runProject;$('#stop').onclick=stopProject;$('#hat').onclick=()=>newScript();$('#fit').onclick=fitScripts;$('#extensions').onclick=openExtensionManager;$('#add').onclick=addSprite;$('#del').onclick=deleteSprite;
 addEventListener('dragover',e=>{if(e.dataTransfer?.types?.includes('Files'))e.preventDefault()});addEventListener('drop',e=>{if(e.dataTransfer?.files?.length){e.preventDefault();openProjectFile(e.dataTransfer.files[0])}});
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveProject()}});
 initRuntime();render();requestAnimationFrame(frame);
}
initScratch4();
