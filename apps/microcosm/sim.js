/* Microcosm 0.2 - a small hunter-gatherer band in temperate Ice-Age Europe. No LLM, no network, seeded and deterministic.
   Every demographic/biological number comes from params.js (with its source). Brains: small neural nets that learn during life. */
(function(root){'use strict';
const PM=(typeof module!=='undefined'&&module.exports)?require('./params.js'):root.MicrocosmParams;const V=PM.v;
const W=1600,H=1000,DAY=V('dayTicks'),YEAR=V('yearTicks'),[NIN,NHID,NOUT]=V('netShape'),NW=NIN*NHID+NHID+NHID*NOUT+NOUT;
const SIL=V('siler'),LACT=V('lactation')*YEAR,GEST=V('gestation')*YEAR,POST=V('postpartumInfecund')*YEAR,ADULT=V('adultAge')*YEAR;
const FFROM=V('fertileFrom')*YEAR,FTO=V('fertileTo')*YEAR,CONC=V('conceptionPerYear'),LEARN=V('learnEvery');
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const SYL=['ka','ri','mo','te','lu','na','vo','sha','ben','dra','ie','tor','mi','sa','gor','el','an','ur','la','ke'];
const KEYS=['id','name','sex','age','x','y','vx','vy','h','th','wm','sl','so','hp','p','met','preg','lastBirth','mom','dad','kids','gen','hue','act','thought','good','fail','rep','af','base','rw','ct','tr','asleep','eatAt','kind','goal'];
function hazard(ageY){return SIL[0]*Math.exp(-SIL[1]*ageY)+SIL[2]+SIL[3]*Math.exp(SIL[4]*ageY)}
class World{
 constructor(o){o=o||{};this.seed=(o.seed>>>0)||1;this.rs=this.seed;this.learn=o.learn!==false;this.tick=0;this.cr=[];this.nid=1;this.births=0;this.deaths=0;this.shared=0;this.log=[];this.hist=[];this.extinct=false;this.causes={};this.maxGen=1;this.meat=[];
  if(!o.empty)this.build(clamp(o.n||V('bandStart'),6,24))}
 rnd(){let a=this.rs=(this.rs+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
 gauss(){let u=0;while(u<1e-9)u=this.rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2831853*this.rnd())}
 range(a,b){return a+(b-a)*this.rnd()}
 phase(){return(this.tick%YEAR)/YEAR}
 season(){const p=this.phase();return p<.25?'Spring':p<.5?'Summer':p<.75?'Autumn':'Winter'}
 temp(){const p=this.phase(),Ts=V('tempSummer'),Tw=V('tempWinter');return(Ts+Tw)/2+(Ts-Tw)/2*Math.sin(6.2831853*(p-.125))-(this.isNight()?3:0)}
 dayPhase(){return(this.tick%DAY)/DAY}
 isNight(){return this.dayPhase()>=(this.season()==='Winter'?.68:.73)}
 year(){return Math.floor(this.tick/YEAR)}
 mult(k){const s=this.season();return k==='b'?(s==='Spring'?.35:s==='Summer'?1:s==='Autumn'?1.3:0):(s==='Spring'?.5:s==='Summer'?.6:s==='Autumn'?.7:.35)}
 name(sex){let n='';const k=2+(this.rnd()*2|0);for(let i=0;i<k;i++)n+=SYL[this.rnd()*SYL.length|0];return n[0].toUpperCase()+n.slice(1)}
 net(){const w=new Float32Array(NW);for(let i=0;i<NW;i++)w[i]=this.gauss()*.3;return w}
 person(sex,ageY,x,y,nn,mom,dad,gen){const m=PM.P,tr=(mu,sd)=>clamp(mu+this.gauss()*sd,.02,.98);
  const p=mom&&dad?{bold:clamp((mom.p.bold+dad.p.bold)/2+this.gauss()*.1,.02,.98),social:clamp((mom.p.social+dad.p.social)/2+this.gauss()*.1,.02,.98),curious:clamp((mom.p.curious+dad.p.curious)/2+this.gauss()*.1,.02,.98),generous:clamp((mom.p.generous+dad.p.generous)/2+this.gauss()*.1,.02,.98),dom:clamp((mom.p.dom+dad.p.dom)/2+this.gauss()*.08,.02,.98)}:{bold:tr(.5,.18),social:tr(.6,.15),curious:tr(.5,.18),generous:tr(V('sharingMean'),.15),dom:tr(V('dominanceMean'),.12)};
  return{id:this.nid++,name:this.name(sex),sex,age:Math.round(ageY*YEAR),x,y,vx:0,vy:0,h:.2+this.rnd()*.15,th:.15,wm:1,sl:.2,so:.3,hp:1,p,met:1+this.gauss()*.08,preg:null,lastBirth:null,mom:mom?mom.id:null,dad:dad?dad.id:null,kids:[],gen:gen||1,hue:mom?mom.hue+(this.rnd()-.5)*30:this.rnd()*50+15,act:'idle',thought:'',nn,good:0,fail:0,rep:0,af:{},base:null,rw:0,ct:0,tr:[],pend:null,asleep:false,eatAt:0,kind:'',tf:null,nearWater:false,nbN:0,nbA:0,tx:0,ty:0,wd:999}}
 build(n){const hx=W/2+this.range(-80,80),hy=H/2+this.range(-60,60);this.hearth={x:hx,y:hy};
  this.water=[];for(let i=0;i<2;i++){const a=this.rnd()*6.283,d=this.range(170,300);this.water.push({x:clamp(hx+Math.cos(a)*d,150,W-150),y:clamp(hy+Math.sin(a)*d,130,H-130),r:this.range(55,85)})}
  this.food=[];const place=(t,cnt,cap,rate)=>{let k=0,g=0;while(k<cnt&&g++<900){const a=this.rnd()*6.283,d=this.range(70,520),x=hx+Math.cos(a)*d,y=hy+Math.sin(a)*d;if(x<40||x>W-40||y<40||y>H-40)continue;if(this.water.some(w=>Math.hypot(w.x-x,w.y-y)<w.r*1.3))continue;this.food.push({t,x,y,n:cap*.6,cap,rate});k++}};
  place('b',44,8,.008);place('r',30,5,.004);
  const tpl=[.8,3.5,7,12,17,20,23,27,31,36,42,53],ages=[];for(let i=0;i<n;i++)ages.push(tpl[Math.floor(i*tpl.length/n)]*(1+(this.rnd()-.5)*.1));
  const adults=[];let fs=0,ms=0;
  for(let i=0;i<n;i++){const a=ages[i],ang=this.rnd()*6.283,d=this.range(20,90),x=hx+Math.cos(ang)*d,y=hy+Math.sin(ang)*d;let sex=i%2?'f':'m';const c=this.person(sex,a,x,y,this.net(),null,null,1);c.kind=sex;this.cr.push(c);if(a>=V('adultAge'))adults.push(c)}
  const fem=this.cr.filter(c=>c.sex==='f'&&c.age>=FFROM);for(const c of this.cr)if(c.age<ADULT){const mm=fem.length?fem[this.rnd()*fem.length|0]:null;if(mm){c.mom=mm.id;mm.kids.push(c.id);c.af[mm.id]=.8;mm.af[c.id]=.8;if(c.age<LACT)mm.lastBirth=this.tick-c.age}}
  this.say('A band of '+n+' people settles by the fire.')}
 say(m){this.log.push({t:this.tick,m});if(this.log.length>400)this.log.shift()}
 byId(id){for(const c of this.cr)if(c.id===id)return c;return null}
 near(c,pred,r){let b=null,bd=r*r;for(const o of this.cr){if(o===c||!pred(o))continue;const d=(o.x-c.x)**2+(o.y-c.y)**2;if(d<bd){bd=d;b=o}}return b}
 isKin(a,b){return a.id===b.mom||a.id===b.dad||b.id===a.mom||b.id===a.dad||(a.mom&&a.mom===b.mom)||(a.dad&&a.dad===b.dad)}
 decide(c){const t=this.tick,night=this.isNight(),T=this.temp(),hx=this.hearth.x,hy=this.hearth.y;
  const dh=Math.hypot(hx-c.x,hy-c.y);
  // nearest food (meat counts 1.6x)
  let fb=null,fd=1e9;for(const f of this.food){if(f.n<1)continue;const d=Math.hypot(f.x-c.x,f.y-c.y);if(d<fd){fd=d;fb=f}}
  for(const f of this.meat){if(f.n<1)continue;const d=Math.hypot(f.x-c.x,f.y-c.y)/1.6;if(d<fd){fd=d;fb=f}}
  c.tf=fb;let wb=null,wd=1e9,wp=null;for(const w of this.water){const d=Math.hypot(w.x-c.x,w.y-c.y)-w.r;if(d<wd){wd=d;wb=w}}
  c.wd=wd;c.nearWater=wd<18;
  // band: nearest other person; neighbour counts
  let nb=null,nd=1e9,n40=0,nA=0;for(const o of this.cr){if(o===c)continue;const d=Math.hypot(o.x-c.x,o.y-c.y);if(d<40)n40++;if(d<70){nA=Math.max(nA,.4+.6*(c.af[o.id]||0));c.af[o.id]=Math.min(1,(c.af[o.id]||0)+.0016)}const sc=d*(1.4-.6*(c.af[o.id]||0));if(sc<nd){nd=sc;nb=o}}
  c.nbN=n40;c.nbA=nA;
  const dirTo=(x,y)=>{const dx=x-c.x,dy=y-c.y,d=Math.hypot(dx,dy)||1;return[dx/d,dy/d,Math.min(1,d/600)]};
  const fdv=fb?dirTo(fb.x,fb.y):[0,0,1],wdv=wb?dirTo(wb.x,wb.y):[0,0,1],hdv=dirTo(hx,hy),ndv=nb?dirTo(nb.x,nb.y):[0,0,1];
  const cold=(1-c.wm)*(T<12?1:.3),sleepU=night?c.sl*1.2:c.sl*.5,lone=c.so*(.5+c.p.social)*.8;
  const urg=[c.h,c.th*1.15,cold,sleepU,lone];let bi=0;for(let i=1;i<5;i++)if(urg[i]>urg[bi])bi=i;
  if(c.goal!=null&&c.goal!==bi&&urg[c.goal]>.28&&urg[c.goal]>=urg[bi]*.8&&c.th<.9)bi=c.goal;if(c.wm<.25&&T<12)bi=2;if(c.th>.9)bi=1;c.goal=bi;
  let tx,ty,why;
  if(urg[bi]<.28){const a=(t*.013+c.id*1.7)%6.283,rr=70+c.p.curious*330;tx=hx+Math.cos(a)*rr;ty=hy+Math.sin(a)*rr*.7;why='wander';c.thought=c.p.curious>.55?'Curious about what is over the hill.':'Nothing pressing.'}
  else if(bi===0){if(fb){tx=fb.x;ty=fb.y;why='forage';c.thought=fb.t==='m'?'Hungry. There is meat over there.':'Hungry. Heading to food.'}else{const a=(t*.021+c.id)%6.283;tx=hx+Math.cos(a)*450;ty=hy+Math.sin(a)*300;why='search';c.thought='Hungry, but no food in sight.'}}
  else if(bi===1){tx=wb.x+(c.x<wb.x?-1:1)*wb.r*.9;ty=wb.y;why='drink';c.thought='Thirsty. Going to the water.'}
  else if(bi===2){tx=hx+(c.id%7-3)*9;ty=hy+((c.id>>3)%5-2)*9;why='warm';c.thought='Cold. Going to the fire.'}
  else if(bi===3){tx=hx+(c.id%7-3)*12;ty=hy+((c.id>>3)%5-2)*12;why='rest';c.thought=night?'Tired. Time to sleep by the fire.':'Tired.'}
  else{if(nb){tx=nb.x;ty=nb.y}else{tx=hx;ty=hy}why='company';c.thought=nb?'Lonely. Looking for company ('+nb.name+').':'Lonely.'}
  if(c.age>=LACT&&c.age<8*YEAR&&urg[bi]<.55){const mo=this.byId(c.mom);if(mo){tx=mo.x;ty=mo.y;why='company';c.thought='Staying close to '+mo.name+'.'}}
  if(c.preg&&bi>2&&urg[bi]<.5)c.thought+=' Expecting a child.';
  c.tx=tx;c.ty=ty;c.act=why;
  // network
  const sa=Math.sin(6.2831853*this.dayPhase()),ca=Math.cos(6.2831853*this.dayPhase()),sp=Math.sin(6.2831853*this.phase()),cp=Math.cos(6.2831853*this.phase());
  const I=c.in||(c.in=new Float32Array(NIN));
  I[0]=fdv[0];I[1]=fdv[1];I[2]=fdv[2];I[3]=wdv[0];I[4]=wdv[1];I[5]=wdv[2];I[6]=hdv[0];I[7]=hdv[1];I[8]=hdv[2];I[9]=ndv[0];I[10]=ndv[1];I[11]=ndv[2];
  I[12]=c.h;I[13]=c.th;I[14]=1-c.wm;I[15]=c.sl;I[16]=c.so;I[17]=night?1:0;I[18]=sa;I[19]=ca;I[20]=sp;I[21]=cp;I[22]=Math.min(1,c.age/(70*YEAR));I[23]=c.preg?1:0;
  const w=c.nn,o=c.out||(c.out=new Float32Array(NOUT)),hid=c.hid||(c.hid=new Float32Array(NHID));let k=0;
  for(let j=0;j<NHID;j++){let s=0;for(let i=0;i<NIN;i++)s+=I[i]*w[k++];hid[j]=Math.tanh(s)}
  for(let j=0;j<NHID;j++)hid[j]+=0;
  const bh=k;k+=NHID;let kk=k;for(let q=0;q<NOUT;q++){let s=w[kk+NHID*NOUT+q];for(let j=0;j<NHID;j++)s+=hid[j]*w[kk+q*NHID+j];o[q]=Math.tanh(s)}
  return[tx,ty,dh]}
 move(c){const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy),o=c.out;let ux=d>6?dx/d:0,uy=d>6?dy/d:0;const nu=.4;
  if(o){ux=ux*(1-nu)+o[0]*nu;uy=uy*(1-nu)+o[1]*nu}
  const l=Math.hypot(ux,uy);if(l>.05){ux/=l;uy/=l}else{ux=0;uy=0}
  const age=c.age,sp=age<LACT?0:age<ADULT?1.6:2.2;let s=sp;if(c.asleep)s=0;else if(o&&o[2]>.7&&c.h<.7&&c.th<.7)s*=.35;
  if(d<8&&(c.act==='forage'||c.act==='drink'||c.act==='rest'||c.act==='warm'))s=0;
  c.vx+=(ux*s-c.vx)*.25;c.vy+=(uy*s-c.vy)*.25;c.x=clamp(c.x+c.vx,20,W-20);c.y=clamp(c.y+c.vy,20,H-20);
  for(const w of this.water){const ex=c.x-w.x,ey=c.y-w.y,e=Math.hypot(ex,ey);if(e<w.r){c.x=w.x+ex/(e||1)*w.r;c.y=w.y+ey/(e||1)*w.r}}}
 die(c,cause){const i=this.cr.indexOf(c);if(i<0)return;this.cr.splice(i,1);this.deaths++;this.causes[cause]=(this.causes[cause]||0)+1;this.say(c.name+' ('+(c.age/YEAR).toFixed(1)+' y, '+(c.sex==='f'?'woman':'man')+') died: '+cause+'.');
  if(this.cr.length===0){this.extinct=true;this.say('The band has died out.')}
  for(const o of this.cr)if(o.age<LACT&&o.mom===c.id){o.orphan=true}}
 birth(m){const f=this.byId(m.preg.dad),sex=this.rnd()<.5?'f':'m',gen=m.gen+1,nn=new Float32Array(m.nn);for(let i=0;i<NW;i++)nn[i]+=this.gauss()*.12;
  const c=this.person(sex,0,m.x+this.range(-8,8),m.y+this.range(-8,8),nn,m,f,gen);c.h=.3;this.cr.push(c);m.kids.push(c.id);m.preg=null;m.lastBirth=this.tick;m.af[c.id]=.8;c.af[m.id]=.8;this.births++;this.maxGen=Math.max(this.maxGen,gen);
  this.say(m.name+' gave birth to '+c.name+(f?' (father '+f.name+')':'')+'.')}
 step(){if(this.extinct)return;const t=++this.tick,T=this.temp(),night=this.isNight(),winter=this.season()==='Winter',hx=this.hearth.x,hy=this.hearth.y;
  // environment
  if(t%10===0){const mb=this.mult('b'),mr=this.mult('r');for(const f of this.food){if(f.t==='b'){if(mb>0)f.n=Math.min(f.cap,f.n+f.rate*10*mb);else f.n=Math.max(0,f.n-.4)}else f.n=Math.min(f.cap,f.n+f.rate*10*mr)}
   const s=this.season(),sr=s==='Winter'?.009:s==='Summer'?.001:.004;if(this.rnd()<sr*10&&this.meat.length<14){const a=this.rnd()*6.283,d=this.range(150,650);this.meat.push({t:'m',x:clamp(hx+Math.cos(a)*d,40,W-40),y:clamp(hy+Math.sin(a)*d,40,H-40),n:10,age:0})}
   for(const m of this.meat)m.age+=10;this.meat=this.meat.filter(m=>m.n>=1&&m.age<800)}
  if(t%90===0){let fs=0;for(const f of this.food)fs+=f.n;for(const f of this.meat)fs+=f.n;this.hist.push({n:this.cr.length,f:fs,t});if(this.hist.length>400)this.hist.shift()}
  const list=this.cr.slice();
  for(const c of list){c.age++;const nw=c.nn;
   if(!c.in||(t+c.id)%4===0)this.decide(c);
   // needs
   const inf=c.age<LACT;
   c.h=Math.min(1,c.h+c.met/(V('hungerFullDays')*DAY)*(inf?.7:1));c.th=Math.min(1,c.th+1/(V('thirstFullDays')*DAY));
   const dh=Math.hypot(hx-c.x,hy-c.y);const loss=Math.max(0,(15-T)/23)/420,huddle=Math.min(.6,c.nbN*.15);let wmd=-loss*(1-huddle);if(dh<110)wmd+=1/60;else if(T>=15)wmd+=1/300;c.wm=clamp(c.wm+wmd,0,1);
   const sh=V('sleepHours')+(winter?V('sleepWinterExtra'):0);
   if(c.asleep){c.sl=Math.max(0,c.sl-1/(sh/24*DAY));if(c.sl<.05||!night&&c.sl<.3||c.h>.85||c.th>.85)c.asleep=false}else{c.sl=Math.min(1,c.sl+1/((24-sh)/24*DAY));if(night&&c.sl>.55&&dh<110&&c.h<.75&&c.th<.75)c.asleep=true}
   if(c.nbN>0)c.so=Math.max(0,c.so-.004*(.4+.6*c.nbA));else c.so=Math.min(1,c.so+(.5+c.p.social)/(1.8*DAY));
   if(c.nearWater&&c.th>.04){c.th=Math.max(0,c.th-.02);if(c.act==='drink')c.thought='Drinking.'}
   // infants: nursing from mother
   if(inf){const m=this.byId(c.mom);if(m){c.x=m.x+5;c.y=m.y+5;c.vx=0;c.vy=0;c.tx=c.x;c.ty=c.y;c.out=null;c.nearWater=false;c.tf=null;c.th=Math.max(0,c.th-.004);if(c.h>.1){c.h=Math.max(.05,c.h-.003);m.h=Math.min(1,m.h+.00045)}c.act='nursing';c.thought='Carried and nursed by '+m.name+'.'}else{c.tx=c.x;c.ty=c.y}}
   if(c.age>=LACT&&c.age<8*YEAR){const mo=this.byId(c.mom);if(mo&&Math.hypot(mo.x-c.x,mo.y-c.y)<40){c.th=Math.max(0,c.th-.003);c.h=Math.max(0,c.h-.0012);mo.h=Math.min(1,mo.h+.0003)}}
   // eating
   if(!inf&&c.tf&&c.h>.12&&t>=c.eatAt&&Math.hypot(c.tf.x-c.x,c.tf.y-c.y)<16&&c.tf.n>=1){const f=c.tf,val=(f.t==='b'?.2:f.t==='r'?.22:.4)*(c.age<ADULT?.6:1);f.n-=1;c.eatAt=t+8;c.act='eating';
    let give=0;if(c.age>=ADULT){const rc=this.near(c,o=>o.h>.5&&(o.age<ADULT||this.isKin(c,o)||(c.af[o.id]||0)>.4),45);if(rc&&this.rnd()<c.p.generous+(c.out?c.out[3]*.2:0)){give=val*.5;rc.h=Math.max(0,rc.h-give);c.af[rc.id]=Math.min(1,(c.af[rc.id]||0)+.05);rc.af[c.id]=Math.min(1,(rc.af[c.id]||0)+.05);c.rep=Math.min(1,c.rep+.02);this.shared++;c.act='sharing'}
     else if(c.p.dom>.6){const hv=this.near(c,o=>o.h>.7&&o.age>=ADULT,30);if(hv){hv.af[c.id]=Math.max(-1,(hv.af[c.id]||0)-.01);c.rep=Math.max(-1,c.rep-.01)}}}
    c.h=Math.max(0,c.h-(val-give))}
   // health
   if(c.h>=1)c.hp-=1/(2.5*DAY);if(c.th>=1)c.hp-=1/(.7*DAY);if(c.wm<=0)c.hp-=1/DAY;
   if(c.h<.7&&c.th<.7&&c.wm>.3&&c.hp<1)c.hp=Math.min(1,c.hp+1/(3*DAY));
   if(c.hp<=0){this.die(c,c.th>=1?'thirst':c.wm<=0?'cold':'starvation');continue}
   if(c.orphan&&c.age<LACT&&this.rnd()<.002){this.die(c,'orphaned infant');continue}
   // background mortality (checked every 10 ticks)
   if(t%10===0){const a=c.age/YEAR,hz=hazard(a)*10/YEAR;if(this.rnd()<hz){this.die(c,a<1?'infant illness':a<15?'childhood illness or accident':a<55?'illness or accident':'old age');continue}
    // conception
    if(c.sex==='f'&&!c.preg&&c.age>=FFROM&&c.age<=FTO&&(c.lastBirth==null||t-c.lastBirth>=POST)&&c.h<.75&&this.cr.length<V('maxPop')){const mt=this.near(c,o=>o.sex==='m'&&o.age>=FFROM&&!this.isKin(c,o),420);if(mt&&this.rnd()<CONC/YEAR*10){c.preg={dad:mt.id,at:t}}}
    if(c.preg&&t-c.preg.at>=GEST)this.birth(c)}
   // learning
   if(t%10===0){c.rw+=1-(.3*c.h+.2*c.th+.2*(1-c.wm)+.1*c.sl+.2*c.so)-(1-c.hp)*.5;c.ct++}
   if(!inf&&(t+c.id*7)%LEARN===0&&c.ct>5){const mean=c.rw/c.ct;c.rw=0;c.ct=0;c.tr.push(+mean.toFixed(3));if(c.tr.length>10)c.tr.shift();
    if(this.learn){if(c.pend){if(mean>=c.base){c.good++;c.base=mean}else{c.fail++;for(let q=0;q<c.pend.i.length;q++)nw[c.pend.i[q]]-=c.pend.d[q];c.base=.5*c.base+.5*mean}c.pend=null}
    else if(c.base==null)c.base=mean;
    const idx=[],dl=[];for(let q=0;q<8;q++){const i=this.rnd()*NW|0,d=this.gauss()*.25;idx.push(i);dl.push(d);nw[i]+=d}c.pend={i:idx,d:dl}}}
   this.move(c)}
  }
 pack(){const cr=this.cr.map(c=>{const o={};for(const k of KEYS)o[k]=c[k];o.nn=Array.from(c.nn);o.pend=c.pend;o.orphan=!!c.orphan;return o});
  return{v:2,seed:this.seed,rs:this.rs,learn:this.learn,tick:this.tick,nid:this.nid,births:this.births,deaths:this.deaths,shared:this.shared,causes:this.causes,maxGen:this.maxGen,extinct:this.extinct,hearth:this.hearth,water:this.water,food:this.food,meat:this.meat,cr,log:this.log.slice(-120),hist:this.hist}}
 static unpack(d){const w=new World({seed:d.seed,empty:true});for(const k of['rs','learn','tick','nid','births','deaths','shared','causes','maxGen','extinct','hearth','water','food','meat','hist'])w[k]=d[k];w.log=d.log||[];
  w.cr=d.cr.map(o=>{const c=Object.assign({},o);c.nn=Float32Array.from(o.nn);c.tf=null;c.nbN=0;c.nbA=0;c.tx=c.x;c.ty=c.y;c.wd=999;c.nearWater=false;return c});return w}
}
World.hazard=hazard;
const out={World,W,H,DAY,YEAR,NW,NIN,NHID,NOUT,hazard};
if(typeof module!=='undefined'&&module.exports)module.exports=out;else root.Microcosm=out;
})(typeof self!=='undefined'?self:this);
