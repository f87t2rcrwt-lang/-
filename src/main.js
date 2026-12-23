
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm';
import { realisticAssets } from './assets/catalog.js';
import { roomStops } from './config/room-stops.js';
import { createFurnitureDefinitions } from './scene/furniture.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const host=$('#canvasHost'),scene=new THREE.Scene();scene.background=new THREE.Color(0x9ca8a7);scene.fog=new THREE.Fog(0x9ca8a7,35,85);
const houseRoot=new THREE.Group();houseRoot.scale.set(.94,1,.93);scene.add(houseRoot);
let camera=new THREE.PerspectiveCamera(62,1,.1,160);
const perspectiveCamera=camera;
const planCamera=new THREE.OrthographicCamera(-8,8,8,-8,.1,120);
let planView=false;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const mobileDevice=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
renderer.setPixelRatio(Math.min(devicePixelRatio,mobileDevice?1.5:2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const composer=new EffectComposer(renderer);
const renderPass=new RenderPass(scene,camera);
const ssaoPass=new SSAOPass(scene,camera,host.clientWidth||innerWidth,host.clientHeight||innerHeight);
ssaoPass.kernelRadius=mobileDevice?7:13;ssaoPass.minDistance=.004;ssaoPass.maxDistance=.13;
composer.addPass(renderPass);composer.addPass(ssaoPass);composer.addPass(new OutputPass());
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();
const hemi=new THREE.HemisphereLight(0xfff8eb,0x59666a,1.3);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe6c6,3);sun.position.set(-7,12,8);sun.castShadow=true;sun.shadow.mapSize.set(mobileDevice?1024:2048,mobileDevice?1024:2048);sun.shadow.camera.left=-18;sun.shadow.camera.right=18;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-18;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight(0xd5e6ff,.7);fill.position.set(8,7,-8);scene.add(fill);
const lightingSettings={time:78,brightness:100};
const ceilingLightsList=[];
function applyLighting(){
 const t=lightingSettings.time/100,b=lightingSettings.brightness/100;
 const nightColor=new THREE.Color(0xffb978),dayColor=new THREE.Color(0xffefd9);
 sun.color.copy(nightColor).lerp(dayColor,t);sun.intensity=(.12+2.88*t)*b;
 fill.intensity=(.04+.66*t)*b;
 hemi.intensity=(.18+1.12*t)*b;
 scene.background.copy(new THREE.Color(0x121a27)).lerp(new THREE.Color(0xa6b1b1),t);
 renderer.toneMappingExposure=.78+.38*b;
 for(const l of ceilingLightsList){l.intensity=l.userData.baseIntensity*(.35+.9*(1-t))*b}
 const label=t<.18?'Ночь':t<.42?'Вечер':t<.68?'Закат':'День';
 const el=document.getElementById('timeLabel');if(el)el.textContent=label;
}
const rgbeLoader=new RGBELoader();
let indoorEnvironment=scene.environment,outdoorEnvironment=null;
rgbeLoader.load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_03_1k.hdr',tex=>{
 const gen=new THREE.PMREMGenerator(renderer);indoorEnvironment=gen.fromEquirectangular(tex).texture;scene.environment=indoorEnvironment;tex.dispose();gen.dispose();
},undefined,()=>{});
rgbeLoader.load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/meadow_2_1k.hdr',tex=>{
 const gen=new THREE.PMREMGenerator(renderer);outdoorEnvironment=gen.fromEquirectangular(tex).texture;tex.dispose();gen.dispose();
},undefined,()=>{});
function texture(kind,base){
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);let seed=kind==='wood'?17:kind==='floor'?29:41;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 if(kind==='wood'){for(let i=0;i<1100;i++){const y=rand()*512;x.strokeStyle='rgba(40,25,12,'+(rand()*.08)+')';x.lineWidth=.3+rand()*1.7;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(120,y-8,350,y+9,512,y+(rand()-.5)*8);x.stroke()}}
 else{for(let i=0;i<18000;i++){const v=rand()>.5?255:0;x.fillStyle='rgba('+v+','+v+','+v+','+(rand()*.065)+')';const s=rand()*2+.3;x.fillRect(rand()*512,rand()*512,s,s)}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
}
const tex={wall:texture('wall','#e8e3d8'),warm:texture('wall','#d8cbbc'),oak:texture('wood','#9a704c'),darkOak:texture('wood','#4c3527'),floor:texture('floor','#ad8965')};
const pbrLoader=new THREE.TextureLoader();
function loadPBR(material,slug,repeat=[2,2]){
 const base='https://dl.polyhaven.org/file/ph-assets/Textures/';
 const apply=(kind,ext,cb)=>{
  pbrLoader.load(base+kind+'/2k/'+slug+'/'+slug+'_'+(kind==='jpg'?'diff':'nor_gl')+'_2k.'+ext,t=>{
   t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   if(kind==='jpg')t.colorSpace=THREE.SRGBColorSpace;
   cb(t);
  },undefined,()=>{});
 };
 pbrLoader.load(base+'jpg/2k/'+slug+'/'+slug+'_diff_2k.jpg',t=>{
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());material.map=t;material.needsUpdate=true;
 },undefined,()=>{});
 pbrLoader.load(base+'png/2k/'+slug+'/'+slug+'_nor_gl_2k.png',t=>{
  t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());material.normalMap=t;material.normalScale.set(.38,.38);material.needsUpdate=true;
 },undefined,()=>{});
 pbrLoader.load(base+'jpg/2k/'+slug+'/'+slug+'_rough_2k.jpg',t=>{
  t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());material.roughnessMap=t;material.needsUpdate=true;
 },undefined,()=>{});
}

