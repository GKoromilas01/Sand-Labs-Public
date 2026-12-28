/* Microcosm simulation core: small neural brains, no LLM, deterministic by seed. */
(function(root){'use strict';
const W=1600,H=1000,YEAR=3600,NIN=17,NHID=10,NOUT=4,NW=NIN*NHID+NHID+NHID*NOUT+NOUT;
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NAMES=['Ari','Bel','Cor','Dun','Eli','Fay','Gor','Hob','Isa','Jun','Kai','Lum','Mox','Nia','Oro','Pip','Quin','Rue','Suri','Tam','Ula','Vex','Wren','Xan','Yor','Zed'];
function World(opt){opt=opt||{};const w=this;w.seed=opt.seed||1;w.r=rng(w.seed);w.tick=0;w.next=1;
 w.instinct=Object.assign({survive:1,bond:.6,explore:.4},opt.instinct||{});
 w.log=[];w.hist=[];w.deaths=0;w.births=0;w.food=[];w.water=[];w.cr=[];w.visited=new Uint8Array(20*12);
 w.cap=opt.cap||40;
 const r=w.r;
 for(let i=0;i<4;i++)w.water.push({x:200+r()*1200,y:150+r()*700,r:55+r()*30});
 for(let i=0;i<16;i++){let p;do{p={x:60+r()*1480,y:60+r()*880}}while(w.water.some(q=>dist(p,q)<q.r+30));w.food.push({x:p.x,y:p.y,n:3+(r()*3|0),max:6})}
 const n=opt.n||12;for(let i=0;i<n;i++)w.spawn(null,null,300+r()*1000,200+r()*600);
 w.say('A new world begins with '+n+' creatures.');}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
World.prototype.say=function(t){this.log.push({t:this.tick,m:t});if(this.log.length>200)this.log.shift()};
World.prototype.season=function(){const y=(this.tick%YEAR)/YEAR;return y<.25?'Spring':y<.5?'Summer':y<.75?'Autumn':'Winter'};
World.prototype.year=function(){return 1+Math.floor(this.tick/YEAR)};
World.prototype.spawn=function(pa,pb,x,y){const r=this.r,c={id:this.next++,x:x,y:y,vx:0,vy:0,h:1,th:.2+r()*.5,en:.8,so:.7,hp:1,age:0,gen:pa?pa.gen+1:1,kids:0,shared:0,eaten:0,lastR:0,rw:0,rwPrev:0,win:0,hue:0,thought:'',act:'',trial:null,fam:pa?pa.id:0};
 c.name=NAMES[(c.id-1)%NAMES.length]+(c.id>NAMES.length?' '+(1+Math.floor((c.id-1)/NAMES.length)):'');
 const T=['bold','social','curious','generous'];c.p={};
 c.w=new Float32Array(NW);
 for(let i=0;i<NW;i++)c.w[i]=pa?(pa.w[i]*(pb&&r()<.5?0:1)+(pb?pb.w[i]*0:0)):(r()*2-1)*.8;
 if(pa&&pb)for(let i=0;i<NW;i++)if(r()<.5)c.w[i]=pb.w[i];
 for(const k of T){const a=pa?pa.p[k]:r(),b=pb?pb.p[k]:a;c.p[k]=clamp((r()<.5?a:b)+(pa?(r()-.5)*.16:0),0,1)}
 if(pa)for(let i=0;i<NW;i++)if(r()<.08)c.w[i]+=(r()-.5)*.5;
 c.hue=pa?(pa.hue+(r()-.5)*70+360)%360:(this.cr.length*47+r()*20)%360;
 this.cr.push(c);return c};
function clamp(v,a,b){return v<a?a:v>b?b:v}
function nearest(list,c,pred){let b=null,bd=1e9;for(const o of list){if(o===c||(pred&&!pred(o)))continue;const d=Math.hypot(o.x-c.x,o.y-c.y);if(d<bd){bd=d;b=o}}return[b,bd]}
function think(w,c,inp){const o=new Float32Array(NOUT),h=new Float32Array(NHID);let k=0;
 for(let j=0;j<NHID;j++){let s=0;for(let i=0;i<NIN;i++)s+=c.w[k++]*inp[i];h[j]=Math.tanh(s)}
 const bh=k;k+=NHID;
 for(let j=0;j<NHID;j++)h[j]=Math.tanh(Math.atanh(clamp(h[j],-.999,.999))+c.w[bh+j]);
 for(let j=0;j<NOUT;j++){let s=0;for(let i=0;i<NHID;i++)s+=c.w[k++]*h[i];o[j]=Math.tanh(s+c.w[k+0*0]*0)}
 return o}
World.prototype.step=function(){const w=this,r=w.r,t=++w.tick,ins=w.instinct;const sea=w.season(),win=sea==='Winter';
 const ph=(t%YEAR)/YEAR*Math.PI*2;
 // resources
 for(const f of w.food){if(!win&&r()<.0035&&f.n<f.max)f.n++;if(win&&r()<.0006&&f.n>0&&r()<.1)f.n--}
 const cr=w.cr;
 for(const c of cr){if(c.dead)continue;
  c.age++;
  // needs decay
  c.h=Math.max(0,c.h-(win?.00044:.00032));c.th=Math.max(0,c.th-.00034);c.en=Math.max(0,c.en-.00022);c.so=Math.max(0,c.so-.0002);
  const [fb,fd]=nearest(w.food,c,f=>f.n>0);
  let wb=null,wd=1e9;for(const p of w.water){const d=Math.hypot(p.x-c.x,p.y-c.y)-p.r;if(d<wd){wd=d;wb=p}}
  const [nb,nd]=nearest(cr,c,o=>!o.dead);
  const dirs=(b,d,dx,dy)=>b?[dx/(d+1),dy/(d+1),clamp(1-d/500,0,1)]:[0,0,0];
  const a=fb?dirs(fb,fd,fb.x-c.x,fb.y-c.y):[0,0,0],b2=wb?dirs(wb,Math.max(wd,0),wb.x-c.x,wb.y-c.y):[0,0,0],f=nb?dirs(nb,nd,nb.x-c.x,nb.y-c.y):[0,0,0];
  const inp=[1-c.h,1-c.th,1-c.en,1-c.so,a[0],a[1],a[2],b2[0],b2[1],b2[2],f[0],f[1],f[2],nb?1-nb.h:0,Math.sin(ph),Math.cos(ph),c.hp];
  const out=think(w,c,inp);
  // personality shapes the decision
  let mx=out[0],my=out[1];
  {const nh=1-c.h,nt=1-c.th;let tx=0,ty=0,k=0;
   if(nh>=nt&&nh>.25&&fb){tx=fb.x-c.x;ty=fb.y-c.y;k=nh}
   else if(nt>.25&&wb){tx=wb.x-c.x;ty=wb.y-c.y;k=nt}
   if(k){const m0=Math.hypot(tx,ty)||1;mx+=tx/m0*k*1.3;my+=ty/m0*k*1.3}}
  if(nb&&c.so<.5){mx+=f[0]*c.p.social*1.6;my+=f[1]*c.p.social*1.6}
  mx+=(r()-.5)*c.p.curious*.9;my+=(r()-.5)*c.p.curious*.9;
  const sp=(.9+c.p.bold*.6)*(c.en>.15?1:.4);const m=Math.hypot(mx,my)||1;const mv=Math.min(1,m);
  c.vx=c.vx*.6+mx/m*mv*sp*.8;c.vy=c.vy*.6+my/m*mv*sp*.8;
  let rest=out[3]>.3&&c.en<.9;if(rest){c.vx*=.2;c.vy*=.2;c.en=Math.min(1,c.en+.0015)}
  c.x=clamp(c.x+c.vx*2.2,10,W-10);c.y=clamp(c.y+c.vy*2.2,10,H-10);
  const cell=(Math.floor(c.y/H*12)*20+Math.floor(c.x/W*20));let reward=0;
  const d0=(1-c.h)+(1-c.th)+(1-c.en);
  c.act=rest?'resting':'walking';
  if(out[2]>-.2){
   if(fb&&fd<22&&c.h<.9){fb.n--;c.h=Math.min(1,c.h+.3);c.eaten++;c.act='eating';reward+=ins.survive*.5}
   if(wb&&wd<10&&c.th<.95){c.th=Math.min(1,c.th+.012);c.act='drinking';reward+=ins.survive*.01}
   if(nb&&nd<26&&out[2]>.1){
     if(c.h>.55&&nb.h<.35&&r()<.5+c.p.generous*.5){const g=.18;c.h-=g*.8;nb.h=Math.min(1,nb.h+g);c.shared++;c.act='sharing';reward+=ins.bond*.9;nb.rw+=ins.bond*.4;w.share=(w.share||0)+1;if(r()<.12)w.say(c.name+' shared food with '+nb.name+'.')}
     c.so=Math.min(1,c.so+.004);reward+=ins.bond*.02}}
  if(nb&&nd<45)c.so=Math.min(1,c.so+.003);
  if(!w.visited[cell]){w.visited[cell]=1;c.rw+=0}
  if(!c.seen)c.seen=new Uint8Array(240);if(!c.seen[cell]){c.seen[cell]=1;reward+=ins.explore*.3}
  const d1=(1-c.h)+(1-c.th)+(1-c.en);reward+=ins.survive*(d0-d1)*6-ins.survive*.0007*d1;
  c.rw+=reward;c.win++;
  // lifelong learning: perturb weights, keep if reward window improves
  if(c.win>=240){const cur=c.rw/c.win;
    if(c.trial){if(cur<c.rwPrev){for(let i=0;i<c.trial.i.length;i++)c.w[c.trial.i[i]]-=c.trial.d[i];c.fail=(c.fail||0)+1}else{c.rwPrev=cur;c.good=(c.good||0)+1}c.trial=null}
    else{c.rwPrev=cur;const n=6,idx=[],dl=[];for(let i=0;i<n;i++){const k=r()*NW|0,d=(r()-.5)*.6;idx.push(k);dl.push(d);c.w[k]+=d}c.trial={i:idx,d:dl}}
    c.lastR=cur;c.rw=0;c.win=0}
  // health
  const need=Math.min(c.h,c.th,c.en);
  if(need<=0.001)c.hp-=.0016;else if(need>.35)c.hp=Math.min(1,c.hp+.0004);
  if(win&&need<.15)c.hp-=.0003;
  if(c.age>9000+c.p.bold*0)c.hp-=.0008;
  // thought
  if(t%30===c.id%30){c.thought=c.h<.25?'So hungry…':c.th<.25?'I need water.':c.en<.2?'I am exhausted.':c.so<.2?'I feel lonely.':nb&&nd<60?'Nice to have company.':c.p.curious>.6?'What is over there?':'All is well.'}
  // birth
  if(c.age>1200&&c.h>.7&&c.th>.6&&c.en>.5&&c.so>.4&&cr.length<w.cap&&r()<.0012&&!c.cool){
    const mate=nb&&nd<60&&nb.age>1200&&nb.h>.6?nb:null;const k=w.spawn(c,mate,c.x+(r()-.5)*30,c.y+(r()-.5)*30);
    c.h-=.25;c.en-=.15;c.kids++;if(mate){mate.h-=.15;mate.kids++}w.births++;w.say(c.name+(mate?' and '+mate.name:'')+' welcomed '+k.name+' (gen '+k.gen+').');c.cool=1500}
  if(c.cool)c.cool--;
  if(c.hp<=0){c.dead=1;w.deaths++;w.say(c.name+' died'+(c.age>9000?' of old age':c.h<.05?' of hunger':c.th<.05?' of thirst':' exhausted')+' at '+Math.floor(c.age/YEAR*10)/10+' years.')}
 }
 w.cr=cr.filter(c=>!c.dead);
 if(w.cr.length===0&&!w.extinct){w.extinct=1;w.say('The last creature has died. The world is silent.')}
 if(t%60===0){const L=w.cr;w.hist.push({t:t,n:L.length,f:w.food.reduce((a,f)=>a+f.n,0),r:L.length?L.reduce((a,c)=>a+c.lastR,0)/L.length:0,s:L.length?L.reduce((a,c)=>a+c.shared,0):0});if(w.hist.length>600)w.hist.shift()}
};
World.prototype.pack=function(){const w=this;return{v:1,seed:w.seed,tick:w.tick,next:w.next,instinct:w.instinct,deaths:w.deaths,births:w.births,share:w.share||0,food:w.food,water:w.water,hist:w.hist,log:w.log.slice(-60),visited:Array.from(w.visited),cr:w.cr.map(c=>{const o=Object.assign({},c);o.w=Array.from(c.w);o.seen=c.seen?Array.from(c.seen):null;o.trial=null;return o})}};
World.unpack=function(d){const w=new World({seed:d.seed,n:0});w.cr=[];Object.assign(w,{tick:d.tick,next:d.next,instinct:d.instinct,deaths:d.deaths,births:d.births,share:d.share,food:d.food,water:d.water,hist:d.hist,log:d.log});w.visited=Uint8Array.from(d.visited);w.r=rng(d.seed+d.tick);for(const o of d.cr){o.w=Float32Array.from(o.w);o.seen=o.seen?Uint8Array.from(o.seen):null;w.cr.push(o)}return w};
root.Microcosm={World:World,W:W,H:H,YEAR:YEAR,NW:NW};if(typeof module!=='undefined')module.exports=root.Microcosm;
})(typeof globalThis!=='undefined'?globalThis:this);
