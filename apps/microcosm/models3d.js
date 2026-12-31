// Microcosm 3D models: loads the real GLB files, scales each to its REAL size (1 unit = 1 metre), and gives every instance the same animation interface.
import * as THREE from './lib/three.module.min.js';
import {GLTFLoader} from './lib/loaders/GLTFLoader.js';
import * as SU from './lib/utils/SkeletonUtils.js';
export {THREE};
const H_ANIM={idle:'Idle',walk:'Walking',run:'Running'};
// dog_dog_over = Meshy "Dog-Idle01" (lowest motion; the deer has only this one), dog_chigouliang = Meshy "Dog-Eat"
const A_ANIM={idle:'dog_dog_over',walk:'dog_walk',run:'dog_run',eat:'dog_chigouliang'};
// dim: 'h' = standing height, 'l' = body length (longest horizontal side). size in metres. yaw = turn so the model's front points along +X.
export const SPEC={
 man:{file:'hunter_male_35.glb',dim:'h',size:1.75,yaw:Math.PI/2,anim:H_ANIM,label:'Hunter (man)'},
 woman:{file:'hunter_female_30.glb',dim:'h',size:1.65,yaw:Math.PI/2,anim:H_ANIM,label:'Hunter (woman)'},
 child:{file:'child_8.glb',dim:'h',size:1.25,yaw:Math.PI/2,anim:H_ANIM,label:'Child (8)'},
 deer:{file:'deer.glb',dim:'l',size:1.8,yaw:Math.PI/2,anim:A_ANIM,label:'Deer'},
 wolf:{file:'wolf.glb',dim:'l',size:1.3,yaw:Math.PI/2,anim:A_ANIM,label:'Wolf'},
 bear:{file:'bear.glb',dim:'l',size:2.0,yaw:-Math.PI/2,anim:A_ANIM,label:'Brown bear'},
 bison:{file:'bison.glb',dim:'l',size:3.0,yaw:Math.PI/2,anim:A_ANIM,label:'Steppe bison'},
 lion:{file:'cave_lion.glb',dim:'l',size:2.5,yaw:Math.PI/2,anim:A_ANIM,label:'Cave lion'},
 hare:{file:'hare.glb',dim:'l',size:0.55,yaw:-Math.PI/2,anim:A_ANIM,label:'Hare'},
 eagle:{file:'eagle.glb',dim:'l',size:0.85,yaw:Math.PI,anim:null,label:'Golden eagle (perched)'},
 raven:{file:'raven.glb',dim:'l',size:0.6,yaw:Math.PI,anim:null,label:'Raven (perched)'},
 oak:{file:'oak_stylized.glb',dim:'h',size:8,yaw:0,anim:null,label:'Oak'},
 conifer:{file:'conifer_stylized.glb',dim:'h',size:9,yaw:0,anim:null,label:'Conifer'},
 pine:{file:'pine.glb',dim:'h',size:9.5,yaw:0,anim:null,label:'Pine'},
 birch:{file:'birch.glb',dim:'h',size:6.5,yaw:0,anim:null,label:'Birch'},
 rock:{file:'rock_moss.glb',dim:'l',size:2,yaw:0,anim:null,label:'Mossy rock'},
 bushg:{file:'bush_green.glb',dim:'l',size:1.5,yaw:0,anim:null,label:'Steppe bush'},
 bushb:{file:'bush_berry.glb',dim:'l',size:1.5,yaw:0,anim:null,label:'Berry bush'},
 camp:{file:'campfire_base.glb',dim:'l',size:1.15,yaw:0,anim:null,label:'Campfire logs'}
};
const loader=new GLTFLoader(),cache={};
export async function loadModel(kind,base='m3d/'){
 if(cache[kind])return cache[kind];
 const sp=SPEC[kind],gl=await loader.loadAsync(base+sp.file);
 const inner=gl.scene;inner.rotation.y=sp.yaw;
 const holder=new THREE.Group();holder.add(inner);holder.updateMatrixWorld(true);
 let b=new THREE.Box3().setFromObject(holder),sz=b.getSize(new THREE.Vector3());
 const cur=sp.dim==='h'?sz.y:Math.max(sz.x,sz.z),k=sp.size/cur;
 holder.scale.setScalar(k);holder.updateMatrixWorld(true);
 b=new THREE.Box3().setFromObject(holder);const c=b.getCenter(new THREE.Vector3());
 holder.position.set(-c.x,-b.min.y,-c.z);
 const root=new THREE.Group();root.add(holder);
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
 return cache[kind]={root,clips:gl.animations,sp,size:new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3())};
}
// one animated copy of a loaded model
export function spawn(kind){
 const m=cache[kind],obj=SU.clone(m.root),r={kind,obj,mixer:null,act:{},cur:null,state:null};
 if(m.sp.anim&&m.clips.length){r.mixer=new THREE.AnimationMixer(obj);for(const [s,n] of Object.entries(m.sp.anim)){const cl=m.clips.find(c=>c.name===n);if(cl)r.act[s]=r.mixer.clipAction(cl)}}
 r.play=(s,ts)=>{if(!r.mixer)return;const a=r.act[s]||r.act.idle;if(!a)return;if(r.cur!==a){if(r.cur)r.cur.fadeOut(.25);a.reset().fadeIn(.25).play();r.cur=a;r.state=s}a.timeScale=ts||1};
 r.update=dt=>{if(r.mixer)r.mixer.update(dt)};
 if(r.mixer){r.play('idle');r.mixer.update(Math.random()*3)}
 return r;
}
export async function loadAll(kinds,base,onp){let n=0;for(const k of kinds){await loadModel(k,base);n++;if(onp)onp(n,kinds.length)}}