const M={
 wall:new THREE.MeshStandardMaterial({map:tex.wall,roughness:.9}),warmWall:new THREE.MeshStandardMaterial({map:tex.warm,roughness:.9}),
 floor:new THREE.MeshStandardMaterial({map:tex.floor,roughness:.74}),wood:new THREE.MeshStandardMaterial({map:tex.oak,roughness:.66}),darkWood:new THREE.MeshStandardMaterial({map:tex.darkOak,roughness:.58}),
 metal:new THREE.MeshStandardMaterial({color:0x343b3e,metalness:.75,roughness:.3}),black:new THREE.MeshStandardMaterial({color:0x242729,metalness:.35,roughness:.32}),
 fabric:new THREE.MeshStandardMaterial({color:0xb8ab9a,roughness:.96}),fabricDark:new THREE.MeshStandardMaterial({color:0x727b78,roughness:.96}),linen:new THREE.MeshStandardMaterial({color:0xe6ded0,roughness:.96}),
 glass:new THREE.MeshPhysicalMaterial({color:0xb7d2d7,metalness:0,roughness:.07,transmission:.75,thickness:.08,transparent:true,opacity:.5}),
 ceramic:new THREE.MeshStandardMaterial({color:0xe5e2d9,roughness:.25}),leaf:new THREE.MeshStandardMaterial({color:0x4c7550,roughness:.85}),leaf2:new THREE.MeshStandardMaterial({color:0x78935c,roughness:.85})
};
loadPBR(M.wall,'white_plaster_02',[2.5,1.8]);
loadPBR(M.warmWall,'white_plaster_02',[2.5,1.8]);
loadPBR(M.floor,'wood_floor',[3.5,2.5]);
loadPBR(M.wood,'oak_veneer_02',[2,1.4]);
loadPBR(M.darkWood,'oak_veneer_02',[2,1.4]);
const boxGeo=new THREE.BoxGeometry(1,1,1);let view='inside',level=0,mode='edit',furniture=[],selected=null,wallGroup=null,floorGroup=null,ceilingGroup=null,facadeGroup=null,windowGroups=[],wallMeshes=[],architecture=[],wallOverrides={},customWalls=[],saveTimer=null;
const keys={},moveKeys={forward:false,back:false,left:false,right:false};const isTouch=mobileDevice;
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();moveHistory(e.shiftKey?1:-1);return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();moveHistory(1);return}keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()},{passive:false});
window.addEventListener('keyup',e=>{keys[e.code]=false});
window.addEventListener('blur',()=>{for(const k of Object.keys(keys))keys[k]=false;for(const k of Object.keys(moveKeys))moveKeys[k]=false});
let yaw=0,pitch=0,locked=false,orbit={target:new THREE.Vector3(0,1.2,0),radius:14,theta:.7,phi:1.13},pointerStart=null,activePointer=null,drag=null;
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),hitPoint=new THREE.Vector3();let activeBase=0;
function cube(parent,mat,pos,size){const m=new THREE.Mesh(boxGeo,mat);m.position.set(...pos);m.scale.set(...size);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function geo(parent,g,mat,pos,scale){const m=new THREE.Mesh(g,mat);m.position.set(...pos);if(scale)m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function group(){const g=new THREE.Group();houseRoot.add(g);return g}
function removeGroup(g){if(!g)return;houseRoot.remove(g);g.traverse(o=>{if(o.geometry&&o.geometry!==boxGeo)o.geometry.dispose()})}
function makeWall(parent,x,z,w,d,h=3.05,mat=M.wall,opts={}){
 const id=opts.id||('L'+level+'W'+architecture.length);
 const root=new THREE.Group();root.position.set(x,activeBase+h/2,z);
 root.userData={editable:true,kind:'wall',id,name:opts.custom?'Новая перегородка':'Перегородка',category:'Архитектура',level,custom:!!opts.custom,customColor:null};
 parent.add(root);architecture.push(root);
 const saved=wallOverrides[id];
 if(saved){if(saved.position)root.position.fromArray(saved.position);if(saved.rotation!==undefined)root.rotation.y=saved.rotation;if(saved.scale)root.scale.fromArray(saved.scale);if(saved.hidden)root.visible=false;if(saved.color)root.userData.customColor=saved.color}
 const put=(p,size)=>{const m=cube(root,mat,p,size);wallMeshes.push(m);return m};
 const doorable=!opts.noDoor&&Math.max(w,d)<8&&Math.min(w,d)<.25&&Math.max(w,d)>1.5;
 if(!doorable){put([0,0,0],[w,h,d]);return root}
 const gap=.96;
 if(w<d){
  const seg=(d-gap)/2;
  put([0,0,-(gap/2+seg/2)],[w,h,seg]);put([0,0,(gap/2+seg/2)],[w,h,seg]);
  put([0,1.05,0],[w,.95,gap]);
  for(const zOff of [-gap/2,gap/2])cube(root,M.darkWood,[0,-.45,zOff],[Math.max(.09,w*.55),2.1,.065]);
  cube(root,M.darkWood,[0,1.525,0],[Math.max(.09,w*.55),.07,gap]);
 }else{
  const seg=(w-gap)/2;
  put([-(gap/2+seg/2),0,0],[seg,h,d]);put([(gap/2+seg/2),0,0],[seg,h,d]);
  put([0,1.05,0],[gap,.95,d]);
  for(const xOff of [-gap/2,gap/2])cube(root,M.darkWood,[xOff,-.45,0],[.065,2.1,Math.max(.09,d*.55)]);
  cube(root,M.darkWood,[0,1.525,0],[gap,.07,Math.max(.09,d*.55)]);
 }
 if(root.userData.customColor)root.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();o.material.color.set(root.userData.customColor)}});
 return root
}
function floorSurface(parent,x,z,w,d,mat=M.floor,y=-.12){const m=geo(parent,new THREE.PlaneGeometry(w,d),mat,[x,y,z]);m.rotation.x=-Math.PI/2;return m}
function addWindow(parent,x,y,z,w,h){
 const id='L'+level+'_WIN_'+x.toFixed(2)+'_'+y.toFixed(2);
 const root=new THREE.Group();root.position.set(x,y,z);
 root.userData={editable:true,kind:'window',id,name:'Оконный блок',category:'Остекление',level};
 parent.add(root);architecture.push(root);windowGroups.push(root);
 const saved=wallOverrides[id];
 if(saved){if(saved.position)root.position.fromArray(saved.position);if(saved.rotation!==undefined)root.rotation.y=saved.rotation;if(saved.scale)root.scale.fromArray(saved.scale);if(saved.hidden)root.visible=false}
 cube(root,M.glass,[0,0,0],[w,h,.055]);
 for(const xx of [-w/2,w/2])cube(root,M.black,[xx,0,0],[.055,h+.08,.09]);
 for(const yy of [-h/2,h/2])cube(root,M.black,[0,yy,0],[w,.055,.09]);
 cube(root,M.black,[0,0,0],[.025,h,.1]);
 return root;
}
function addLabel(parent,text,x,z,base){const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#19242bd8';ctx.fillRect(0,0,256,64);ctx.fillStyle='#fff';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText(text,128,40);const t=new THREE.CanvasTexture(c);const m=geo(parent,new THREE.PlaneGeometry(2.5,.62),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}),[x,base+.008,z]);m.rotation.x=-Math.PI/2}
function ceilingLights(parent,base){for(const [x,z] of [[-4,-3],[0,-3],[4,-3],[-4,3],[0,3],[4,3]]){cube(parent,M.metal,[x,base+3.03,z],[.48,.06,.24]);const l=new THREE.PointLight(0xffe2bd,8,7,2);l.userData.baseIntensity=8;ceilingLightsList.push(l);l.position.set(x,base+2.8,z);parent.add(l)}}
const defs=createFurnitureDefinitions({THREE,M,cube,geo});
function itemColor(g,c){g.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();o.material.color.set(c)}});g.userData.customColor=c}
const gltfLoader=new GLTFLoader();
const assetLoadStats={pending:0,loaded:0,failed:0};
function refreshAssetStatus(){
 const el=$('#assetStatus'),mobile=$('#assetStatusMobile');
 const label=assetLoadStats.pending?'3D-модели: загружаются '+assetLoadStats.pending:'3D-модели: '+assetLoadStats.loaded+' готовы'+(assetLoadStats.failed?' · ошибок '+assetLoadStats.failed:'');
 if(el){el.textContent=label;el.title='Загружено: '+assetLoadStats.loaded+'; не загрузилось: '+assetLoadStats.failed+'; в очереди: '+assetLoadStats.pending;}if(mobile)mobile.textContent=label;
}
const assetDBPromise=new Promise((resolve,reject)=>{
 const request=indexedDB.open('dreamHouseStudioAssets',1);
 request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('glb'))request.result.createObjectStore('glb')};
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
});
async function putGLB(id,blob){
 const db=await assetDBPromise;return new Promise((resolve,reject)=>{
  const tx=db.transaction('glb','readwrite');tx.objectStore('glb').put(blob,id);
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
 });
}
async function getGLB(id){
 if(!id)return null;const db=await assetDBPromise;return new Promise((resolve,reject)=>{
  const tx=db.transaction('glb','readonly'),req=tx.objectStore('glb').get(id);
  req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);
 });
}
function parseGLB(blob){
 return blob.arrayBuffer().then(buffer=>new Promise((resolve,reject)=>gltfLoader.parse(buffer,'',resolve,reject)));
}
async function addCustomGLB(blob,opts={}){
 const parsed=await parseGLB(blob),model=parsed.scene;
 model.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(model),center=bounds.getCenter(new THREE.Vector3());
 model.position.set(-center.x,-bounds.min.y,-center.z);
 const root=new THREE.Group();root.add(model);
 root.position.set(...(opts.position||[0,level===0?0:level===1?3.2:-3.2,0]));
 root.rotation.y=opts.rotation||0;const rootScale=opts.scale3||(Array.isArray(opts.scale)?opts.scale:[opts.scale||1,opts.scale||1,opts.scale||1]);root.scale.set(...rootScale);
 root.userData={editable:true,id:opts.id||crypto.randomUUID(),assetId:opts.assetId||crypto.randomUUID(),type:'custom-glb',name:opts.name||'Моя 3D-модель',category:'Импортированная модель',level:opts.level??level,customColor:opts.color||null};
 if(opts.color)itemColor(root,opts.color);
 houseRoot.add(root);furniture.push(root);return root;
}

function addItem(type,pos,opts={}){
 const d=defs[type];if(!d)return null;
 const g=new THREE.Group(),fallback=d[2]();g.add(fallback);
 g.position.set(...pos);g.rotation.y=opts.rotation||0;const objectScale=opts.scale3||(Array.isArray(opts.scale)?opts.scale:[opts.scale||1,opts.scale||1,opts.scale||1]);g.scale.set(...objectScale);
 g.userData={editable:true,id:opts.id||crypto.randomUUID(),type,name:d[0],category:d[1],level:opts.level??level,customColor:opts.color||null,assetLoaded:false};
 if(opts.color)itemColor(g,opts.color);
 houseRoot.add(g);furniture.push(g);
 const asset=realisticAssets[type];
 if(asset){
  assetLoadStats.pending++;refreshAssetStatus();
  gltfLoader.load(asset.url,(result)=>{
   assetLoadStats.pending=Math.max(0,assetLoadStats.pending-1);assetLoadStats.loaded++;refreshAssetStatus();
   if(!scene.getObjectById(g.id))return;
   const model=result.scene;model.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
   const axis=asset.axis||'x',factor=asset.target/size[axis];
   model.scale.setScalar(factor);
   model.position.set(-center.x*factor,-bounds.min.y*factor,-center.z*factor);
   model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
   g.remove(fallback);g.add(model);g.userData.assetLoaded=true;g.userData.assetSource=asset.url;
   if(g.userData.customColor)itemColor(g,g.userData.customColor);
  },undefined,(error)=>{
   assetLoadStats.pending=Math.max(0,assetLoadStats.pending-1);assetLoadStats.failed++;
   g.userData.assetLoaded=false;g.userData.assetError=true;
   console.warn('3D model failed to load:',type,asset.url,error);refreshAssetStatus();
  });
 }
 return g
}
function serialize(){return furniture.map(o=>({id:o.userData.id,type:o.userData.type,assetId:o.userData.assetId||null,name:o.userData.name||null,level:o.userData.level,position:o.position.toArray(),rotation:o.rotation.y,scale:o.scale.x,scale3:o.scale.toArray(),color:o.userData.customColor||null}))}

