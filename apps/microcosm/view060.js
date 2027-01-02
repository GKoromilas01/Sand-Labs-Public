// Microcosm 3D view. Reads the SAME simulation world as the 2D view (it never changes it). 1 world pixel = PXM metres; models are real size.
import {THREE,SPEC,loadAll,loadModel,spawn} from './models3d.js';
export const PXM=0.12;
const WPX=4000,HPX=2500,WM=WPX*PXM,HM=HPX*PXM;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const X3=x=>x*PXM-WM/2,Z3=y=>y*PXM-HM/2;
const TREE_KINDS=[['birch','oak'],['pine','conifer']];
const KINDS=['man','woman','child','deer','wolf','hare','bison','bear','lion','raven','eagle','birch','oak','pine','conifer','rock','bushg','bushb','camp'];
export async function createView3D(host,onProgress){
 await loadAll(KINDS,'m3d/',onProgress);
 const renderer=new THREE.WebGLRenderer({antialias:true});
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
 const cpu=dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=!cpu;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none';host.insertBefore(cv,host.firstChild);
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.3,900);
 const hemi=new THREE.HemisphereLight(0xdfeeff,0x4a5a3a,.9),sun=new THREE.DirectionalLight(0xfff0d0,1.5);scene.add(hemi,sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const c=sun.shadow.camera;c.left=-45;c.right=45;c.top=45;c.bottom=-45;c.far=300}
 const fire=new THREE.PointLight(0xff9a3c,0,60,1.6);scene.add(fire);
 // ---- terrain: gentle hills, flat near the hearth, dips where the simulation has water ----
 let water=[],hx=WM/2,hz=HM/2,built=null;
 let wgrid=null;
 function smoothRiver(a){const o=[],N=5;for(let i=0;i<a.length;i++){const p=a[i],q=a[i+1];o.push(p);if(p.rv&&q&&q.rv){const p0=a[i-1]&&a[i-1].rv?a[i-1]:p,p3=a[i+2]&&a[i+2].rv?a[i+2]:q;for(let k=1;k<N;k++){const t=k/N,t2=t*t,t3=t2*t,c=(u,v,w,x)=>.5*((2*v)+(-u+w)*t+(2*u-5*v+4*w-x)*t2+(-u+3*v-3*w+x)*t3);o.push({x:c(p0.x,p.x,q.x,p3.x),z:c(p0.z,p.z,q.z,p3.z),r:p.r,rv:1,sea:p.sea})}}}return o}
 function buildWaterGrid(){wgrid={};for(const p of water){const r=p.r*PXM,R=r*(p.rv||p.sea?1.6:2.1);for(let gx=Math.floor((p.x-R)/20);gx<=Math.floor((p.x+R)/20);gx++)for(let gz=Math.floor((p.z-R)/20);gz<=Math.floor((p.z+R)/20);gz++)(wgrid[gx+','+gz]||(wgrid[gx+','+gz]=[])).push(p)}}
 function height(x,z){let h=1.4+(noise(x*.012,z*.012)-.5)*1.4+(noise(x*.05,z*.05)-.5)*.3;const dh=Math.hypot(x-hx,z-hz);if(dh<28)h=1.4+(h-1.4)*Math.max(0,(dh-8)/20);
  const L=wgrid&&wgrid[Math.floor(x/20)+','+Math.floor(z/20)];if(L)for(const p of L){let d=Math.hypot(x-p.x,z-p.z);const r=p.r*PXM;if(!p.rv&&!p.sea){const th=Math.atan2(z-p.z,x-p.x),ph=p.x*.173+p.z*.291;d/=.93+.07*Math.sin(2*th+ph)+.055*Math.sin(3*th+ph*1.7)+.035*Math.sin(5*th+ph*2.3)+.02*Math.sin(7*th+ph*.9)+(noise(x*.15,z*.15)-.5)*.08}if(d<r*1.5){const t=clamp(1-(d-r*.6)/(r*.9),0,1);h-=(p.rv?1.9:p.sea?3.4:2.4)*t*t*(3-2*t)}}return h}
 const SEG=480,G=new THREE.PlaneGeometry(WM+160,HM+160,SEG,Math.round(SEG*HM/WM));G.rotateX(-Math.PI/2);
 const ground=new THREE.Mesh(G,new THREE.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
 const wat=new THREE.Mesh(new THREE.PlaneGeometry(WM+400,HM+400).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x3f7fa8,transparent:true,opacity:.62}));wat.position.y=0;scene.add(wat);
 const SEAC={Spring:[.43,.6,.29],Summer:[.37,.56,.24],Autumn:[.6,.54,.27],Winter:[.9,.93,.95]};
 let curSeason='';
 function paint(sea){if(sea===curSeason)return;curSeason=sea;const p=G.attributes.position,col=G.attributes.color||new THREE.BufferAttribute(new Float32Array(p.count*3),3),b=SEAC[sea]||SEAC.Summer;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),n=.85+noise(x*.2,z*.2)*.3;let r=b[0]*n,g=b[1]*n,bl=b[2]*n;if(y<.05&&sea!=='Winter'){r=.45;g=.4;bl=.3}col.setXYZ(i,r,g,bl)}G.setAttribute('color',col);col.needsUpdate=true}
 function rebuildTerrain(){buildWaterGrid();const p=G.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));p.needsUpdate=true;G.computeVertexNormals();curSeason=''}
 // ---- instanced scenery: trees (from the simulation's tree list), rocks, bushes ----
 const fr=new THREE.Frustum(),vp=new THREE.Matrix4(),sphere=new THREE.Sphere();
 function inView(x,y,z,r){sphere.center.set(x,y,z);sphere.radius=r;return fr.intersectsSphere(sphere)}
 function cull(){
  cam.updateMatrixWorld();fr.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const im of group.children){const batch=im.userData.batch;if(!batch)continue;
   let n=0;for(let i=0;i<batch.list.length;i++){const p=batch.list[i];if(inView(p.x,p.y,p.z,batch.radius)){
    im.instanceMatrix.array.set(batch.all.subarray(i*16,i*16+16),n*16);n++}}
   im.count=n;im.instanceMatrix.needsUpdate=true;
  }
  for(const animals of [people,deer,wolves,fauna])for(const a of animals.values())a.r.obj.visible=inView(a.x,a.r.obj.position.y,a.z,4);
  for(const a of ambient)a.r.obj.visible=inView(a.x,a.r.obj.position.y,a.z,4);
 }
 const group=new THREE.Group();scene.add(group);let built_key='';
 function instKind(kind,list,jit){const m=loadedRoot(kind);const metas=[];m.updateMatrixWorld(true);m.traverse(o=>{if(o.isMesh)metas.push(o)});const out=[];
  for(const me of metas){const im=new THREE.InstancedMesh(me.geometry,me.material,Math.max(1,list.length));im.castShadow=true;im.receiveShadow=true;const d=new THREE.Object3D();
   list.forEach((t,i)=>{d.position.set(t.x,t.y,t.z);d.rotation.set(0,t.r,0);d.scale.setScalar(t.s);d.updateMatrix();im.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(d.matrix,me.matrixWorld))});im.count=list.length;im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;im.userData.batch={list,all:im.instanceMatrix.array.slice(),radius:kind.startsWith("bush")?2:kind==="rock"?4:12};out.push(im)}return out}
 const roots={};function loadedRoot(k){if(!roots[k])roots[k]=spawn(k).obj;return roots[k]}
 let rng=1;const rnd=()=>{rng|=0;rng=rng+0x6D2B79F5|0;let t=Math.imul(rng^rng>>>15,1|rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

 const perch=[];let fishes=[],ambient=[],fireMesh=null,rocksIM=null,bushIM=null,tufts=null;
 const blade=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<9;i++){const bx=128*(.1+.8*i/8),bh=128*(.45+Math.random()*.5);x.fillStyle=['#5f8f3a','#78a846','#4c7a2f','#8fb84f'][i%4];x.beginPath();x.moveTo(bx-5,128);x.quadraticCurveTo(bx,128-bh*.6,bx+4,128-bh);x.quadraticCurveTo(bx+2,128-bh*.5,bx+5,128);x.fill()}return new THREE.CanvasTexture(c)})();
 function buildScenery(w){
  while(group.children.length)group.remove(group.children[0]);perch.length=0;rng=w.seed*7+3||7;
  const tl=[[],[],[],[]];// birch oak pine conifer
  (w.trees||[]).forEach((t,i)=>{const x=X3(t.x),z=Z3(t.y),y=height(x,z);if(y<.25)return;const v=(t.k===1?2:0)+(i%2);tl[v].push({x,y,z,r:rnd()*6.28,s:(.8+(t.s-.8)*.8)*(t.k===1?.95:.9)})});
  ['birch','oak','pine','conifer'].forEach((k,i)=>instKind(k,tl[i]).forEach(m=>group.add(m)));
  // rocks 0.3-1.4 m (some big ones where birds perch), bushes ~1 m
  const rocks=[];for(let i=0;i<260;i++){const x=(rnd()-.5)*WM*.96,z=(rnd()-.5)*HM*.96,y=height(x,z);if(y<.2||Math.hypot(x-hx,z-hz)<14)continue;const s=.3+Math.pow(rnd(),3)*1.2;rocks.push({x,y:y-s*.12,z,r:rnd()*6.28,s})}
  instKind('rock',rocks).forEach(m=>group.add(m));
  rocks.filter(r=>r.s>.9).slice(0,8).forEach(r=>perch.push({x:r.x,y:r.y+r.s*1.1,z:r.z}));
  const bushes=(w.food||[]).filter(f=>f.t==='b'),bl=bushes.map(f=>{const x=X3(f.x),z=Z3(f.y);return {x,y:height(x,z)-.03,z,r:rnd()*6.28,s:.85+rnd()*.35}});
  instKind('bushb',bl.concat(bl.map(b=>({...b,r:b.r+1.5708,s:b.s*.9})))).forEach(m=>group.add(m));
  const gb=[];for(let i=0;i<400&&gb.length<170;i++){const x=(rnd()-.5)*WM*.96,z=(rnd()-.5)*HM*.96,y=height(x,z);if(y<.3||Math.hypot(x-hx,z-hz)<10)continue;gb.push({x,y:y-.03,z,r:rnd()*6.28,s:.6+rnd()*.7})}
  instKind('bushg',gb.concat(gb.map(b=>({...b,r:b.r+1.5708,s:b.s*.9})))).forEach(m=>group.add(m));const d=new THREE.Object3D();
  // grass tufts
  const P=[],U=[],I=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,c=Math.cos(a)*.35,s=Math.sin(a)*.35,o=P.length/3;P.push(-c,0,-s,c,0,s,c,.55,s,-c,.55,-s);U.push(0,0,1,0,1,1,0,1);I.push(o,o+1,o+2,o,o+2,o+3)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));tg.setIndex(I);tg.computeVertexNormals();
  tufts=new THREE.InstancedMesh(tg,new THREE.MeshLambertMaterial({map:blade,alphaTest:.5,side:THREE.DoubleSide}),4500);let n=0;
  for(let i=0;i<30000&&n<4500;i++){const x=hx+(rnd()-.5)*170,z=hz+(rnd()-.5)*170,y=height(x,z);if(y<.25)continue;d.position.set(x,y-.03,z);d.rotation.set(0,rnd()*6,0);d.scale.setScalar(.45+rnd()*.5);d.updateMatrix();tufts.setMatrixAt(n++,d.matrix)}tufts.count=n;tufts.receiveShadow=true;group.add(tufts);
  buildFire();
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
 // ---- campfire: crossed logs, glowing embers, layered flames, sparks and smoke (all drawn by code) ----
 const fx={flames:[],sparks:null,smoke:[],ember:null};
 function tex(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
 const flameTex=[0,1].map(k=>tex((x,w,h)=>{const g=x.createLinearGradient(0,h,0,0);if(k===0){g.addColorStop(0,'rgba(255,200,70,1)');g.addColorStop(.45,'rgba(255,120,20,.95)');g.addColorStop(.85,'rgba(200,40,10,.5)');g.addColorStop(1,'rgba(120,10,0,0)')}else{g.addColorStop(0,'rgba(255,255,230,1)');g.addColorStop(.5,'rgba(255,225,120,.95)');g.addColorStop(1,'rgba(255,170,40,0)')}
  x.fillStyle=g;x.beginPath();x.moveTo(w*.5,0);x.bezierCurveTo(w*.62,h*.28,w*.97,h*.5,w*.9,h*.78);x.bezierCurveTo(w*.84,h*.97,w*.16,h*.97,w*.1,h*.78);x.bezierCurveTo(w*.03,h*.5,w*.38,h*.28,w*.5,0);x.fill()},128,256));
 const dotTex=tex((x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)},64,64);
 function buildFire(){
  fx.flames=[];fx.smoke=[];const y0=height(hx,hz);fire.position.set(hx,y0+1.3,hz);
  const lm=new THREE.MeshLambertMaterial({color:0x4a3322,flatShading:true}),cm=new THREE.MeshBasicMaterial({color:0x1b130d});
  const cp=spawn('camp').obj;cp.position.set(hx,y0-.02,hz);cp.traverse(o=>{if(o.isMesh)o.castShadow=true});group.add(cp);
  const em=new THREE.Mesh(new THREE.CircleGeometry(.4,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff5a14,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));em.position.set(hx,y0+.06,hz);group.add(em);fx.ember=em;
  const defs=[[0,.9,1.7,0],[0,.8,1.45,2.1],[0,.75,1.3,4.2],[1,.55,1.05,1],[1,.5,.9,3.3],[0,1.0,2.0,5.2]];
  for(const [k,wd,ht,ph] of defs){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex[k],blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));sp.center.set(.5,0);sp.position.set(hx+Math.cos(ph)*.12,y0+.12,hz+Math.sin(ph)*.12);group.add(sp);fx.flames.push({sp,wd,ht,ph,bx:sp.position.x,bz:sp.position.z})}
  const N=46,pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  fx.sparks={pts:new THREE.Points(pg,new THREE.PointsMaterial({map:dotTex,color:0xffb347,size:.13,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})),v:[],life:[],N};
  for(let i=0;i<N;i++){fx.sparks.v.push([0,0,0]);fx.sparks.life.push(Math.random()*-2)}group.add(fx.sparks.pts);fx.sparks.pts.frustumCulled=false;
  for(let i=0;i<14;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0x8a8a8a,transparent:true,opacity:0,depthWrite:false}));sp.userData={t:i/14*5};group.add(sp);fx.smoke.push(sp)}
 }
 function updateFire(now,dt,nightA){
  const y0=height(hx,hz),t=now*.001;
  for(const f of fx.flames){const fl=.82+.22*Math.sin(t*9+f.ph*3)+.13*Math.sin(t*17+f.ph)+Math.random()*.06;f.sp.scale.set(f.wd*(.9+.12*Math.sin(t*7+f.ph)),f.ht*fl,1);f.sp.position.x=f.bx+Math.sin(t*3+f.ph)*.07;f.sp.position.z=f.bz+Math.cos(t*2.6+f.ph)*.07}
  if(fx.ember)fx.ember.material.opacity=.6+.2*Math.sin(t*5)+Math.random()*.1;
  const S=fx.sparks,pa=S.pts.geometry.attributes.position;
  for(let i=0;i<S.N;i++){S.life[i]+=dt;if(S.life[i]>1.8||S.life[i]<0&&S.life[i]+dt>0){if(S.life[i]>1.8){S.life[i]=0;S.v[i]=[(Math.random()-.5)*.7,1.4+Math.random()*1.6,(Math.random()-.5)*.7];pa.setXYZ(i,hx+(Math.random()-.5)*.3,y0+.7,hz+(Math.random()-.5)*.3)}}
   if(S.life[i]>0){const v=S.v[i];pa.setXYZ(i,pa.getX(i)+v[0]*dt+Math.sin(t*4+i)*.004,pa.getY(i)+v[1]*dt,pa.getZ(i)+v[2]*dt);v[1]-=.25*dt}else pa.setXYZ(i,hx,-50,hz)}
  pa.needsUpdate=true;S.pts.material.opacity=1;
  for(const sp of fx.smoke){const u=sp.userData;u.t+=dt;if(u.t>5)u.t=0;const k=u.t/5;sp.position.set(hx+Math.sin(u.t*.9+sp.id)*.35*k+k*1.2,y0+1.5+k*5.5,hz+Math.cos(u.t*.7+sp.id)*.3*k);const sz=.5+k*2.6;sp.scale.set(sz,sz,1);sp.material.opacity=Math.sin(Math.min(1,k*1.2)*Math.PI)*.2*(1-nightA*.35)}
  fire.intensity=(.8+nightA*3)*(.88+.1*Math.sin(t*13)+Math.random()*.12);
 }

 // ---- creatures from the simulation ----
 const people=new Map(),deer=new Map(),wolves=new Map(),fauna=new Map();
 const ring=new THREE.Mesh(new THREE.RingGeometry(.7,.85,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.95,depthTest:false}));ring.renderOrder=5;ring.visible=false;scene.add(ring);

 const TRC=[0xe8683a,0x3b9ae1],TRH=['#f08a5a','#6ab8f2'],ringG=new THREE.RingGeometry(.5,.68,28).rotateX(-Math.PI/2),beltG=new THREE.TorusGeometry(.25,.045,6,18).rotateX(Math.PI/2);
 function mark(a,c,kind){const t=c.tribe===1?1:0;a.mark=new THREE.Object3D();
  
  const cn=document.createElement('canvas');cn.width=256;cn.height=52;const x=cn.getContext('2d');x.font='bold 30px system-ui,sans-serif';x.textAlign='center';{const tw=Math.min(248,x.measureText(c.name).width+22);x.fillStyle='#07120ecc';x.beginPath();x.roundRect?x.roundRect(128-tw/2,4,tw,44,14):x.rect(128-tw/2,4,tw,44);x.fill()}x.lineWidth=6;x.strokeStyle='#000';x.strokeText(c.name,128,36);x.fillStyle=TRH[t];x.fillText(c.name,128,36);
  const tx=new THREE.CanvasTexture(cn);tx.colorSpace=THREE.SRGBColorSpace;a.lab=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,sizeAttenuation:false}));a.lab.scale.set(.15,.0305,1);a.lab.renderOrder=6;scene.add(a.lab);
  // individual look: subtle skin/hair tone from the person's id
  const SK=[[1,.93,.86],[.86,.72,.6],[.7,.56,.45],[1,.96,.9]][(c.id*7)%4];a.r.obj.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.userData.tinted){o.material=o.material.clone();o.material.color.setRGB(SK[0],SK[1],SK[2]);o.userData.tinted=1}})}
 function actor(map,key,kind,x,z){let a=map.get(key);if(!a){const r=spawn(kind);scene.add(r.obj);a={r,x,z,yaw:0,spd:0,px:x,pz:z,kind};r.obj.position.set(x,height(x,z),z);map.set(key,a)}return a}
 function drive(a,tx,tz,dt,walkMax,runFrom,face){
  const k=1-Math.exp(-dt*10);a.px=a.x;a.pz=a.z;a.x+=(tx-a.x)*k;a.z+=(tz-a.z)*k;const dx=a.x-a.px,dz=a.z-a.pz,v=Math.hypot(dx,dz)/Math.max(dt,1e-4);a.spd+=(v-a.spd)*(1-Math.exp(-dt*6));
  if(v>.12){const want=Math.atan2(-dz,dx);let df=want-a.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));a.yaw+=df*(1-Math.exp(-dt*8))}
  const y=height(a.x,a.z);a.r.obj.position.set(a.x,y,a.z);a.r.obj.rotation.y=a.yaw;
  const s=a.spd;let st=a.as||'idle';const w0=st==='idle'?.35:.15,r0=st==='run'?runFrom*.85:runFrom*1.1,want=s<w0?'idle':(s<r0?'walk':'run');if(want!==st&&(a.ah||0)<=0){st=want;a.as=st;a.ah=.6}a.ah=(a.ah||0)-dt;const tg=st==='idle'?1:st==='walk'?clamp(s/1.35,.6,2):clamp(s/4.2,.8,2.5);a.ts=a.ts==null?tg:a.ts+(tg-a.ts)*(1-Math.exp(-dt*3));a.r.play(st,a.ts);a.r.update(dt)}
 const ageH={};
 function frameWorld(w,dt,night){
  const seenP=new Set();
  for(const c of w.cr){seenP.add(c.id);const ay=c.age/3600,kind=ay<14?'child':c.sex==='f'?'woman':'man';let a=people.get(c.id);if(a&&a.kind!==kind){scene.remove(a.r.obj);if(a.mark)scene.remove(a.mark);if(a.lab)scene.remove(a.lab);people.delete(c.id);a=null}
   a=a||actor(people,c.id,kind,X3(c.x),Z3(c.y));const base=kind==='child'?1.25:kind==='woman'?1.65:1.75,h=kind==='child'?clamp(.5+ay*.075,.5,1.4):base*(ay>60?.96:1);const bd=c.bd||{w:1,hg:1},sc=h/base;a.r.obj.scale.set(sc*Math.pow(bd.w,.6),sc*bd.hg,sc*Math.pow(bd.w,.6));if(!a.mark)mark(a,c,kind);a.mark.position.set(a.x,height(a.x,a.z)+.05,a.z);a.lab.position.set(a.x,height(a.x,a.z)+h*bd.hg+.55,a.z);a.lab.visible=st.dist<110;
   drive(a,X3(c.x),Z3(c.y),dt,1.5,3.2);
   if(a.pole)a.pole.visible=false;
   if(c.rod?.casting){
    const R=c.rod,dx=X3(R.float.x)-a.x,dz=Z3(R.float.y)-a.z;
    a.yaw=Math.atan2(-dz,dx);a.r.obj.rotation.y=a.yaw;
    if(!a.pole){
     const root=a.pole=new THREE.Group();a.r.obj.add(root);
     const stick=new THREE.Mesh(new THREE.CylinderGeometry(.014,.036,1,8),new THREE.MeshStandardMaterial({color:0xc79552}));
     const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xf9f3ca}));
     line.frustumCulled=false;
     const bob=new THREE.Mesh(new THREE.SphereGeometry(.067,10,8),new THREE.MeshBasicMaterial({color:0xf37436}));
     const ring=new THREE.Mesh(new THREE.RingGeometry(.95,1,32),new THREE.MeshBasicMaterial({color:0xc7fafa,transparent:true,side:THREE.DoubleSide}));
     ring.rotation.x=-Math.PI/2;root.add(stick,line,bob,ring);
    }
    const root=a.pole;root.visible=true;
    const [stick,line,bob,ring]=root.children,phase=R.work/45,wave=Math.sin(phase*Math.PI*4);
    const hand=new THREE.Vector3(.29,base*.49,.22),tip=new THREE.Vector3(1.82,base*.49+.68+.18*wave,.08);
    stick.position.lerpVectors(hand,tip,.5);stick.scale.y=hand.distanceTo(tip);
    stick.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tip.clone().sub(hand).normalize());
    bob.position.set(Math.hypot(dx,dz)/a.r.obj.scale.x,(.08+.035*wave-a.r.obj.position.y)/a.r.obj.scale.y,0);
    ring.position.copy(bob.position);ring.position.y+=.015;ring.scale.setScalar(.12+.46*((phase*3)%1));ring.material.opacity=.85*(1-((phase*3)%1));
    line.geometry.setFromPoints([tip,bob.position]);
   }
   if(c.asleep){if(a.sl0===undefined)a.sl0=w.tick}else a.sl0=undefined;const longSleep=c.asleep&&a.sl0!==undefined&&w.tick-a.sl0>=45;a.lie=(a.lie||0)+((longSleep?1:0)-(a.lie||0))*Math.min(1,dt*(longSleep?.8:.5));if(a.lie>.02){a.r.obj.rotation.x=-Math.PI/2*.9*a.lie;a.r.obj.rotation.z=.35*a.lie*(a.c&&a.c.id%2?1:-1);a.r.obj.position.y+=.2*a.lie;if(longSleep)a.r.play('idle',.4)}else{a.r.obj.rotation.x=0;a.r.obj.rotation.z=0}a.c=c}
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
 const st={x:hx,z:hz,yaw:.6,pitch:.55,dist:24};let fOn=false;let follow=null;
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
 const sky={day:new THREE.Color(0xbcd3dc),night:new THREE.Color(0x4a6290)};scene.background=new THREE.Color(0xbcd3dc);scene.fog=new THREE.Fog(0xbcd3dc,120,420);
 let nightA=0,lastNow=0,t0=0;
 // ---- atmosphere (0.42): sun and moon cross the sky, warm dawn and dusk, stars, clouds, rain, snow, fireflies ----
 const skyG=new THREE.Group();scene.add(skyG);
 const discTex=tex((x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.26,'rgba(255,255,255,1)');g.addColorStop(.33,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)},128,128);
 const mkDisc=(color,size)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:discTex,color,transparent:true,opacity:0,depthWrite:false,fog:false}));sp.scale.set(size,size,1);skyG.add(sp);return sp};
 const sunS=mkDisc(0xffe2a0,90),moonS=mkDisc(0xdfe8ff,55);
 const starsP=(()=>{const N=520,a=new Float32Array(N*3);for(let i=0;i<N;i++){const y=.06+Math.random()*.94,ph=Math.random()*6.283,r=430,q=Math.sqrt(1-y*y);a[i*3]=r*q*Math.cos(ph);a[i*3+1]=r*y;a[i*3+2]=r*q*Math.sin(ph)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));skyG.add(m);return m})();
 const cloudTex=tex((x,w,h)=>{for(let i=0;i<8;i++){const cx=w*(.2+.6*Math.random()),cy=h*(.4+.2*Math.random()),r=h*(.2+.22*Math.random()),g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}},256,128);
 const clouds=[];for(let i=0;i<16;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:0xffffff,transparent:true,opacity:.5,depthWrite:false,fog:false})),sc=70+Math.random()*70;sp.scale.set(sc*2,sc,1);sp.userData={ox:(Math.random()-.5)*700,oz:(Math.random()-.5)*700,y:80+Math.random()*45,sp:2+Math.random()*3};scene.add(sp);clouds.push(sp)}
 const PRN=900,PSN=1200;
 const rainG=new THREE.BufferGeometry();{const a=new Float32Array(PRN*6);for(let i=0;i<PRN;i++){const x=(Math.random()-.5)*90,y=Math.random()*38,z=(Math.random()-.5)*90;a.set([x,y,z,x-.15,y-1.1,z],i*6)}rainG.setAttribute('position',new THREE.BufferAttribute(a,3))}
 const rain=new THREE.LineSegments(rainG,new THREE.LineBasicMaterial({color:0xb4cdf0,transparent:true,opacity:0,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
 const snowG=new THREE.BufferGeometry();const snowA=new Float32Array(PSN*3);for(let i=0;i<PSN;i++)snowA.set([(Math.random()-.5)*90,Math.random()*38,(Math.random()-.5)*90],i*3);snowG.setAttribute('position',new THREE.BufferAttribute(snowA,3));
 const snow=new THREE.Points(snowG,new THREE.PointsMaterial({map:dotTex,color:0xffffff,size:.45,transparent:true,opacity:0,depthWrite:false}));snow.frustumCulled=false;scene.add(snow);
 const FFN=70,ffG=new THREE.BufferGeometry(),ffA=new Float32Array(FFN*3),ffS=[];for(let i=0;i<FFN;i++)ffS.push({x:(Math.random()-.5)*70,z:(Math.random()-.5)*70,y:.6+Math.random()*3,p:Math.random()*6.283,s:.3+Math.random()*.6});ffG.setAttribute('position',new THREE.BufferAttribute(ffA,3));
 const fireflies=new THREE.Points(ffG,new THREE.PointsMaterial({map:dotTex,color:0xd9ff7a,size:.7,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));fireflies.frustumCulled=false;scene.add(fireflies);
 const WARM=new THREE.Color(0xf0a070),GREY=new THREE.Color(0x8f9aa3),SUNW=new THREE.Color(0xff9a55),SUNH=new THREE.Color(0xfff0d0),MOONC=new THREE.Color(0x9db4ff),CLW=new THREE.Color(0xffffff),CLN=new THREE.Color(0x4a5878),CLG=new THREE.Color(0xb7bec4),DISCW=new THREE.Color(0xffe2a0),DISCR=new THREE.Color(0xff8c4a),tmp=new THREE.Color();
 let wxI=0,wxOn=false,wxK='rain',wxWin=0,dayNo=-1,wxName='Clear';
 function hash(a){a=Math.sin(a*127.1+311.7)*43758.5453;return a-Math.floor(a)}
 const clamp01=v=>v<0?0:v>1?1:v;
 function atmosphere(w,dt,now){
  const dp=w.dayPhase(),sea=w.season(),ns=sea==='Winter'?.68:.73,DT=(window.Microcosm&&window.Microcosm.DAY)||1,dn=Math.floor(w.tick/DT);
  if(dn!==dayNo){dayNo=dn;const h=hash((w.seed||1)*7.3+dn),p=sea==='Winter'?.65:sea==='Summer'?.1:.3;wxOn=h<p;wxK=sea==='Winter'?'snow':'rain';wxWin=hash((w.seed||1)*3.1+dn*1.7)*.4}
  const target=(wxOn&&dp>wxWin&&dp<wxWin+.4)?1:0;wxI+=(target-wxI)*Math.min(1,dt*.5);
  wxName=wxI>.25?(wxK==='snow'?'Snow':'Rain'):'Clear';
  const isDay=dp<ns,u=isDay?dp/ns:(dp-ns)/(1-ns),elev=Math.sin(Math.PI*u),az=Math.PI*(u-.5);
  const dirx=Math.sin(az)*.9,dirz=.45,ey=Math.max(.04,elev),L=Math.hypot(dirx,ey,dirz);
  const warm=isDay?clamp01(1-elev/.4):0;
  // sky colour: day -> warm at dawn/dusk -> night, greyer in bad weather
  scene.background.copy(sky.day).lerp(WARM,warm*.45).lerp(sky.night,nightA).lerp(GREY,wxI*.55*(1-nightA*.6));scene.fog.color.copy(scene.background);
  scene.fog.near=120-70*wxI;scene.fog.far=420-230*wxI;
  hemi.intensity=(.9-.12*nightA)*(1-.3*wxI);
  tmp.copy(SUNH).lerp(SUNW,warm).lerp(MOONC,nightA);sun.color.copy(tmp);
  sun.intensity=((1.5*Math.min(1,.35+elev*1.3))*(1-nightA)+.75*nightA)*(1-.55*wxI);
  sun.position.set(st.x+dirx/L*90,ey/L*90,st.z+dirz/L*90);sun.target.position.set(st.x,0,st.z);
  // sky objects follow the camera target
  skyG.position.set(st.x,0,st.z);
  const dist=420,sx=dirx/L*dist,sy=Math.max(-20,elev*.95*dist*.6),sz=dirz/L*dist;
  if(isDay){sunS.position.set(sx,sy,sz);sunS.material.opacity=(1-nightA)*(1-wxI*.75);sunS.material.color.copy(DISCW).lerp(DISCR,warm);moonS.material.opacity=0}
  else{moonS.position.set(sx,sy,sz);moonS.material.opacity=nightA*(1-wxI*.75);sunS.material.opacity=0}
  starsP.material.opacity=nightA*(1-wxI*.85);starsP.rotation.y=now*.00002;
  // clouds drift with the wind
  const cc=tmp.copy(CLW).lerp(CLG,wxI).lerp(CLN,nightA);
  for(const c of clouds){const d=c.userData;d.ox+=d.sp*dt*(1+wxI);if(d.ox>350)d.ox-=700;c.position.set(st.x+d.ox,d.y,st.z+d.oz);c.material.color.copy(cc);c.material.opacity=clamp01(.32+.55*wxI+(sea==='Winter'?.1:0))*(1-.35*nightA)}
  // rain and snow fall around the camera target
  const S=Math.min(2.4,Math.max(.8,st.dist/45)),pr=wxK==='rain'&&wxI>.02,ps=wxK==='snow'&&wxI>.02;
  rain.visible=pr;snow.visible=ps;
  if(pr){rain.position.set(st.x,0,st.z);rain.scale.setScalar(S);rain.material.opacity=wxI*.55;const a=rainG.attributes.position.array;for(let i=0;i<PRN;i++){const k=i*6,d=42*dt;a[k+1]-=d;a[k+4]-=d;if(a[k+4]<0){const y=38+Math.random()*4;a[k+1]=y;a[k+4]=y-1.1}}rainG.attributes.position.needsUpdate=true}
  if(ps){snow.position.set(st.x,0,st.z);snow.scale.setScalar(S);snow.material.opacity=wxI*.9;const a=snowA;for(let i=0;i<PSN;i++){const k=i*3;a[k+1]-=3.2*dt;a[k]+=Math.sin(now*.0008+i)*.4*dt;if(a[k+1]<0)a[k+1]=38}snowG.attributes.position.needsUpdate=true}
  // fireflies on warm nights
  const ffK=nightA*(sea==='Summer'?1:sea==='Winter'?0:.35)*(1-wxI);fireflies.visible=ffK>.02;
  if(fireflies.visible){fireflies.position.set(st.x,height(st.x,st.z),st.z);fireflies.material.opacity=ffK*(.7+.3*Math.sin(now*.004));const a=ffA;for(let i=0;i<FFN;i++){const f=ffS[i];a[i*3]=f.x+Math.sin(now*.0006*f.s+f.p)*3;a[i*3+1]=f.y+Math.sin(now*.0011*f.s+f.p)*.8;a[i*3+2]=f.z+Math.cos(now*.0005*f.s+f.p)*3}ffG.attributes.position.needsUpdate=true}
 }
 const view={on:false,renderer,st,weather(){return wxName},
  show(v){view.on=v;cv.style.display=v?'block':'none';if(v)resize()},
  setPick(fn){onPick=fn},
  project(c){const a=people.get(c.id);if(!a)return null;const q=new THREE.Vector3(a.x,height(a.x,a.z)+1,a.z).project(cam);return{x:q.x,y:q.y,behind:q.z>1}},
  focus(c,d){const a=people.get(c.id);st.x=X3(c.x);st.z=Z3(c.y);if(d)st.dist=d;else if(st.dist>60)st.dist=30},
  follow(c){follow=c},
  pickAt(px,py,w){const r=cv.getBoundingClientRect();let best=null,bd=34;const v=new THREE.Vector3();for(const [id,a] of people){v.set(a.x,height(a.x,a.z)+(a.kind==='child'?.7:1),a.z).project(cam);if(v.z>1)continue;const sx=(v.x*.5+.5)*r.width+r.left,sy=(-v.y*.5+.5)*r.height+r.top,d=Math.hypot(sx-px,sy-py);if(d<bd){bd=d;best=a.c}}return best},
  frame(w,now,info){
   if(!w)return;const dt=Math.min(.1,(now-(lastNow||now))/1000);lastNow=now;
   if(built!==w.seed+'|'+w.water.length+'|'+(w.trees||[]).length+'|'+w.hearth.x){built=w.seed+'|'+w.water.length+'|'+(w.trees||[]).length+'|'+w.hearth.x;hx=X3(w.hearth.x);hz=Z3(w.hearth.y);water=smoothRiver(w.water.map(p=>({x:X3(p.x),z:Z3(p.y),r:p.r,rv:p.rv,sea:p.sea})));rebuildTerrain();buildScenery(w);st.x=hx;st.z=hz;for(const m of [people,deer,wolves,fauna])for(const a of m.values()){scene.remove(a.r.obj);if(a.mark)scene.remove(a.mark);if(a.lab)scene.remove(a.lab)}people.clear();deer.clear();wolves.clear()}
   paint(w.season());const night=w.isNight()?1:0;nightA+=(night-nightA)*Math.min(1,dt*1.5);
   atmosphere(w,dt,now);
   updateFire(now,dt,nightA);
   frameWorld(w,dt,nightA);frameAmbient(dt);
   for(const f of fishes){f.a+=f.sp*dt*f.dir;const x=f.cx+Math.cos(f.a)*f.rad,z=f.cz+Math.sin(f.a)*f.rad,dx=-Math.sin(f.a)*f.dir,dz=Math.cos(f.a)*f.dir;f.m.position.set(x,-.45-(f.len>.7?.35:0)+Math.sin(now*.002+f.ph)*.05,z);f.m.rotation.set(0,Math.atan2(-dz,dx),Math.sin(now*.006+f.ph)*.05)}
   const sel=info&&info.sel;if(sel&&people.get(sel.id)){const a=people.get(sel.id);ring.visible=true;ring.position.set(a.x,height(a.x,a.z)+.08,a.z);if(info.follow){const fk=Math.min(1,.08*Math.max(1,(info.speed||1)*3));st.x+=(a.x-st.x)*fk;st.z+=(a.z-st.z)*fk;if(!fOn){fOn=true;if(st.dist>40)st.dist=28}}else fOn=false}else{ring.visible=false;fOn=false}
   applyCam();cull();renderer.render(scene,cam)}};
 return view;
}
