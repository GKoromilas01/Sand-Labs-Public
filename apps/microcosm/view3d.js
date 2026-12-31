// Microcosm 3D view. Reads the SAME simulation world as the 2D view (it never changes it). 1 world pixel = PXM metres; models are real size.
import {THREE,SPEC,loadAll,loadModel,spawn} from './models3d.js';
export const PXM=0.12;
const WPX=4000,HPX=2500,WM=WPX*PXM,HM=HPX*PXM;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const X3=x=>x*PXM-WM/2,Z3=y=>y*PXM-HM/2;
const TREE_KINDS=[['birch','oak'],['pine','conifer']];
const KINDS=['man','woman','child','deer','wolf','hare','bison','bear','lion','raven','eagle','birch','oak','pine','conifer'];
export async function createView3D(host,onProgress){
 await loadAll(KINDS,'m3d/',onProgress);
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none';host.insertBefore(cv,host.firstChild);
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.3,900);
 const hemi=new THREE.HemisphereLight(0xdfeeff,0x4a5a3a,.9),sun=new THREE.DirectionalLight(0xfff0d0,1.5);scene.add(hemi,sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const c=sun.shadow.camera;c.left=-45;c.right=45;c.top=45;c.bottom=-45;c.far=300}
 const fire=new THREE.PointLight(0xff9a3c,0,60,1.6);scene.add(fire);
 // ---- terrain: gentle hills, flat near the hearth, dips where the simulation has water ----
 let water=[],hx=WM/2,hz=HM/2,built=null;
 let wgrid=null;
 function buildWaterGrid(){wgrid={};for(const p of water){const r=p.r*PXM,R=r*1.6;for(let gx=Math.floor((p.x-R)/20);gx<=Math.floor((p.x+R)/20);gx++)for(let gz=Math.floor((p.z-R)/20);gz<=Math.floor((p.z+R)/20);gz++)(wgrid[gx+','+gz]||(wgrid[gx+','+gz]=[])).push(p)}}
 function height(x,z){let h=1.4+(noise(x*.012,z*.012)-.5)*1.4+(noise(x*.05,z*.05)-.5)*.3;const dh=Math.hypot(x-hx,z-hz);if(dh<28)h=1.4+(h-1.4)*Math.max(0,(dh-8)/20);
  const L=wgrid&&wgrid[Math.floor(x/20)+','+Math.floor(z/20)];if(L)for(const p of L){const d=Math.hypot(x-p.x,z-p.z),r=p.r*PXM;if(d<r*1.5){const t=clamp(1-(d-r*.6)/(r*.9),0,1);h-=(p.rv?1.9:p.sea?3.4:2.4)*t*t*(3-2*t)}}return h}
 const SEG=220,G=new THREE.PlaneGeometry(WM+160,HM+160,SEG,Math.round(SEG*HM/WM));G.rotateX(-Math.PI/2);
 const ground=new THREE.Mesh(G,new THREE.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
 const wat=new THREE.Mesh(new THREE.PlaneGeometry(WM+400,HM+400).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x3f7fa8,transparent:true,opacity:.62}));wat.position.y=0;scene.add(wat);
 const SEAC={Spring:[.43,.6,.29],Summer:[.37,.56,.24],Autumn:[.6,.54,.27],Winter:[.9,.93,.95]};
 let curSeason='';
 function paint(sea){if(sea===curSeason)return;curSeason=sea;const p=G.attributes.position,col=G.attributes.color||new THREE.BufferAttribute(new Float32Array(p.count*3),3),b=SEAC[sea]||SEAC.Summer;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),n=.85+noise(x*.2,z*.2)*.3;let r=b[0]*n,g=b[1]*n,bl=b[2]*n;if(y<.05&&sea!=='Winter'){r=.45;g=.4;bl=.3}col.setXYZ(i,r,g,bl)}G.setAttribute('color',col);col.needsUpdate=true}
 function rebuildTerrain(){buildWaterGrid();const p=G.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));p.needsUpdate=true;G.computeVertexNormals();curSeason=''}
 // ---- instanced scenery: trees (from the simulation's tree list), rocks, bushes ----
 const group=new THREE.Group();scene.add(group);let built_key='';
 function instKind(kind,list,jit){const m=loadedRoot(kind);const metas=[];m.updateMatrixWorld(true);m.traverse(o=>{if(o.isMesh)metas.push(o)});const out=[];
  for(const me of metas){const im=new THREE.InstancedMesh(me.geometry,me.material,Math.max(1,list.length));im.castShadow=true;im.receiveShadow=true;const d=new THREE.Object3D();
   list.forEach((t,i)=>{d.position.set(t.x,t.y,t.z);d.rotation.set(0,t.r,0);d.scale.setScalar(t.s);d.updateMatrix();im.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(d.matrix,me.matrixWorld))});im.count=list.length;im.instanceMatrix.needsUpdate=true;out.push(im)}return out}
 const roots={};function loadedRoot(k){if(!roots[k])roots[k]=spawn(k).obj;return roots[k]}
 let rng=1;const rnd=()=>{rng|=0;rng=rng+0x6D2B79F5|0;let t=Math.imul(rng^rng>>>15,1|rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const perch=[];let fishes=[],ambient=[],fireMesh=null,flame=null,rocksIM=null,bushIM=null,tufts=null;
 const blade=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<9;i++){const bx=128*(.1+.8*i/8),bh=128*(.45+Math.random()*.5);x.fillStyle=['#5f8f3a','#78a846','#4c7a2f','#8fb84f'][i%4];x.beginPath();x.moveTo(bx-5,128);x.quadraticCurveTo(bx,128-bh*.6,bx+4,128-bh);x.quadraticCurveTo(bx+2,128-bh*.5,bx+5,128);x.fill()}return new THREE.CanvasTexture(c)})();
 function buildScenery(w){
  while(group.children.length)group.remove(group.children[0]);perch.length=0;rng=w.seed*7+3||7;
  const tl=[[],[],[],[]];// birch oak pine conifer
  (w.trees||[]).forEach((t,i)=>{const x=X3(t.x),z=Z3(t.y),y=height(x,z);if(y<.25)return;const v=(t.k===1?2:0)+(i%2);tl[v].push({x,y,z,r:rnd()*6.28,s:(.8+(t.s-.8)*.8)*(t.k===1?.95:.9)})});
  ['birch','oak','pine','conifer'].forEach((k,i)=>instKind(k,tl[i]).forEach(m=>group.add(m)));
  // rocks 0.3-1.4 m (some big ones where birds perch), bushes ~1 m
  const rocks=[];for(let i=0;i<260;i++){const x=(rnd()-.5)*WM*.96,z=(rnd()-.5)*HM*.96,y=height(x,z);if(y<.2||Math.hypot(x-hx,z-hz)<14)continue;const s=.3+Math.pow(rnd(),3)*1.2;rocks.push({x,y:y+s*.15,z,r:rnd()*6,s,sy:.5+rnd()*.5})}
  const rgeo=new THREE.IcosahedronGeometry(1,0);rocksIM=new THREE.InstancedMesh(rgeo,new THREE.MeshLambertMaterial({color:0x8d8a84,flatShading:true}),Math.max(1,rocks.length));rocksIM.castShadow=rocksIM.receiveShadow=true;
  const d=new THREE.Object3D();rocks.forEach((r,i)=>{d.position.set(r.x,r.y,r.z);d.rotation.set(r.r,r.r*2,0);d.scale.set(r.s,r.s*r.sy,r.s*(.7+r.sy*.4));d.updateMatrix();rocksIM.setMatrixAt(i,d.matrix)});rocksIM.count=rocks.length;group.add(rocksIM);
  rocks.filter(r=>r.s>.9).slice(0,8).forEach(r=>perch.push({x:r.x,y:r.y+r.s*r.sy*.85,z:r.z}));
  const bushes=(w.food||[]).filter(f=>f.t==='b');bushIM=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.55,1),new THREE.MeshLambertMaterial({color:0x35602c,flatShading:true}),Math.max(1,bushes.length));bushIM.castShadow=true;
  bushes.forEach((f,i)=>{const x=X3(f.x),z=Z3(f.y);d.position.set(x,height(x,z)+.4,z);d.rotation.set(0,rnd()*6,0);d.scale.set(1.3,.9,1.2);d.updateMatrix();bushIM.setMatrixAt(i,d.matrix)});bushIM.count=bushes.length;group.add(bushIM);
  // grass tufts
  const P=[],U=[],I=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,c=Math.cos(a)*.35,s=Math.sin(a)*.35,o=P.length/3;P.push(-c,0,-s,c,0,s,c,.55,s,-c,.55,-s);U.push(0,0,1,0,1,1,0,1);I.push(o,o+1,o+2,o,o+2,o+3)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));tg.setIndex(I);tg.computeVertexNormals();
  tufts=new THREE.InstancedMesh(tg,new THREE.MeshLambertMaterial({map:blade,alphaTest:.5,side:THREE.DoubleSide}),4500);let n=0;
  for(let i=0;i<30000&&n<4500;i++){const x=hx+(rnd()-.5)*170,z=hz+(rnd()-.5)*170,y=height(x,z);if(y<.25)continue;d.position.set(x,y-.03,z);d.rotation.set(0,rnd()*6,0);d.scale.setScalar(.45+rnd()*.5);d.updateMatrix();tufts.setMatrixAt(n++,d.matrix)}tufts.count=n;tufts.receiveShadow=true;group.add(tufts);
  // hearth: ring of stones + flame
  for(let i=0;i<9;i++){const a=i/9*6.283,m=new THREE.Mesh(rgeo,new THREE.MeshLambertMaterial({color:0x6f675d,flatShading:true}));m.scale.set(.22,.14,.2);m.position.set(hx+Math.cos(a)*1.1,height(hx,hz)+.1,hz+Math.sin(a)*1.1);m.castShadow=true;group.add(m)}
  flame=new THREE.Mesh(new THREE.ConeGeometry(.35,1,8),new THREE.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:.9}));flame.position.set(hx,height(hx,hz)+.5,hz);group.add(flame);fire.position.set(hx,height(hx,hz)+1.4,hz);
  // fish in the ponds (flat pictures that swim; each pond only gets fish when it is deep enough for them)
  fishes=[];const tl2=new THREE.TextureLoader();const FS=[['trout',.4],['salmon',.8],['pike',.9]];
  w.water.filter(p=>!p.rv&&!p.sea).forEach((p,pi)=>{const R=p.r*PXM;FS.forEach(([nm,len],fi)=>{if(R<9&&len>.5)return;const tx=tl2.load('m3d/fish_'+nm+'.png');tx.repeat.x=-1;tx.offset.x=1;tx.colorSpace=THREE.SRGBColorSpace;
    const asp=nm==='trout'?.27:nm==='salmon'?.27:.29;const m=new THREE.Mesh(new THREE.PlaneGeometry(len,len*asp),new THREE.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3,side:THREE.DoubleSide}));scene.add(m);group.add(m);
    fishes.push({m,cx:X3(p.x),cz:Z3(p.y),rad:R*.45,a:rnd()*6.28,sp:(.25+rnd()*.35)/Math.max(R*.45,3),dir:rnd()<.5?1:-1,ph:rnd()*6,len})})});
  // ambient wildlife that the simulation does not contain (decoration only, never interacts)
  ambient.forEach(a=>scene.remove(a.r.obj));(ambient.birds||[]).forEach(b=>scene.remove(b.obj));ambient=[];
  const far=(min)=>{for(let g=0;g<200;g++){const x=(rnd()-.5)*WM*.9,z=(rnd()-.5)*HM*.9,y=height(x,z);if(y>.3&&y<2.6&&Math.hypot(x-hx,z-hz)>min)return{x,z,y}}return null};
  const add=(kind,n,min,sp,herd)=>{let c=far(min);for(let i=0;i<n&&c;i++){const o={x:c.x+(herd?(rnd()-.5)*10:0),z:c.z+(herd?(rnd()-.5)*10:0)};if(!herd)c=far(min);const r=spawn(kind);scene.add(r.obj);ambient.push({r,x:o.x,z:o.z,a:rnd()*6.28,t:rnd()*5,sp,vx:0,vz:0,state:'idle'})}};
    const birds=[];perch.forEach((p,i)=>{if(i>5)return;const kind=i%3===0?'eagle':'raven';const r=spawn(kind);r.obj.position.set(p.x,p.y,p.z);r.obj.rotation.y=rnd()*6.28;scene.add(r.obj);birds.push(r)});ambient.birds=birds;
 }
 // ---- creatures from the simulation ----
 const people=new Map(),deer=new Map(),wolves=new Map(),fauna=new Map();
 const ring=new THREE.Mesh(new THREE.RingGeometry(.7,.85,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.95,depthTest:false}));ring.renderOrder=5;ring.visible=false;scene.add(ring);

 const TRC=[0xe8683a,0x3b9ae1],TRH=['#f08a5a','#6ab8f2'],ringG=new THREE.RingGeometry(.5,.68,28).rotateX(-Math.PI/2),beltG=new THREE.TorusGeometry(.25,.045,6,18).rotateX(Math.PI/2);
 function mark(a,c,kind){const t=c.tribe===1?1:0;a.mark=new THREE.Object3D();
  const belt=new THREE.Mesh(beltG,new THREE.MeshLambertMaterial({color:TRC[t]}));belt.position.y=kind==='child'?.75:1.05;belt.scale.setScalar(kind==='child'?.7:1);a.r.obj.add(belt);
  const cn=document.createElement('canvas');cn.width=256;cn.height=52;const x=cn.getContext('2d');x.font='bold 30px system-ui,sans-serif';x.textAlign='center';x.lineWidth=6;x.strokeStyle='#000c';x.strokeText(c.name,128,36);x.fillStyle=TRH[t];x.fillText(c.name,128,36);
  const tx=new THREE.CanvasTexture(cn);tx.colorSpace=THREE.SRGBColorSpace;a.lab=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,sizeAttenuation:false}));a.lab.scale.set(.115,.0234,1);a.lab.renderOrder=6;scene.add(a.lab);
  // individual look: subtle skin/hair tone from the person's id
  const SK=[[1,.93,.86],[.86,.72,.6],[.7,.56,.45],[1,.96,.9]][(c.id*7)%4];a.r.obj.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.userData.tinted){o.material=o.material.clone();o.material.color.setRGB(SK[0],SK[1],SK[2]);o.userData.tinted=1}})}
 function actor(map,key,kind,x,z){let a=map.get(key);if(!a){const r=spawn(kind);scene.add(r.obj);a={r,x,z,yaw:0,spd:0,px:x,pz:z,kind};r.obj.position.set(x,height(x,z),z);map.set(key,a)}return a}
 function drive(a,tx,tz,dt,walkMax,runFrom,face){
  const k=1-Math.exp(-dt*10);a.px=a.x;a.pz=a.z;a.x+=(tx-a.x)*k;a.z+=(tz-a.z)*k;const dx=a.x-a.px,dz=a.z-a.pz,v=Math.hypot(dx,dz)/Math.max(dt,1e-4);a.spd+=(v-a.spd)*(1-Math.exp(-dt*6));
  if(v>.12){const want=Math.atan2(-dz,dx);let df=want-a.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));a.yaw+=df*(1-Math.exp(-dt*8))}
  const y=height(a.x,a.z);a.r.obj.position.set(a.x,y,a.z);a.r.obj.rotation.y=a.yaw;
  const s=a.spd;if(s<.25)a.r.play('idle',1);else if(s<runFrom)a.r.play('walk',clamp(s/1.35,.5,3));else a.r.play('run',clamp(s/4.2,.8,3));a.r.update(dt)}
 const ageH={};
 function frameWorld(w,dt,night){
  const seenP=new Set();
  for(const c of w.cr){seenP.add(c.id);const ay=c.age/3600,kind=ay<14?'child':c.sex==='f'?'woman':'man';let a=people.get(c.id);if(a&&a.kind!==kind){scene.remove(a.r.obj);if(a.mark)scene.remove(a.mark);if(a.lab)scene.remove(a.lab);people.delete(c.id);a=null}
   a=a||actor(people,c.id,kind,X3(c.x),Z3(c.y));const base=kind==='child'?1.25:kind==='woman'?1.65:1.75,h=kind==='child'?clamp(.5+ay*.075,.5,1.4):base*(ay>60?.96:1);const bd=c.bd||{w:1,hg:1},sc=h/base;a.r.obj.scale.set(sc*Math.pow(bd.w,.6),sc*bd.hg,sc*Math.pow(bd.w,.6));if(!a.mark)mark(a,c,kind);a.mark.position.set(a.x,height(a.x,a.z)+.05,a.z);a.lab.position.set(a.x,height(a.x,a.z)+h*bd.hg+.55,a.z);a.lab.visible=st.dist<110;
   drive(a,X3(c.x),Z3(c.y),dt,1.5,3.2);
   if(c.asleep){if(a.sl0===undefined)a.sl0=w.tick}else a.sl0=undefined;const longSleep=c.asleep&&a.sl0!==undefined&&w.tick-a.sl0>=45;a.lie=(a.lie||0)+((longSleep?1:0)-(a.lie||0))*Math.min(1,dt*2.5);if(a.lie>.02){a.r.obj.rotation.x=-Math.PI/2*.97*a.lie;a.r.obj.position.y+=.22*a.lie;if(longSleep)a.r.play('idle',.4)}else a.r.obj.rotation.x=0;a.c=c}
  for(const [id,a] of people)if(!seenP.has(id)){scene.remove(a.r.obj);if(a.mark)scene.remove(a.mark);if(a.lab)scene.remove(a.lab);people.delete(id)}
  const seenD=new Set();for(const d of w.animals){seenD.add(d.id);const a=actor(deer,d.id,'deer',X3(d.x),Z3(d.y));drive(a,X3(d.x),Z3(d.y),dt,2,4.2)}
  for(const [id,a] of deer)if(!seenD.has(id)){scene.remove(a.r.obj);deer.delete(id)}
  const seenF=new Set();for(const f of (w.fauna||[])){seenF.add(f.id);const kind=f.k==='fox'?'wolf':f.k;let a=actor(fauna,f.id,kind,X3(f.x),Z3(f.y));if(f.k==='fox'&&!a.sc){a.sc=1;a.r.obj.scale.setScalar(.6)}drive(a,X3(f.x),Z3(f.y),dt,1.6,4.5)}
  for(const [id,a] of fauna)if(!seenF.has(id)){scene.remove(a.r.obj);fauna.delete(id)}
  const seenW=new Set();w.preds.forEach((p,i)=>{seenW.add(i);const a=actor(wolves,i,'wolf',X3(p.x),Z3(p.y));drive(a,X3(p.x),Z3(p.y),dt,2,4.5)});
  for(const [id,a] of wolves)if(!seenW.has(id)){scene.remove(a.r.obj);wolves.delete(id)}
 }
 function frameAmbient(dt){
  for(const a of ambient){a.t-=dt;if(a.t<0){a.t=2+rnd()*5;const r=rnd();a.state=r<.45?'idle':'walk';a.a+=(rnd()-.5)*2.2}
   if(a.state==='walk'){const nx=a.x+Math.cos(a.a)*a.sp*dt,nz=a.z-Math.sin(a.a)*a.sp*dt,h=height(nx,nz);if(h<.25||h>3.2||Math.abs(nx)>WM/2-8||Math.abs(nz)>HM/2-8){a.a+=Math.PI*.7}else{a.x=nx;a.z=nz}}
   let df=a.a-(a.yaw||0);df=Math.atan2(Math.sin(df),Math.cos(df));a.yaw=(a.yaw||0)+df*(1-Math.exp(-dt*4));
   a.r.obj.position.set(a.x,height(a.x,a.z),a.z);a.r.obj.rotation.y=a.yaw;a.r.play(a.state,a.state==='walk'?clamp(a.sp/1.3,.6,2):1);a.r.update(dt)}
  (ambient.birds||[]).forEach((b,i)=>{b.obj.position.y+=0;});
 }
 // ---- camera: Age-of-Empires / Shattered Crowns style ----
 const st={x:hx,z:hz,yaw:.6,pitch:.55,dist:24};let follow=null;
 function applyCam(){st.pitch=clamp(st.pitch,.2,1.35);st.dist=clamp(st.dist,6,320);const ty=Math.max(0,height(st.x,st.z));cam.position.set(st.x+Math.sin(st.yaw)*Math.cos(st.pitch)*st.dist,ty+Math.sin(st.pitch)*st.dist,st.z+Math.cos(st.yaw)*Math.cos(st.pitch)*st.dist);cam.lookAt(st.x,ty+1,st.z)}
 let drag=null,onPick=null;
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{drag={b:e.button,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointerup',e=>{if(drag&&drag.b===0&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<5&&onPick)onPick(e.clientX,e.clientY);drag=null});
 cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
  if(drag.b===2){st.yaw-=dx*.006;st.pitch+=dy*.004}else{follow=null;const k=st.dist*.0016,fx=-Math.sin(st.yaw),fz=-Math.cos(st.yaw),rx=Math.cos(st.yaw),rz=-Math.sin(st.yaw);st.x-=rx*dx*k-fx*dy*k;st.z-=rz*dx*k-fz*dy*k;st.x=clamp(st.x,-WM/2,WM/2);st.z=clamp(st.z,-HM/2,HM/2)}});
 cv.addEventListener('wheel',e=>{e.preventDefault();st.dist*=e.deltaY>0?1.1:.91},{passive:false});
 function resize(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 addEventListener('resize',resize);
 const sky={day:new THREE.Color(0xbcd3dc),night:new THREE.Color(0x0b1424)};scene.background=new THREE.Color(0xbcd3dc);scene.fog=new THREE.Fog(0xbcd3dc,120,420);
 let nightA=0,lastNow=0,t0=0;
 const view={on:false,renderer,st,
  show(v){view.on=v;cv.style.display=v?'block':'none';if(v)resize()},
  setPick(fn){onPick=fn},
  focus(c){const a=people.get(c.id);st.x=X3(c.x);st.z=Z3(c.y);if(st.dist>60)st.dist=30},
  follow(c){follow=c},
  pickAt(px,py,w){const r=cv.getBoundingClientRect();let best=null,bd=34;const v=new THREE.Vector3();for(const [id,a] of people){v.set(a.x,height(a.x,a.z)+(a.kind==='child'?.7:1),a.z).project(cam);if(v.z>1)continue;const sx=(v.x*.5+.5)*r.width+r.left,sy=(-v.y*.5+.5)*r.height+r.top,d=Math.hypot(sx-px,sy-py);if(d<bd){bd=d;best=a.c}}return best},
  frame(w,now,info){
   if(!w)return;const dt=Math.min(.1,(now-(lastNow||now))/1000);lastNow=now;
   if(built!==w.seed+'|'+w.water.length+'|'+(w.trees||[]).length+'|'+w.hearth.x){built=w.seed+'|'+w.water.length+'|'+(w.trees||[]).length+'|'+w.hearth.x;hx=X3(w.hearth.x);hz=Z3(w.hearth.y);water=w.water.map(p=>({x:X3(p.x),z:Z3(p.y),r:p.r,rv:p.rv,sea:p.sea}));rebuildTerrain();buildScenery(w);st.x=hx;st.z=hz;for(const m of [people,deer,wolves,fauna])for(const a of m.values()){scene.remove(a.r.obj);if(a.mark)scene.remove(a.mark);if(a.lab)scene.remove(a.lab)}people.clear();deer.clear();wolves.clear()}
   paint(w.season());const night=w.isNight()?1:0;nightA+=(night-nightA)*Math.min(1,dt*1.5);
   scene.background.copy(sky.day).lerp(sky.night,nightA);scene.fog.color.copy(scene.background);
   hemi.intensity=.9-.62*nightA;sun.intensity=1.5-1.35*nightA;sun.position.set(st.x+60,90,st.z+30);sun.target.position.set(st.x,0,st.z);
   fire.intensity=(.6+nightA*2.6)*(.9+Math.sin(now*.02)*.1+Math.random()*.1);flame.scale.set(1,.8+Math.random()*.5,1);flame.rotation.y+=dt*3;
   frameWorld(w,dt,nightA);frameAmbient(dt);
   for(const f of fishes){f.a+=f.sp*dt*f.dir;const x=f.cx+Math.cos(f.a)*f.rad,z=f.cz+Math.sin(f.a)*f.rad,dx=-Math.sin(f.a)*f.dir,dz=Math.cos(f.a)*f.dir;f.m.position.set(x,-.45-(f.len>.7?.35:0)+Math.sin(now*.002+f.ph)*.05,z);f.m.rotation.set(0,Math.atan2(-dz,dx),Math.sin(now*.006+f.ph)*.05)}
   const sel=info&&info.sel;if(sel&&people.get(sel.id)){const a=people.get(sel.id);ring.visible=true;ring.position.set(a.x,height(a.x,a.z)+.08,a.z);if(info.follow){st.x+=(a.x-st.x)*.08;st.z+=(a.z-st.z)*.08;if(st.dist>40)st.dist=28}}else ring.visible=false;
   applyCam();renderer.render(scene,cam)}};
 return view;
}