const historyManager={entries:[],index:-1,restoring:false};
function projectSnapshot(){return {v:4,level,view,furniture:serialize(),walls:wallOverrides,customWalls,finishes,facadeSettings,lightingSettings}}
function updateHistoryButtons(){
 $('#undoBtn').disabled=historyManager.index<=0;
 $('#redoBtn').disabled=historyManager.index<0||historyManager.index>=historyManager.entries.length-1;
}
function recordHistory(){
 if(historyManager.restoring)return;
 const snap=JSON.stringify(projectSnapshot());
 if(historyManager.index>=0&&historyManager.entries[historyManager.index]===snap){updateHistoryButtons();return}
 historyManager.entries=historyManager.entries.slice(0,historyManager.index+1);
 historyManager.entries.push(snap);
 if(historyManager.entries.length>40)historyManager.entries.shift();
 historyManager.index=historyManager.entries.length-1;
 updateHistoryButtons();
}
async function moveHistory(delta){
 const next=historyManager.index+delta;
 if(next<0||next>=historyManager.entries.length)return;
 const state=JSON.parse(historyManager.entries[next]);
 historyManager.restoring=true;
 try{await loadProjectData(state);historyManager.index=next}
 catch(err){console.error(err);toast('Не удалось восстановить это состояние')}
 finally{historyManager.restoring=false;updateHistoryButtons()}
}

function defaults(){const a=[
 ['sofa',[0,0,-3.55],Math.PI/2,0],['armchair',[.55,0,-1.55],Math.PI/2,0],['rug',[0,0,-3.55],Math.PI/2,0],['tv',[2.35,0,-3.55],-Math.PI/2,0],['fireplace',[-1.95,0,-2.45],Math.PI/2,0],
 ['plant',[5.3,0,-4.5],0,0],['dining',[1.5,0,1.5],0,0],['kitchenIsland',[0,0,3.9],0,0],
 ['kitchenCabinet',[-1.9,0,4.9],0,0],['kitchenCabinet',[-.7,0,4.9],0,0],['kitchenCabinet',[.5,0,4.9],0,0],
 ['lamp',[-5.7,0,-1.7],0,0],['desk',[-5,0,3.35],0,0],['bed',[-4.8,0,-2.6],0,0],
 ['wardrobe',[-6.0,0,-.8],0,0],['bed',[4.9,0,3.4],0,0],['wardrobe',[6.0,0,4.5],0,0],['plant',[-6,0,4],0,0],
 ['shower',[-6.25,0,-4.7],0,0],['sink',[-4.9,0,-4.85],0,0],['toilet',[-3.65,0,-4.8],0,0],
 ['shower',[4.2,0,-3.8],0,0],['sink',[5.35,0,-4.8],0,0],['toilet',[6.35,0,-3.9],0,0],
 ['bed',[-4.8,3.2,2.4],0,1],['desk',[-4.9,3.2,-2.7],0,1],['wardrobe',[-6,3.2,4.2],0,1],
 ['bed',[4.8,3.2,-2.7],3.14,1],['desk',[5.5,3.2,-4.2],3.14,1],['wardrobe',[6.2,3.2,-1.0],0,1],
 ['shower',[-6.25,3.2,4.8],0,1],['sink',[-4.9,3.2,4.85],0,1],['toilet',[-3.65,3.2,4.8],0,1],
 ['shower',[4.1,3.2,4.8],0,1],['sink',[5.4,3.2,4.85],0,1],['toilet',[6.35,3.2,4.8],0,1],
 ['sofa',[-4.8,-3.2,-2.5],0,2],['plant',[-6,-3.2,4.2],0,2],['shelf',[-4.7,-3.2,3.5],0,2],
 ['sauna',[4.7,-3.2,-2.7],0,2],['pool',[4.8,-3.2,3.7],0,2]
 ];
 for(const [t,p,r,l] of a)addItem(t,p,{rotation:r,level:l})}
function addFloatingStairs(parent,base){
 const g=new THREE.Group();parent.add(g);g.userData.kind='staircase';
 const timber=M.darkWood,steel=M.metal,up=new THREE.Vector3(0,1,0);
 function bar(a,b,r,material){
  const dir=new THREE.Vector3().subVectors(b,a),len=dir.length();
  const m=geo(g,new THREE.CylinderGeometry(r,r,len,10),material,a.clone().add(b).multiplyScalar(.5).toArray());
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m;
 }
 const flights=[{x:-.64,z0:1.55,dir:-1,y0:0,side:-1},{x:.64,z0:-.93,dir:1,y0:1.6,side:1}];
 for(const f of flights){
  for(let i=0;i<9;i++){
   const y=base+f.y0+(i+1)*.178,z=f.z0+f.dir*i*.31;
   cube(g,timber,[f.x,y,z],[1.02,.105,.29]);
   cube(g,steel,[f.x,y-.13,z],[.12,.12,.12]);
  }
  const p1=new THREE.Vector3(f.x,base+f.y0+.13,f.z0+.12);
  const p2=new THREE.Vector3(f.x,base+f.y0+1.72,f.z0+f.dir*8*.31);
  bar(p1,p2,.055,steel);
  const handX=f.x+f.side*.5;
  for(let i=0;i<=8;i++){
   const y=base+f.y0+(i+1)*.178,z=f.z0+f.dir*i*.31;
   bar(new THREE.Vector3(handX,y-.05,z),new THREE.Vector3(handX,y+.78,z),.025,steel);
  }
  const start=new THREE.Vector3(handX,base+f.y0+.88,f.z0);
  const end=new THREE.Vector3(handX,base+f.y0+2.42,f.z0+f.dir*8*.31);
  bar(start,end,.045,timber);
 }
 cube(g,timber,[0,base+1.64,-.93],[1.72,.13,1.15]);
 for(let x=-.86;x<=.86;x+=.24)bar(new THREE.Vector3(x,base+1.7,-.35),new THREE.Vector3(x,base+2.55,-.35),.022,steel);
 bar(new THREE.Vector3(-.9,base+2.55,-.35),new THREE.Vector3(.9,base+2.55,-.35),.045,timber);
 return g;
}
function buildRoom(f){
 activeBase=f===0?0:f===1?3.2:-3.2;wallMeshes=[];architecture=[];windowGroups=[];wallGroup=group();floorGroup=group();
 floorSurface(floorGroup,0,0,15,12,M.floor,activeBase-.12);
 makeWall(wallGroup,-7.42,0,.16,12);makeWall(wallGroup,7.42,0,.16,12);
 // Garden elevation: five window openings are cut into the wall, not placed over a solid surface.
 const windowXs=[-5.4,-2.7,0,2.7,5.4],windowW=2.15,windowBottom=.62,windowTop=2.48;
 let wallCursor=-7.42;
 const addWallPiece=(x,y,z,w,h,d)=>{
  if(w<=.02||h<=.02)return;
  const panel=cube(wallGroup,M.wall,[x,y,z],[w,h,d]);wallMeshes.push(panel);return panel;
 };
 for(const x of windowXs){
  const left=x-windowW/2,right=x+windowW/2;
  addWallPiece((wallCursor+left)/2,activeBase+1.525,-5.92,left-wallCursor,3.05,.16);
  addWallPiece(x,activeBase+windowBottom/2,-5.92,windowW,windowBottom,.16);
  addWallPiece(x,activeBase+(windowTop+3.05)/2,-5.92,windowW,3.05-windowTop,.16);
  addWindow(wallGroup,x,activeBase+(windowBottom+windowTop)/2,-5.81,windowW,windowTop-windowBottom);
  wallCursor=right;
 }
 addWallPiece((wallCursor+7.42)/2,activeBase+1.525,-5.92,7.42-wallCursor,3.05,.16);
 if(f===0){
   const opening=1.08,sideWidth=(14.84-opening)/2,sideCenter=(opening+sideWidth)/2;
   makeWall(wallGroup,-sideCenter,5.92,sideWidth,.16,3.05,M.wall,{noDoor:true});
   makeWall(wallGroup,sideCenter,5.92,sideWidth,.16,3.05,M.wall,{noDoor:true});
   cube(wallGroup,M.darkWood,[-opening/2,activeBase+1.11,5.82],[.075,2.22,.10]);
   cube(wallGroup,M.darkWood,[opening/2,activeBase+1.11,5.82],[.075,2.22,.10]);
   cube(wallGroup,M.darkWood,[0,activeBase+2.22,5.82],[opening+.15,.075,.10]);
  }else{
   makeWall(wallGroup,0,5.92,14.84,.16,3.05,M.wall,{noDoor:true});
  }
 if(f===0){
  makeWall(wallGroup,-2.55,-2.95,.14,5.8);makeWall(wallGroup,-4.92,1.25,4.75,.14);makeWall(wallGroup,-.12,1.25,4.85,.14);makeWall(wallGroup,2.65,2.95,.14,5.7);makeWall(wallGroup,4.95,-1.25,4.8,.14);makeWall(wallGroup,5.55,-3.65,3.7,.14);
  addLabel(wallGroup,'ГОСТИНАЯ',0,-2.6,activeBase);addLabel(wallGroup,'КАБИНЕТ МАМЫ',-5,3.3,activeBase);addLabel(wallGroup,'ЗОНА МАМЫ',-5,-2.7,activeBase);addLabel(wallGroup,'ГОСТЕВАЯ',5,3.5,activeBase);addLabel(wallGroup,'КУХНЯ · СТОЛОВАЯ',0,2.2,activeBase);
 }else if(f===1){
  makeWall(wallGroup,0,-2.1,.14,7.5);makeWall(wallGroup,-3.35,1.8,6.6,.14);makeWall(wallGroup,3.35,1.8,6.6,.14);makeWall(wallGroup,0,5.1,6.7,.14);
  addLabel(wallGroup,'ТВОЙ КАБИНЕТ',-5,-2.8,activeBase);addLabel(wallGroup,'ТВОЯ СПАЛЬНЯ',-5,3.6,activeBase);addLabel(wallGroup,'КОМНАТА БРАТА',5,-2.8,activeBase);addLabel(wallGroup,'ЛИЧНАЯ ЗОНА',5,3.7,activeBase);
 }else{
  makeWall(wallGroup,0,-2.1,.14,7.5);makeWall(wallGroup,-3.35,1.8,6.6,.14);makeWall(wallGroup,3.35,1.8,6.6,.14);makeWall(wallGroup,0,5.1,6.7,.14);
  addLabel(wallGroup,'УНИВЕРСАЛЬНАЯ',-5,-2.8,activeBase);addLabel(wallGroup,'ИНЖЕНЕРНАЯ',-5,3.7,activeBase);addLabel(wallGroup,'САУНА',5,-2.8,activeBase);addLabel(wallGroup,'БАССЕЙН 3 × 5',5,3.7,activeBase);
  
 }
 for(const cw of customWalls.filter(w=>w.level===f))makeWall(wallGroup,cw.x,cw.z,cw.w,cw.d,cw.h,M.wall,{id:cw.id,custom:true});
 if(f===0||f===2){const stair=addFloatingStairs(wallGroup,activeBase);stair.userData={editable:true,kind:'staircase',id:'STAIR_'+f,name:'Лестница',category:'Архитектура',level:f};const saved=wallOverrides[stair.userData.id];if(saved){if(saved.position)stair.position.fromArray(saved.position);if(saved.rotation!==undefined)stair.rotation.y=saved.rotation;if(saved.scale)stair.scale.fromArray(saved.scale);if(saved.hidden)stair.visible=false}architecture.push(stair)}
 ceilingGroup=group();
 const ceiling=geo(ceilingGroup,new THREE.PlaneGeometry(15,12),new THREE.MeshStandardMaterial({map:tex.wall,color:0xe9e5dc,roughness:.94,side:THREE.DoubleSide}),[0,activeBase+3.08,0]);ceiling.rotation.x=-Math.PI/2;
 ceilingLights(ceilingGroup,activeBase);ceilingGroup.visible=mode==='walk';
}
function facade(){
 windowGroups=[];architecture=[];
 const g=group();facadeGroup=g;
 g.scale.set(facadeSettings.scaleX||1,facadeSettings.scaleY||1,facadeSettings.scaleZ||1);
 const wall=new THREE.MeshStandardMaterial({color:facadeSettings.wall,roughness:.84});
 const dark=new THREE.MeshStandardMaterial({color:facadeSettings.roof,roughness:.52,metalness:.22});
 const wood=new THREE.MeshStandardMaterial({color:facadeSettings.wood,roughness:.72});
 const stone=new THREE.MeshStandardMaterial({color:0x777a76,roughness:.92});
 const roofMat=new THREE.MeshStandardMaterial({color:facadeSettings.roof,roughness:.46,metalness:.25,side:THREE.DoubleSide});
 loadPBR(wall,'white_plaster_02',[2.5,1.8]);loadPBR(wood,'oak_veneer_02',[2,1.4]);
 g.userData={wall,dark,wood,stone,roofMat};
 const halfW=7.25,halfD=5.75,frontZ=5.86,sideX=7.36,thick=.24;
 const floorH=3.15,upperBase=3.25;
 // Floors and roof bearing slab
 cube(g,stone,[0,-.08,0],[14.72,.22,11.72]);
 cube(g,dark,[0,3.18,0],[14.82,.18,11.82]);
 cube(g,dark,[0,6.45,0],[14.82,.18,11.82]);
 // Front wall with actual openings: lower storey has two windows + front door
 function frontStorey(base,height,openings){
  let cursor=-halfW;
  const addPanel=(left,right,bottom,top)=>{
   if(right-left<.02||top-bottom<.02)return;
   cube(g,wall,[(left+right)/2,(bottom+top)/2,frontZ],[right-left,top-bottom,thick]);
  };
  for(const op of [...openings].sort((a,b)=>a.x-b.x)){
   const left=op.x-op.w/2,right=op.x+op.w/2;
   addPanel(cursor,left,base,base+height);
   addPanel(left,right,base,op.bottom);
   addPanel(left,right,op.top,base+height);
   cursor=right;
  }
  addPanel(cursor,halfW,base,base+height);
 }
 const lowerOpenings=[
  {id:'F_WIN_L',x:-4.65,w:2.9,bottom:1.02,top:2.86},
  {id:'F_MAIN_DOOR',x:0,w:1.08,bottom:0,top:2.22,door:true},
  {id:'F_WIN_R',x:4.65,w:2.9,bottom:1.02,top:2.86}
 ];
 const upperXs=[-5.15,-1.72,1.72,5.15];
 const upperOpenings=upperXs.map((x,i)=>({id:'F_UP_WIN_'+i,x,w:2.35,bottom:4.18,top:6.08}));
 frontStorey(0,floorH,lowerOpenings);
 frontStorey(upperBase,3.15,upperOpenings);
 // Rear wall is solid; add recess joints and timber accent panels
 cube(g,wall,[0,1.575,-halfD],[14.5,3.15,thick]);
 cube(g,wall,[0,4.825,-halfD],[14.5,3.15,thick]);
 // Side walls with real window cut-outs on the right elevation
 cube(g,wall,[-halfW,1.575,0],[thick,3.15,11.5]);
 cube(g,wall,[-halfW,4.825,0],[thick,3.15,11.5]);
 function sideStorey(base,height,openings){
  let cursor=-halfD;
  const addPanel=(left,right,bottom,top)=>{
   if(right-left<.02||top-bottom<.02)return;
   cube(g,wall,[sideX,(bottom+top)/2,(left+right)/2],[thick,top-bottom,right-left]);
  };
  for(const op of [...openings].sort((a,b)=>a.z-b.z)){
   const left=op.z-op.w/2,right=op.z+op.w/2;
   addPanel(cursor,left,base,base+height);
   addPanel(left,right,base,op.bottom);
   addPanel(left,right,op.top,base+height);
   cursor=right;
  }
  addPanel(cursor,halfD,base,base+height);
 }
 const sideLower=[-3.65,0,3.65].map((z,i)=>({id:'F_SIDE_WIN_'+z.toFixed(1)+'_0',z,w:2.25,bottom:1.18,top:2.7}));
 const sideUpper=[-3.65,0,3.65].map((z,i)=>({id:'F_SIDE_WIN_'+z.toFixed(1)+'_1',z,w:2.25,bottom:4.48,top:5.98}));
 sideStorey(0,3.15,sideLower);sideStorey(upperBase,3.15,sideUpper);
 function registerWindow(id,x,y,z,w,h,name='Фасадный оконный блок',rotation=0){
  const root=new THREE.Group();root.position.set(x,y,z);root.rotation.y=rotation;
  root.userData={editable:true,kind:'window',id,name,category:'Остекление',level:0};
  g.add(root);architecture.push(root);windowGroups.push(root);
  const saved=wallOverrides[id];
  if(saved){if(saved.position)root.position.fromArray(saved.position);if(saved.rotation!==undefined)root.rotation.y=saved.rotation;if(saved.scale)root.scale.fromArray(saved.scale);if(saved.hidden)root.visible=false}
  cube(root,M.glass,[0,0,0],[w,h,.055]);
  for(const xx of [-w/2,w/2])cube(root,dark,[xx,0,.045],[.07,h+.08,.11]);
  for(const yy of [-h/2,h/2])cube(root,dark,[0,yy,.045],[w+.08,.07,.11]);
  cube(root,dark,[0,0,.045],[.035,h,.11]);
  return root;
 }
 // Front windows are centered precisely inside their wall cut-outs
 for(const op of [...lowerOpenings,...upperOpenings].filter(o=>!o.door)){
  const y=(op.bottom+op.top)/2;
  registerWindow(op.id,op.x,y,frontZ,op.w,op.top-op.bottom);
 }
 // Side windows rotate their local XY plane into the X-facing wall
 for(const op of [...sideLower,...sideUpper]){
  registerWindow(op.id,sideX,(op.bottom+op.top)/2,op.z,op.w,op.top-op.bottom,'Боковой оконный блок',Math.PI/2);
 }
 // Main entrance door, editable and pivoted around the left jamb
 const doorRoot=new THREE.Group();doorRoot.position.set(-.54,1.11,frontZ+.08);
 doorRoot.userData={editable:true,kind:'door',id:'F_MAIN_DOOR',name:'Входная дверь',category:'Входная группа',level:0};
 g.add(doorRoot);architecture.push(doorRoot);
 const doorSaved=wallOverrides.F_MAIN_DOOR;
 if(doorSaved){if(doorSaved.position)doorRoot.position.fromArray(doorSaved.position);if(doorSaved.rotation!==undefined)doorRoot.rotation.y=doorSaved.rotation;if(doorSaved.scale)doorRoot.scale.fromArray(doorSaved.scale);if(doorSaved.hidden)doorRoot.visible=false}
 cube(doorRoot,M.darkWood,[.54,0,0],[1.04,2.18,.13]);
 cube(doorRoot,wood,[.54,.02,.072],[.88,1.96,.025]);
 cube(doorRoot,dark,[.54,.59,.092],[.7,.74,.025]);
 cube(doorRoot,M.metal,[.89,-.02,.16],[.035,.16,.035]);
 // Frame and threshold remain fixed while the leaf rotates
 cube(g,dark,[-.54,1.11,frontZ+.02],[.08,2.28,.13]);
 cube(g,dark,[.54,1.11,frontZ+.02],[.08,2.28,.13]);
 cube(g,dark,[0,2.27,frontZ+.02],[1.16,.08,.13]);
 cube(g,stone,[0,.035,frontZ+.2],[1.25,.07,.38]);
 // Timber accent on front facade and around entrance
 const panel1=cube(g,wood,[-2.15,1.58,6.015],[1.55,3.0,.10]);panel1.userData.kind='facadeWood';
 const panel2=cube(g,wood,[2.15,1.58,6.015],[1.55,3.0,.10]);panel2.userData.kind='facadeWood';
 for(let x=-1.55;x<=1.55;x+=.22)cube(g,wood,[x,2.63,6.0],[.12,.72,.07]);
 // Covered entry canopy and deck
 cube(g,dark,[0,3.62,6.35],[4.0,.2,1.45]);
 cube(g,dark,[-1.78,1.82,6.93],[.12,3.4,.12]);cube(g,dark,[1.78,1.82,6.93],[.12,3.4,.12]);
 cube(g,wood,[0,.06,7.85],[9.5,.12,3.6]);
 for(let x=-4.15;x<=4.15;x+=.55)cube(g,dark,[x,.48,9.52],[.035,.88,.035]);
 cube(g,dark,[0,.94,9.52],[8.5,.07,.07]);
 // Modern gable roof, slopes to both eaves (no flat roof)
 const gableGeometry=(x)=>{
  const geometry=new THREE.BufferGeometry();
  const ridgeY=6.62+facadeSettings.roofPitch;
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([x,6.48,-5.72,x,6.48,5.72,x,ridgeY,0],3));
  geometry.computeVertexNormals();return geometry;
 };
 geo(g,gableGeometry(-7.27),wall,[0,0,0]);geo(g,gableGeometry(7.27),wall,[0,0,0]);
 const roofGeometry=new THREE.BufferGeometry();
 roofGeometry.setAttribute('position',new THREE.Float32BufferAttribute([
  -7.55,6.62,5.86,7.55,6.62,5.86,7.55,6.62+facadeSettings.roofPitch,0,
  -7.55,6.62,5.86,7.55,6.62+facadeSettings.roofPitch,0,-7.55,6.62+facadeSettings.roofPitch,0,
  -7.55,6.62,-5.86,7.55,6.62+facadeSettings.roofPitch,0,7.55,6.62,-5.86,
  -7.55,6.62,-5.86,-7.55,6.62+facadeSettings.roofPitch,0,7.55,6.62+facadeSettings.roofPitch,0
 ],3));
 roofGeometry.computeVertexNormals();
 const roof=geo(g,roofGeometry,roofMat,[0,0,0]);roof.userData.kind='roof';
 cube(g,dark,[0,6.62,5.88],[15.2,.12,.16]);cube(g,dark,[0,6.62,-5.88],[15.2,.12,.16]);cube(g,dark,[0,6.62+facadeSettings.roofPitch,0],[15.2,.12,.12]);
 // Landscaping and path
 const lawn=new THREE.MeshStandardMaterial({color:0x67745e,roughness:1}),paver=new THREE.MeshStandardMaterial({color:0x9b9b91,roughness:.9});
 cube(g,lawn,[0,-.23,-4],[42,.2,34]);cube(g,paver,[0,-.08,14],[9.5,.14,9]);
 for(let x of [-12,12])for(let z of [-9,-3,3,10]){
  geo(g,new THREE.CylinderGeometry(.18,.28,2.8,12),M.darkWood,[x,1.3,z]);
  geo(g,new THREE.ConeGeometry(1.7,4.8,9),M.leaf,[x,4.2,z]);
 }
 for(let x of [-5,0,5]){const l=new THREE.PointLight(0xffd9ab,25,8,2);l.position.set(x,2.8,6.4);g.add(l)}
 return g;
}
function updateInspector(o){selected=o;$('#inspectorEmpty').hidden=!!o;$('#selectedInfo').hidden=!o;if(!o)return;$('#selectedTitle').textContent=o.userData.name;$('#selectedType').textContent=o.userData.category+' · '+['1 этаж','2 этаж','Подвал'][o.userData.level??0];$('#objectColor').value=o.userData.customColor||'#9b8064';$('#objectScale').value=o.scale.x;$('#objectScaleX').value=o.scale.x;$('#objectScaleY').value=o.scale.y;$('#objectScaleZ').value=o.scale.z;$('#objectRotation').value=o.rotation.y;$('#objectX').value=o.position.x;$('#objectY').value=o.position.y;$('#objectZ').value=o.position.z}
function persist(){for(const w of architecture)wallOverrides[w.userData.id]={position:w.position.toArray(),rotation:w.rotation.y,scale:w.scale.toArray(),hidden:!w.visible,color:w.userData.customColor||null};const d={v:4,level,view,furniture:serialize(),walls:wallOverrides,customWalls,finishes,facadeSettings,lightingSettings};localStorage.setItem('dreamHouseStudio',JSON.stringify(d));$('#saveStatus').textContent='Сохранено локально';recordHistory()}
function scheduleSave(){clearTimeout(saveTimer);$('#saveStatus').textContent='Сохранение…';saveTimer=setTimeout(persist,400)}
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),1900)}
const finishes={wall:'#e8e3d8',floor:'#ad8965',wood:'#9a704c'},facadeSettings={wall:'#e4e0d6',wood:'#9b704d',roof:'#303940',scaleX:1,scaleY:1,scaleZ:1,roofPitch:.96};
function paint(mat,c){mat.color.set(c);mat.needsUpdate=true}
function swatches(id,items,fn){const el=$(id);el.innerHTML='';for(const a of items){const b=document.createElement('button');b.className='swatch';b.innerHTML='<i style="background:'+a.c+'"></i><span>'+a.n+'</span>';b.onclick=()=>fn(a.c);el.append(b)}}
swatches('#wallSwatches',[{n:'Белый',c:'#e8e3d8'},{n:'Айвори',c:'#eee7da'},{n:'Песок',c:'#d8cbbc'},{n:'Серый',c:'#a8aba7'}],c=>{finishes.wall=c;paint(M.wall,c);paint(M.warmWall,c);scheduleSave();toast('Цвет стен изменён')});
swatches('#floorSwatches',[{n:'Дуб',c:'#ad8965'},{n:'Светлый',c:'#d0b998'},{n:'Орех',c:'#694a35'},{n:'Камень',c:'#777a78'}],c=>{finishes.floor=c;paint(M.floor,c);scheduleSave();toast('Пол обновлён')});
swatches('#woodSwatches',[{n:'Дуб',c:'#9a704c'},{n:'Орех',c:'#4c3527'},{n:'Мёд',c:'#b88754'},{n:'Графит',c:'#343b40'}],c=>{finishes.wood=c;paint(M.wood,c);scheduleSave();toast('Дерево обновлено')});
swatches('#facadeSwatches',[{n:'Светлый',c:'#e4e0d6'},{n:'Песочный',c:'#c6b8a4'},{n:'Графит',c:'#4b5255'},{n:'Серо-беж.',c:'#aaa99f'}],c=>{facadeSettings.wall=c;if(facadeGroup)facadeGroup.userData.wall.color.set(c);persist();toast('Фасад обновлён')});
swatches('#exteriorWoodSwatches',[{n:'Натур.',c:'#9b704d'},{n:'Тёмный',c:'#4e392d'},{n:'Мёд',c:'#b98958'},{n:'Чёрный',c:'#30383b'}],c=>{facadeSettings.wood=c;if(facadeGroup)facadeGroup.userData.wood.color.set(c);persist()});
swatches('#roofSwatches',[{n:'Графит',c:'#303940'},{n:'Чёрный',c:'#1e2428'},{n:'Коричн.',c:'#55463a'},{n:'Серый',c:'#858887'}],c=>{facadeSettings.roof=c;if(facadeGroup)facadeGroup.userData.roofMat.color.set(c);persist()});
function addFurniture(type){const b=level===0?0:level===1?3.2:-3.2;const o=addItem(type,[0,b,0],{level});setMode('edit');updateInspector(o);scheduleSave();toast(o.userData.name+' добавлен: перетащи в нужное место')}
$$('[data-item]').forEach(b=>b.onclick=()=>addFurniture(b.dataset.item));
function selectDelete(){if(!selected)return;const architectural=['wall','window','staircase','door'].includes(selected.userData.kind);if(architectural){selected.visible=false;wallOverrides[selected.userData.id]={position:selected.position.toArray(),rotation:selected.rotation.y,scale:selected.scale.toArray(),hidden:true,color:selected.userData.customColor||null}}else{houseRoot.remove(selected);const i=furniture.indexOf(selected);if(i>=0)furniture.splice(i,1)}updateInspector(null);scheduleSave();toast(architectural?'Архитектурный элемент скрыт':'Предмет удалён')}
$('#deleteItem').onclick=selectDelete;
$('#duplicateItem').onclick=()=>{if(!selected)return;const u=selected.userData;if(u.kind==='window'){const o=selected.clone(true);o.userData={...u,id:'COPY_'+crypto.randomUUID(),name:u.name+' (копия)'};o.position.x+=1.0;selected.parent.add(o);architecture.push(o);windowGroups.push(o);updateInspector(o);scheduleSave();return}if(['wall','staircase','door'].includes(u.kind)){toast('Этот элемент можно перемещать и изменять размер');return}const o=addItem(u.type,[selected.position.x+.8,selected.position.y,selected.position.z+.5],{level:u.level,rotation:selected.rotation.y,scale:selected.scale.x,scale3:selected.scale.toArray(),color:u.customColor});updateInspector(o);scheduleSave()};
$('#objectColor').oninput=e=>{if(selected){itemColor(selected,e.target.value);scheduleSave()}};
$('#objectScale').oninput=e=>{if(selected){selected.scale.setScalar(+e.target.value);$('#objectScaleX').value=selected.scale.x;$('#objectScaleY').value=selected.scale.y;$('#objectScaleZ').value=selected.scale.z;scheduleSave()}};
$('#objectScaleX').oninput=e=>{if(selected){selected.scale.x=+e.target.value;scheduleSave()}};
$('#objectScaleY').oninput=e=>{if(selected){selected.scale.y=+e.target.value;scheduleSave()}};
$('#objectScaleZ').oninput=e=>{if(selected){selected.scale.z=+e.target.value;scheduleSave()}};
$('#objectRotation').oninput=e=>{if(selected){selected.rotation.y=+e.target.value;scheduleSave()}};
$('#objectX').oninput=e=>{if(selected){selected.position.x=+e.target.value;scheduleSave()}};
$('#objectY').oninput=e=>{if(selected){selected.position.y=+e.target.value;scheduleSave()}};
$('#objectZ').oninput=e=>{if(selected){selected.position.z=+e.target.value;scheduleSave()}};
function ray(ev,objectsToTest){const r=host.getBoundingClientRect();pointer.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(objectsToTest,true)}
function pick(ev){const hits=ray(ev,[...furniture.filter(o=>o.visible&&o.userData.level===level),...architecture.filter(o=>o.visible)]);if(!hits.length)return null;let o=hits[0].object;while(o&&!o.userData.editable)o=o.parent;return o||null}
function planePoint(ev,yOverride=null){const r=host.getBoundingClientRect();pointer.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(pointer,camera);const y=yOverride??((level===0?0:level===1?3.2:-3.2)-.03);const p=new THREE.Plane(new THREE.Vector3(0,1,0),-y);return raycaster.ray.intersectPlane(p,hitPoint)?hitPoint.clone():null}
function orbitCamera(){const t=orbit.target,r=orbit.radius,p=orbit.phi,a=orbit.theta;camera.position.set(t.x+r*Math.sin(p)*Math.sin(a),t.y+r*Math.cos(p),t.z+r*Math.sin(p)*Math.cos(a));camera.lookAt(t)}

function refreshRoomJump(){
 const sel=$('#roomJump');if(!sel)return;
 const stops=roomStops[level]||[];
 sel.innerHTML='<option value="">Быстрый переход к комнате…</option>'+stops.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
 sel.value='';
}
function applyRoomStop(id){
 const stop=(roomStops[level]||[]).find(s=>s.id===id);if(!stop)return;
 const base=level===0?0:level===1?3.2:-3.2;
 camera.position.set(stop.x,base+1.68,stop.z);yaw=stop.yaw||0;pitch=0;
 camera.rotation.set(pitch,yaw,0,'YXZ');
 $('#roomJump').value=id;
}
function jumpToRoom(id){
 if(mode!=='walk')setMode('walk');
 applyRoomStop(id);
}
function setMode(m){if(m==='walk'&&view==='outside'){toast('Для фасада используй вращение сцены; прогулка доступна внутри дома');return}if(m==='walk'&&planView)togglePlan();mode=m;if(ceilingGroup)ceilingGroup.visible=m==='walk';const roomSelect=$('#roomJump');roomSelect.hidden=m!=='walk';roomSelect.style.display=m==='walk'?'block':'none';$$('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));if(m==='walk'){updateInspector(null);refreshRoomJump();const first=(roomStops[level]||[])[0];if(first)applyRoomStop(first.id);if(!isTouch)toast('WASD — движение · мышь — обзор · Esc — курсор');}else{document.exitPointerLock?.();$('#roomJump').hidden=true;toast('Редактор: выбирай и перетаскивай мебель')}}
function addCustomWall(){
 if(view!=='inside'||!wallGroup){toast('Выбери интерьер и этаж');return}
 const x=THREE.MathUtils.clamp(Math.round(camera.position.x*2)/2,-4.8,4.8);
 const z=THREE.MathUtils.clamp(Math.round((camera.position.z-1.8)*2)/2,-3.9,3.9);
 const wall={id:'L'+level+'C'+crypto.randomUUID(),level,x,z,w:.14,d:4.0,h:3.05};
 customWalls.push(wall);
 const obj=makeWall(wallGroup,wall.x,wall.z,wall.w,wall.d,wall.h,M.wall,{id:wall.id,custom:true});
 updateInspector(obj);scheduleSave();toast('Перегородка создана: измени размер и положение справа');
}
$('#addWallBtn').onclick=addCustomWall;
function renderLevel(){
 planView=false;camera=perspectiveCamera;$('#planBtn').classList.remove('active');
 if(wallGroup){removeGroup(wallGroup);wallGroup=null}if(floorGroup){removeGroup(floorGroup);floorGroup=null}if(ceilingGroup){removeGroup(ceilingGroup);ceilingGroup=null}ceilingLightsList.length=0;
 furniture.forEach(o=>o.visible=o.userData.level===level);
 if(view==='inside'){if(facadeGroup){removeGroup(facadeGroup);facadeGroup=null}if(indoorEnvironment)scene.environment=indoorEnvironment;buildRoom(level);scene.background.set(0xa6b1b1);scene.fog=new THREE.Fog(0xa6b1b1,30,75);
 const b=level===0?0:level===1?3.2:-3.2;camera.position.set(0,b+1.7,5.1);yaw=0;pitch=0;camera.lookAt(0,b+1.65,0);orbit.target.set(0,b+1.2,0);orbit.radius=14;orbit.theta=.7;orbit.phi=1.13;
 $('#sceneLabel').textContent=['ИНТЕРЬЕР · ПЕРВЫЙ ЭТАЖ','ИНТЕРЬЕР · ВТОРОЙ ЭТАЖ','ПОДВАЛ · ЛИЧНАЯ И ТЕХНИЧЕСКАЯ ЗОНА'][level];if(mode==='walk'){refreshRoomJump();const first=(roomStops[level]||[])[0];if(first)applyRoomStop(first.id);}applyLighting();}
 updateInspector(null);render();
}
function togglePlan(){
 if(mode!=='edit'){toast('Перейди в режим дизайнера, чтобы открыть план');return}
 if(view!=='inside'){toast('2D-план доступен для выбранного этажа');return}
 if(!planView){
  planView=true;const base=level===0?0:level===1?3.2:-3.2;
  planCamera.position.set(0,base+32,0);planCamera.up.set(0,0,-1);planCamera.lookAt(0,base,0);
  camera=planCamera;$('#planBtn').classList.add('active');
  $('#sceneLabel').textContent=['ПЛАН 2D · ПЕРВЫЙ ЭТАЖ','ПЛАН 2D · ВТОРОЙ ЭТАЖ','ПЛАН 2D · ПОДВАЛ'][level];
 }else{
  planView=false;camera=perspectiveCamera;const base=level===0?0:level===1?3.2:-3.2;
  camera.position.set(0,base+1.7,5.1);camera.lookAt(0,base+1.65,0);camera.up.set(0,1,0);
  $('#planBtn').classList.remove('active');
  $('#sceneLabel').textContent=['ИНТЕРЬЕР · ПЕРВЫЙ ЭТАЖ','ИНТЕРЬЕР · ВТОРОЙ ЭТАЖ','ПОДВАЛ · ЛИЧНАЯ И ТЕХНИЧЕСКАЯ ЗОНА'][level];
 }
 render();
}
function renderExterior(){planView=false;camera=perspectiveCamera;$('#planBtn').classList.remove('active');if(wallGroup){removeGroup(wallGroup);wallGroup=null}if(floorGroup){removeGroup(floorGroup);floorGroup=null}if(ceilingGroup){removeGroup(ceilingGroup);ceilingGroup=null}ceilingLightsList.length=0;furniture.forEach(o=>o.visible=false);if(!facadeGroup)facade();if(outdoorEnvironment)scene.environment=outdoorEnvironment;camera.position.set(18,12,21);camera.lookAt(0,3,0);orbit.target.set(0,3,0);orbit.radius=29;orbit.theta=.7;orbit.phi=1.18;scene.background.set(0x9da9a9);scene.fog=new THREE.Fog(0x9da9a9,45,120);applyLighting();$('#sceneLabel').textContent='ФАСАД · ОБЩИЙ ВИД ДОМА';updateInspector(null);render()}
function render(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);
 if(camera.isOrthographicCamera){const halfH=8,aspect=w/h;camera.left=-halfH*aspect;camera.right=halfH*aspect;camera.top=halfH;camera.bottom=-halfH}
 else camera.aspect=w/h;
 camera.updateProjectionMatrix();renderPass.camera=camera;ssaoPass.camera=camera;composer.setSize(w,h);composer.render()}
function onPointerDown(e){if(e.target.closest('button'))return;activePointer=e.pointerId;pointerStart={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};host.setPointerCapture?.(e.pointerId);
 if(mode==='edit'){const o=pick(e);if(o){updateInspector(o);drag={object:o,point:planePoint(e,o.userData.kind==='window'?o.position.y:null)}}else updateInspector(null)}
}
function onPointerMove(e){if(!pointerStart||e.pointerId!==activePointer)return;const dx=e.clientX-pointerStart.lastX,dy=e.clientY-pointerStart.lastY;if(Math.abs(e.clientX-pointerStart.x)+Math.abs(e.clientY-pointerStart.y)>5)pointerStart.moved=true;
 if(mode==='edit'){if(drag){const p=planePoint(e,drag.object.userData.kind==='window'?drag.object.position.y:null);if(p){const dx=p.x-(drag.point?.x??p.x),dz=p.z-(drag.point?.z??p.z);drag.object.position.x=THREE.MathUtils.clamp(drag.object.position.x+dx/houseRoot.scale.x,view==='outside'?-10:-6.5,view==='outside'?10:6.5);drag.object.position.z=THREE.MathUtils.clamp(drag.object.position.z+dz/houseRoot.scale.z,view==='outside'?-10:-6.5,view==='outside'?10:6.5);drag.point=p;$('#objectX').value=drag.object.position.x;$('#objectZ').value=drag.object.position.z}}else if(pointerStart.moved&&planView){const pan=.025/planCamera.zoom;planCamera.position.x-=dx*pan;planCamera.position.z+=dy*pan;planCamera.updateMatrixWorld()}else if(pointerStart.moved&&!planView){orbit.theta-=dx*.006;orbit.phi=THREE.MathUtils.clamp(orbit.phi+dy*.005,.18,Math.PI-.18);orbitCamera()}}
 else if(mode==='edit'&&view==='outside'&&pointerStart.moved){orbit.theta-=dx*.006;orbit.phi=THREE.MathUtils.clamp(orbit.phi+dy*.005,.18,Math.PI-.18);orbitCamera()}
 else if(mode==='walk'&&isTouch){yaw-=dx*.0045;pitch=THREE.MathUtils.clamp(pitch-dy*.0035,-1.15,1.15);camera.rotation.set(pitch,yaw,0,'YXZ')}
 pointerStart.lastX=e.clientX;pointerStart.lastY=e.clientY}
function onPointerUp(e){if(drag&&activePointer===e.pointerId){scheduleSave();drag=null}pointerStart=null;activePointer=null}
host.addEventListener('pointerdown',onPointerDown);host.addEventListener('pointermove',onPointerMove);host.addEventListener('pointerup',onPointerUp);host.addEventListener('pointercancel',()=>{pointerStart=null;drag=null;activePointer=null});
host.addEventListener('wheel',e=>{if(mode!=='edit')return;if(planView){planCamera.zoom=THREE.MathUtils.clamp(planCamera.zoom*Math.exp(-e.deltaY*.001),.45,3.8);planCamera.updateProjectionMatrix();render()}else{orbit.radius=THREE.MathUtils.clamp(orbit.radius+e.deltaY*.012,4,36);orbitCamera()}},{passive:true});
host.addEventListener('click',()=>{if(mode==='walk'&&!isTouch&&!locked)renderer.domElement.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement});
document.addEventListener('mousemove',e=>{if(mode!=='walk'||!locked)return;yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0018,-1.15,1.15);camera.rotation.set(pitch,yaw,0,'YXZ')});
$$('#mobilePad button').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();moveKeys[k]=true;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>moveKeys[k]=false))});
$$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$$('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;$$('[data-view]').forEach(x=>x.classList.toggle('active',x===b));$('#facadeControls').hidden=view!=='outside';$('#left').style.display=view==='outside'?'none':'';if(view==='outside')renderExterior();else renderLevel();persist()});
$$('[data-level]').forEach(b=>b.onclick=()=>{level=Number(b.dataset.level);$$('[data-level]').forEach(x=>x.classList.toggle('active',x===b));renderLevel();scheduleSave()});

function refreshFacadeGeometry(){
 const pos=camera.position.clone(),quat=camera.quaternion.clone(),up=camera.up.clone();
 if(facadeGroup){removeGroup(facadeGroup);facadeGroup=null}
 facade();camera.position.copy(pos);camera.quaternion.copy(quat);camera.up.copy(up);render();persist();
}
for(const [id,key] of [['facadeScaleX','scaleX'],['facadeScaleY','scaleY'],['facadeScaleZ','scaleZ']]){
 const el=$('#'+id);el.value=facadeSettings[key]??1;
 el.oninput=()=>{facadeSettings[key]=Number(el.value);if(facadeGroup)facadeGroup.scale.set(facadeSettings.scaleX,facadeSettings.scaleY,facadeSettings.scaleZ);scheduleSave()};
}
$('#roofPitch').value=facadeSettings.roofPitch??.96;
$('#roofPitch').oninput=e=>{facadeSettings.roofPitch=Number(e.target.value);scheduleSave()};
$('#roofPitch').onchange=refreshFacadeGeometry;
$('#timeOfDay').value=lightingSettings.time;$('#sceneBrightness').value=lightingSettings.brightness;applyLighting();
$('#timeOfDay').oninput=e=>{lightingSettings.time=Number(e.target.value);applyLighting();scheduleSave()};
$('#sceneBrightness').oninput=e=>{lightingSettings.brightness=Number(e.target.value);applyLighting();scheduleSave()};
$('#toggleWindows').onclick=()=>{const show=windowGroups.some(o=>o.visible);windowGroups.forEach(o=>o.visible=!show);toast(show?'Остекление скрыто':'Остекление показано');scheduleSave()};
$('#resetLayout').onclick=()=>{if(!confirm('Вернуть стандартную расстановку?'))return;furniture.forEach(o=>houseRoot.remove(o));furniture=[];defaults();renderLevel();scheduleSave();toast('Расстановка восстановлена')};
$('#clearFurniture').onclick=()=>{furniture.filter(o=>o.userData.level===level).forEach(o=>{houseRoot.remove(o);furniture.splice(furniture.indexOf(o),1)});updateInspector(null);scheduleSave();toast('Мебель удалена с этажа')};
$('#saveNow').onclick=()=>{persist();toast('Проект сохранён в этом браузере')};
$('#exportBtn').onclick=async()=>{
 try{
  const zip=new JSZip(),items=serialize(),d={v:4,level,view,furniture:items,walls:wallOverrides,customWalls,finishes,facadeSettings,lightingSettings};
  zip.file('project.json',JSON.stringify(d,null,2));
  for(const item of items.filter(x=>x.type==='custom-glb')){
   const blob=await getGLB(item.assetId);if(blob)zip.file('assets/'+item.assetId+'.glb',blob);
  }
  const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:5}});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='dom-mechty-project.zip';a.click();URL.revokeObjectURL(url);toast('Проект и 3D-модели экспортированы');
 }catch(err){console.error(err);toast('Не удалось экспортировать проект')}
};
$('#importBtn').onclick=()=>$('#importFile').click();
$('#importModelBtn').onclick=()=>$('#modelFile').click();
$('#modelFile').onchange=async e=>{
 const files=[...e.target.files];if(!files.length)return;
 for(const f of files){
  try{
   const assetId=crypto.randomUUID();await putGLB(assetId,f);
   const item=await addCustomGLB(f,{assetId,name:f.name.replace(/\.glb$/i,'')});
   updateInspector(item);toast('3D-модель добавлена в сцену');
  }catch(err){console.error(err);toast('Не удалось загрузить GLB')}
 }
 scheduleSave();e.target.value='';
};
async function loadProjectData(d){
 if(!Array.isArray(d.furniture))throw Error('invalid project');
 furniture.forEach(o=>houseRoot.remove(o));furniture=[];
 for(const o of d.furniture){
  if(o.type==='custom-glb'){
   let blob=await getGLB(o.assetId);
   if(!blob)throw Error('missing asset '+o.assetId);
   await addCustomGLB(blob,{id:o.id,assetId:o.assetId,name:o.name,level:o.level,position:o.position,rotation:o.rotation,scale:o.scale,scale3:o.scale3,color:o.color});
  }else addItem(o.type,o.position,{id:o.id,level:o.level,rotation:o.rotation,scale:o.scale,scale3:o.scale3,color:o.color});
 }
 if(d.finishes)Object.assign(finishes,d.finishes);if(d.facadeSettings)Object.assign(facadeSettings,d.facadeSettings);if(d.lightingSettings)Object.assign(lightingSettings,d.lightingSettings);applyLighting();
 if(d.walls)wallOverrides=d.walls;if(d.customWalls)customWalls=d.customWalls;level=Number(d.level||0);view=d.view==='outside'?'outside':'inside';
 $$('[data-level]').forEach(b=>b.classList.toggle('active',Number(b.dataset.level)===level));
 $$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));$('#facadeControls').hidden=view!=='outside';$('#left').style.display=view==='outside'?'none':'';
 if(facadeGroup){removeGroup(facadeGroup);facadeGroup=null}if(view==='outside')renderExterior();else renderLevel();persist();toast('Проект импортирован');
}
$('#importFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  let d;
  if(f.name.toLowerCase().endsWith('.zip')){
   const zip=await JSZip.loadAsync(f);const project=zip.file('project.json');if(!project)throw Error('project.json missing');
   d=JSON.parse(await project.async('text'));
   for(const item of d.furniture.filter(x=>x.type==='custom-glb')){
    const asset=zip.file('assets/'+item.assetId+'.glb');if(asset)await putGLB(item.assetId,await asset.async('blob'));
   }
  }else d=JSON.parse(await f.text());
  await loadProjectData(d);
 }catch(err){console.error(err);toast('Не удалось импортировать. Проверь ZIP проекта и файлы GLB.')}
 e.target.value='';
};
$('#undoBtn').onclick=()=>moveHistory(-1);$('#redoBtn').onclick=()=>moveHistory(1);
$('#planBtn').onclick=togglePlan;$('#roomJump').onchange=e=>jumpToRoom(e.target.value);
$('#openLeft').onclick=()=>$('#left').classList.toggle('open');$('#openRight').onclick=()=>$('#right').classList.toggle('open');
async function restore(){try{
 const d=JSON.parse(localStorage.getItem('dreamHouseStudio')||'null');
 if(d&&Array.isArray(d.furniture)){
  for(const o of d.furniture){
   if(o.type==='custom-glb'){const blob=await getGLB(o.assetId);if(blob)await addCustomGLB(blob,{id:o.id,assetId:o.assetId,name:o.name,level:o.level,position:o.position,rotation:o.rotation,scale:o.scale,scale3:o.scale3,color:o.color})}
   else addItem(o.type,o.position,{id:o.id,level:o.level,rotation:o.rotation,scale:o.scale,scale3:o.scale3,color:o.color});
  }
  if(d.walls)wallOverrides=d.walls;if(d.customWalls)customWalls=d.customWalls;if(d.finishes)Object.assign(finishes,d.finishes);if(d.facadeSettings)Object.assign(facadeSettings,d.facadeSettings);if(d.lightingSettings)Object.assign(lightingSettings,d.lightingSettings);applyLighting();level=Number(d.level||0);
 }else defaults();
 }catch(e){console.error(e);defaults()}
}
let startupFailed=false;
try{
 await restore();
 $('#timeOfDay').value=lightingSettings.time;
 $('#sceneBrightness').value=lightingSettings.brightness;
 applyLighting();renderLevel();setMode('edit');persist();
}catch(err){
 startupFailed=true;
 console.error('House Studio startup failed:',err);
 const overlay=$('#loading');
 overlay.style.display='grid';
 overlay.innerHTML='<div class="card"><b>Не удалось запустить 3D-дом</b><p id="startupError" style="font-size:11px;color:#d4dadd"></p><button id="startupRetry" class="tab active" style="margin-top:12px">Перезагрузить проект</button></div>';
 $('#startupError').textContent=String(err?.message||err);
 $('#startupRetry').onclick=()=>location.reload();
}

function canWalkTo(x,z){
 const radius=.22,y=camera.position.y;
 for(const m of wallMeshes){
  let visible=true;for(let p=m;p;p=p.parent){if(!p.visible){visible=false;break}}
  if(!visible)continue;
  const b=new THREE.Box3().setFromObject(m);
  if(y>b.min.y-.15&&y<b.max.y+.15&&x+radius>b.min.x&&x-radius<b.max.x&&z+radius>b.min.z&&z-radius<b.max.z)return false;
 }
 for(const o of furniture){
  if(!o.visible||o.userData.level!==level||['rug','plant','lamp','tv'].includes(o.userData.type))continue;
  const b=new THREE.Box3().setFromObject(o);
  if(y>b.min.y+.05&&y<b.max.y+.2&&x+radius>b.min.x&&x-radius<b.max.x&&z+radius>b.min.z&&z-radius<b.max.z)return false;
 }
 return true
}

function animate(){requestAnimationFrame(animate);if(mode==='walk'){const f=isTouch?Number(moveKeys.forward)-Number(moveKeys.back):Number(keys.KeyW)-Number(keys.KeyS),s=isTouch?Number(moveKeys.right)-Number(moveKeys.left):Number(keys.KeyD)-Number(keys.KeyA);if(f||s){const v=new THREE.Vector3(s,0,-f).normalize().multiplyScalar((keys.ShiftLeft?5:2.6)/60).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);const nx=THREE.MathUtils.clamp(camera.position.x+v.x,-7,7),nz=THREE.MathUtils.clamp(camera.position.z+v.z,-5.4,5.4);if(canWalkTo(nx,camera.position.z))camera.position.x=nx;if(canWalkTo(camera.position.x,nz))camera.position.z=nz}}renderPass.camera=camera;ssaoPass.camera=camera;composer.render()}
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;if(camera.isOrthographicCamera){const halfH=8,aspect=w/h;camera.left=-halfH*aspect;camera.right=halfH*aspect;camera.top=halfH;camera.bottom=-halfH}else camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);composer.setSize(w,h)}
addEventListener('resize',resize);const viewportResizeObserver=new ResizeObserver(()=>resize());viewportResizeObserver.observe(host);requestAnimationFrame(resize);if(!startupFailed)$('#loading').style.display='none';resize();animate();
