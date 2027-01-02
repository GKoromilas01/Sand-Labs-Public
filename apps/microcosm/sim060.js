/* Microcosm 0.3 - a small hunter-gatherer band in temperate Ice-Age Europe. No LLM, no network, seeded and deterministic.
   Demographic/biological numbers come from params.js (with source). 0.3: beings are born with NO knowledge. They only have needs and feelings
   (pain when hurt, pleasure when a need is satisfied). A small neural net chooses how to move; it learns by reward (REINFORCE with an
   eligibility trace) and by copying others who just got a reward (imitation). Nothing tells them that water quenches thirst. */
(function(root){'use strict';
const PM=(typeof module!=='undefined'&&module.exports)?require('./params.js'):root.MicrocosmParams;const V=PM.v;
const W=4000,H=2500,DAY=V('dayTicks'),YEAR=V('yearTicks'),[NIN,NHID,NOUT]=V('netShape'),NW=NIN*NHID+NHID+NHID*NOUT+NOUT;
const OB1=NIN*NHID,OW2=OB1+NHID,OB2=OW2+NHID*NOUT;
const SIL=V('siler'),LACT=V('lactation')*YEAR,GEST=V('gestation')*YEAR,POST=V('postpartumInfecund')*YEAR,ADULT=V('adultAge')*YEAR;
const FFROM=V('fertileFrom')*YEAR,FTO=V('fertileTo')*YEAR,CONC=V('conceptionPerYear'),LEARN=V('learnEvery');
const SCENT=V('scent'),LR=V('learnRate'),GAIN=V('rewardGain'),LAMBDA=V('traceDecay'),SIG0=V('exploreStart'),SIG1=V('exploreEnd'),SIGN=V('exploreDecayEvents');
const hyp=(a,b)=>Math.sqrt(a*a+b*b),clamp=(x,a,b)=>x<a?a:x>b?b:x;
const COUNTRIES=[
 {c:'Greek',h:210,f:['Eleni','Maria','Katerina','Sofia','Despina'],m:['Giannis','Nikos','Kostas','Dimitris','Stelios']},
 {c:'Turkish',h:0,f:['Ayse','Elif','Zeynep','Selin','Defne'],m:['Mehmet','Emre','Kemal','Burak','Cem']},
 {c:'Brazilian',h:120,f:['Beatriz','Camila','Luana','Ines','Larissa'],m:['Thiago','Joao','Rafael','Caio','Mateus']},
 {c:'American',h:240,f:['Emily','Ashley','Megan','Jessica','Taylor'],m:['Jake','Tyler','Brandon','Cody','Wyatt']},
 {c:'Japanese',h:330,f:['Yuki','Sakura','Hana','Aiko','Mei'],m:['Haruto','Kenji','Ryo','Daiki','Sora']},
 {c:'Nigerian',h:50,f:['Amara','Ngozi','Folake','Ada','Chidi'],m:['Emeka','Tunde','Kelechi','Obinna','Segun']},
 {c:'Indian',h:28,f:['Priya','Anjali','Meera','Kavya','Divya'],m:['Arjun','Rohan','Vikram','Aarav','Dev']},
 {c:'Russian',h:190,f:['Natasha','Olga','Irina','Katya','Svetla'],m:['Ivan','Dmitri','Boris','Pavel','Sasha']},
 {c:'Egyptian',h:75,f:['Nour','Layla','Salma','Hoda','Mona'],m:['Omar','Karim','Youssef','Tarek','Hassan']},
 {c:'Mexican',h:155,f:['Lupe','Carmen','Xochitl','Rosa','Paloma'],m:['Diego','Mateo','Luis','Pancho','Chuy']},
 {c:'Irish',h:100,f:['Aoife','Siobhan','Niamh','Maeve','Orla'],m:['Cian','Seamus','Padraig','Declan','Finn']},
 {c:'Chinese',h:285,f:['Li Na','Mei Ling','Xiu','Jia','Lan'],m:['Wei','Jun','Bo','Chen','Hao']},
 {c:'Korean',h:300,f:['Min-ji','Soo-yeon','Ji-woo','Hana','Eun-ji'],m:['Joon','Min-jun','Seung','Tae-yang','Hyun']},
 {c:'Kenyan',h:20,f:['Wanjiru','Akinyi','Njeri','Auma','Chebet'],m:['Otieno','Kamau','Kiprono','Mwangi','Odhiambo']},
 {c:'Italian',h:350,f:['Giulia','Chiara','Francesca','Elena','Lucia'],m:['Marco','Luca','Matteo','Paolo','Enzo']},
 {c:'Peruvian',h:170,f:['Killa','Rosa','Yaritza','Nayra','Mayta'],m:['Mateo','Inti','Huayna','Rimac','Tupac']}];
// The 16 named people who start every world (portraits in media/faces). tribe: 0 Apostles, 1 Evangelists.
const CAST=[
 {cn:4,sex:'f',age:24,first:'Yuki',last:'Tanaka',tribe:0,ph:'media/faces/jp.jpg',tag:'Watches first, acts second',story:'A ferry mechanic\'s daughter who learned to read weather before words.'},
 {cn:0,sex:'m',age:48,first:'Nikos',last:'Papadakis',tribe:0,ph:'media/faces/gr.jpg',tag:'Stubborn old sea fisherman',story:'A fisherman who lost his boat but kept his stubbornness.'},
 {cn:5,sex:'f',age:33,first:'Amara',last:'Okafor',tribe:0,ph:'media/faces/ng.jpg',tag:'Sharp trader, warm laugh',story:'A market trader who can price anything and hears every lie.'},
 {cn:1,sex:'m',age:29,first:'Mehmet',last:'Yilmaz',tribe:1,ph:'media/faces/tr.jpg',tag:'Restless, loves shortcuts',story:'A former bus driver, always sure he knows a shortcut.'},
 {cn:2,sex:'f',age:21,first:'Camila',last:'Souza',tribe:1,ph:'media/faces/br.jpg',tag:'Dancer who cannot stay quiet',story:'A street dancer who has never once stayed quiet.'},
 {cn:3,sex:'m',age:56,first:'Jake',last:'Miller',tribe:1,ph:'media/faces/us.jpg',tag:'Carpenter who trusts hands',story:'A laid-off carpenter who trusts his hands over anyone\'s words.'},
 {cn:6,sex:'f',age:41,first:'Priya',last:'Sharma',tribe:1,ph:'media/faces/in.jpg',tag:'Midwife, calm in fear',story:'A village midwife who has calmed more fear than she can count.'},
 {cn:7,sex:'m',age:37,first:'Ivan',last:'Petrov',tribe:0,ph:'media/faces/ru.jpg',tag:'Silent guard, sudden humour',story:'A night guard, silent for hours, then suddenly very funny.'},
 {cn:8,sex:'f',age:27,first:'Layla',last:'Hassan',tribe:1,ph:'media/faces/eg.jpg',tag:'Patient restorer of books',story:'Restores old books and is patient with everything except lies.'},
 {cn:9,sex:'m',age:62,first:'Diego',last:'Hernandez',tribe:0,ph:'media/faces/mx.jpg',tag:'Old farmer who knows plants',story:'A retired farmer who knows every plant and ignores every rule.'},
 {cn:10,sex:'f',age:19,first:'Aoife',last:'Murphy',tribe:0,ph:'media/faces/ie.jpg',tag:'Shy until the music starts',story:'A fiddler\'s apprentice, shy until the music starts.'},
 {cn:11,sex:'m',age:44,first:'Wei',last:'Zhang',tribe:1,ph:'media/faces/cn.jpg',tag:'Counts everything twice',story:'A quiet accountant who counts everything twice, even fear.'},
 {cn:12,sex:'f',age:52,first:'Min-ji',last:'Kim',tribe:1,ph:'media/faces/kr.jpg',tag:'Diver who learned patience',story:'A sea diver whom cold water taught how to wait.'},
 {cn:13,sex:'m',age:23,first:'Otieno',last:'Kamau',tribe:0,ph:'media/faces/ke.jpg',tag:'Runner, first up the hill',story:'A long-distance runner, always first up the hill.'},
 {cn:14,sex:'f',age:35,first:'Giulia',last:'Rossi',tribe:0,ph:'media/faces/it.jpg',tag:'Cook who feeds everyone',story:'A cook who feeds everyone first and herself never.'},
 {cn:15,sex:'m',age:31,first:'Mateo',last:'Quispe',tribe:1,ph:'media/faces/pe.jpg',tag:'Mountain guide, loves silence',story:'A mountain guide whose favourite language is silence.'}];
const TRIBES=['Apostles','Evangelists'];

const SYL=['ka','ri','mo','te','lu','na','vo','sha','ben','dra','ie','tor','mi','sa','gor','el','an','ur','la','ke'];
const KEYS=['sur','tribe','ci','cn','id','name','sex','age','x','y','vx','vy','h','th','wm','sl','so','hp','p','met','preg','lastBirth','mom','dad','kids','gen','hue','act','thought','rep','af','rw','ct','tr','lastFight','hard','asleep','eatAt','bd','bg','custom','kind','nr','rT','sig','busy','nz','rb'];
function hazard(ageY){return SIL[0]*Math.exp(-SIL[1]*ageY)+SIL[2]+SIL[3]*Math.exp(SIL[4]*ageY)}
// ---- the brain: one hidden layer, tanh. weights layout: W1[j*NIN+i], B1[j], W2[q*NHID+j], B2[q]
function forward(w,I,hid,mu){for(let j=0;j<NHID;j++){let s=w[OB1+j];const b=j*NIN;for(let i=0;i<NIN;i++)s+=I[i]*w[b+i];hid[j]=Math.tanh(s)}
 for(let q=0;q<NOUT;q++){let s=w[OB2+q];const b=OW2+q*NHID;for(let j=0;j<NHID;j++)s+=hid[j]*w[b+j];mu[q]=Math.tanh(s)}}
const _d2=new Float32Array(NOUT),_dh=new Float32Array(NHID);
// gradient of log-probability of action a under Gaussian policy (mean mu, sd sig), written into g
function gradLogP(w,I,hid,mu,a,sig,g){const iv=1/sig;for(let q=0;q<NOUT;q++)_d2[q]=clamp((a[q]-mu[q])*iv,-6,6)*(1-mu[q]*mu[q]);
 for(let j=0;j<NHID;j++){let s=0;for(let q=0;q<NOUT;q++)s+=_d2[q]*w[OW2+q*NHID+j];_dh[j]=s*(1-hid[j]*hid[j])}
 for(let q=0;q<NOUT;q++){g[OB2+q]=_d2[q];for(let j=0;j<NHID;j++)g[OW2+q*NHID+j]=_d2[q]*hid[j]}
 for(let j=0;j<NHID;j++){g[OB1+j]=_dh[j];const b=j*NIN;for(let i=0;i<NIN;i++)g[b+i]=_dh[j]*I[i]}}
// Fishing pilot. All rates, stock and costs are game estimates, not biological constants.
function record(w,c,what){
 const b=w.book; b.events.push({tick:w.tick,id:c.id,name:c.name,what,teacher:c.rod.teacher,gen:c.gen});
 if(b.events.length>80)b.events.splice(1,1);
 w.say(c.name+' '+what);
}
function pickReader(w){
 const b=w.book, score=c=>.6*c.p.curious+.4*Math.min(1,c.nr/60);
 const c=w.cr.filter(c=>c.age>=ADULT).sort((a,d)=>score(d)-score(a)||a.id-d.id)[0];
 if(!c)return;
 b.reader=c.id;b.name=c.name;c.rod={teacher:null,stage:0,tries:0,caught:0,depth:0};
 record(w,c,'read The Secrets of Water');
}
function shore(c,p,d=6){
 const a=Math.atan2(c.y-p.y,c.x-p.x);
 return {x:p.x+(p.r+d)*Math.cos(a),y:p.y+(p.r+d)*Math.sin(a)}
}
function observe(w,c,action){
 const b=w.book,r=c.rod,t=w.tick;
  if(b.copy&&w.imit>0)for(const o of w.cr){
   if(o===c||o.rod||o.asleep||o.age<3*YEAR||hyp(o.x-c.x,o.y-c.y)>90)continue;
   if(w.rnd()>Math.min(1,w.imit*(1+o.p.curious+(o.mom===c.id||o.dad===c.id?.5:0))))continue;
   b.observed++;o.rod={teacher:c.id,fromGen:c.gen,depth:r.depth+1,source:c.name,stage:0,tries:0,caught:0,wait:t+20};
   record(w,o,'watched '+c.name+action);
  }
}
function waterWork(w,c){
 const b=w.book,r=c.rod,t=w.tick;
 if(!r||c.age<6*YEAR)return;
 r.casting=false;r.goal=null;
 if(c.asleep||c.hp<.42||c.th>.78||c.wm<.24||c.h>.88||c.act==='eating'||(c.fear>.53)||t<r.wait){r.work=0;return}
 const dist=p=>hyp(c.x-p.x,c.y-p.y);
 // Periodic re-tying offers children who were born later a chance to see the technique.
 if(r.stage===3&&r.caught&&t%DAY===c.id%DAY&&!r.work){
  observe(w,c,' re-tie a fishing line');c.busy=t+5;c.act='tying line';return
 }
 if(r.stage===3&&c.h<.135&&r.caught>0&&!r.work)return;
 
 let p;
 if(r.stage<3){
  const k=r.stage;
  if(!r.target||r.target.ready>t){
   const f=b.nodes.filter(a=>a.k===k&&a.ready<=t).sort((a,d)=>dist(a)-dist(d))[0];
   if(!f)return;r.target=f;
  }
  p=r.target;
  if(dist(p)>8){r.goal=p;c.act=['seeking wood','seeking fibre','seeking a thorn'][k];return}
  p.ready=t+DAY;r.target=null;r.stage++;c.sl=Math.min(1,c.sl+.008);
  if(r.stage<3)return;
  r.tries++;c.busy=t+8;
  if(w.rnd()>.45+.09*Math.min(4,r.tries)+.16*c.p.curious){r.stage=0;r.wait=t+30;record(w,c,'broke the rod and must try again');return}
  r.uses=5;b.rods++;record(w,c,'made a fishing rod');
  observe(w,c,' build a rod');
  return
 }
 const l=b.lakes.filter(a=>a.stock>0).sort((a,d)=>dist(a)-a.r-dist(d)+d.r)[0];
 if(!l)return;
 p=shore(c,l);if(dist(p)>5){r.goal=p;r.work=0;c.act='seeking the shore';return}
 r.casting=true;r.float=shore(c,l,-10);c.act='fishing';r.work=(r.work||0)+1;
 if(r.work<45)return;
 r.work=0;r.casting=false;r.wait=t+20;c.sl=Math.min(1,c.sl+.015);
 if(w.rnd()<.48+.055*Math.min(5,r.caught)){
  l.stock--;b.caught++;r.caught++;const f={t:'fish',x:c.x,y:c.y,n:1,age:0,angler:c.id};
  w.meat.push(f);c.fc=c.tf=f;
  if(r.caught===1){b.fishers++;if(r.teacher){b.learned++;if(r.fromGen<c.gen)b.nextGen++}record(w,c,'caught a first fish'+(r.source?' after watching '+r.source:''))}
 }
 if(--r.uses===0)r.stage=0;
}
function initBook(w,o){
 const nodes=[],h=w.hearth;
 // Forage patches: fallen wood, plant fibres and hook thorns near camp.
 for(let k=0;k<3;k++)for(let i=0;i<8;i++){
 const a=i*Math.PI/4+k*.22,d=[72,53,24][k];nodes.push({k,x:h.x+d*Math.cos(a),y:h.y+d*Math.sin(a),ready:0})}
 w.book={copy:o.copy!==false,nodes,lakes:w.water.filter(p=>!p.rv&&!p.sea).map(p=>({...p,stock:8})),events:[],nextGen:0,observed:0,rods:0,caught:0,eaten:0,fishers:0,learned:0}
}

class World{
 constructor(o){o=o||{};this.seed=(o.seed>>>0)||1;this.predN=o.pred!=null?Math.max(0,o.pred|0):V('predCount');this.bearN=o.bears!=null?Math.max(0,o.bears|0):V('bearCount');this.rs=this.seed;this.mode=o.mode==='amoebas'?'amoebas':o.mode==='families'?'families':'wild';this.learn=o.learn!=null?!!o.learn:true;this.mothers=o.mothers!=null?Math.max(2,Math.min(4,o.mothers|0)):4;this.inherit=o.inherit!=null?clamp(+o.inherit,0,.6):V('inheritNet');this.instinct=o.instinct!=null?clamp(+o.instinct,0,1):V('instinct');this.doc=o.doc&&o.doc.length===2?o.doc:[{},{}];this.hard0=o.hardiness!=null?clamp(+o.hardiness,1,6):1;this.imit=o.imitation!=null?clamp(+o.imitation,0,2):V('imitation');
  this.reg={};this.esc=0;this.stand=0;this.sh={b:0,n:0,i:0};this.tick=0;this.preds=[];this.fauna=[];this.fallen=[];this.done=false;this.founders=o.founders||null;this.extras=o.extras||[];this.slots=o.slots||null;this.council=!!o.council;this.cq=[];this.cr=[];this.nid=1;this.births=0;this.deaths=0;this.shared=0;this.log=[];this.hist=[];this.extinct=false;this.causes={};this.maxGen=1;this.meat=[];this.animals=[];this.kills=0;this.gens={};this.firsts={};
  this._g=new Float32Array(NW);if(!o.empty)this.build(clamp(o.n||V('bandStart'),6,24));if(o.book&&!o.empty)initBook(this,o)}
 rnd(){let a=this.rs=(this.rs+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
 gauss(){let u=0;while(u<1e-9)u=this.rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2831853*this.rnd())}
 range(a,b){return a+(b-a)*this.rnd()}
 hardness(){const y=V('calmYears');return y<=0?1:Math.min(1,V('calmStart')+(1-V('calmStart'))*this.tick/(y*YEAR))}
 phase(){return(this.tick%YEAR)/YEAR}
 season(){const p=this.phase();return p<.25?'Spring':p<.5?'Summer':p<.75?'Autumn':'Winter'}
 temp(){const p=this.phase(),Ts=V('tempSummer'),Tw=V('tempWinter');return(Ts+Tw)/2+(Ts-Tw)/2*Math.sin(6.2831853*(p-.125))-(this.isNight()?3:0)}
 dayPhase(){return(this.tick%DAY)/DAY}
 isNight(){return this.dayPhase()>=(this.season()==='Winter'?.68:.73)}
 year(){return Math.floor(this.tick/YEAR)}
 mult(k){const s=this.season();return k==='b'?(s==='Spring'?.35:s==='Summer'?1:s==='Autumn'?1.3:0):(s==='Spring'?.5:s==='Summer'?.6:s==='Autumn'?.7:.35)}
 name(sex){let n='';const k=2+(this.rnd()*2|0);for(let i=0;i<k;i++)n+=SYL[this.rnd()*SYL.length|0];return n[0].toUpperCase()+n.slice(1)}
 net(){const w=new Float32Array(NW);for(let i=0;i<OB1;i++)w[i]=this.gauss()*.18;for(let i=OW2;i<OB2;i++)w[i]=this.gauss()*.25;return w}
 person(sex,ageY,x,y,nn,mom,dad,gen){const tr=(mu,sd)=>clamp(mu+this.gauss()*sd,.02,.98);
  const p={bold:.5,social:.5,curious:.5,generous:.5,dom:.5,resist:.3};
  const nm=this.name(sex),id=this.nid++;this.reg[id]={n:nm,s:sex,m:mom?mom.id:null,d:dad?dad.id:null,g:gen||1,b:this.tick,x:null,cause:null,kids:0};
  return{id,name:nm,sex,t0:this.tick,age:Math.round(ageY*YEAR),x,y,vx:0,vy:0,h:.2+this.rnd()*.15,th:.15,wm:1,sl:.2,so:.3,hp:1,p,met:1+this.gauss()*.08,preg:null,lastBirth:null,mom:mom?mom.id:null,dad:dad?dad.id:null,kids:[],gen:gen||1,hue:mom?mom.hue+(this.rnd()-.5)*30:this.rnd()*50+15,act:'idle',thought:'',nn,rep:0,af:{},rw:0,ct:0,tr:[],asleep:false,eatAt:0,kind:'',tf:null,nearWater:false,nbN:0,nbA:0,tx:0,ty:0,wd:999,nr:0,rT:-999,sig:SIG0,a:new Float32Array(NOUT),prev:null}}
 assignCountry(c,cn,used){const C=COUNTRIES[cn%COUNTRIES.length],pool=c.sex==='f'?C.f:C.m;let nm=pool[this.rnd()*pool.length|0];if(used)for(let k=0;k<6&&used.has(nm);k++)nm=pool[this.rnd()*pool.length|0];if(used)used.add(nm);c.cn=cn%COUNTRIES.length;c.name=nm;c.hue=C.h;if(this.reg&&this.reg[c.id])this.reg[c.id].n=nm}
 sexes(n){const s=[];let f=0;for(let i=0;i<n;i++){const x=this.rnd()<.5?'f':'m';s.push(x);if(x==='f')f++}const minEach=Math.min(4,n>>1);while(f<minEach){const i=this.rnd()*n|0;if(s[i]==='m'){s[i]='f';f++}}while(n-f<minEach){const i=this.rnd()*n|0;if(s[i]==='f'){s[i]='m';f--}}return s}
 build(n){const hx=W/2+this.range(-80,80),hy=H/2+this.range(-60,60);this.hearth={x:hx,y:hy};
  this.water=[];for(let i=0;i<3;i++){const a=this.rnd()*6.283,d=this.range(170,330);this.water.push({x:clamp(hx+Math.cos(a)*d,150,W-150),y:clamp(hy+Math.sin(a)*d,130,H-130),r:this.range(55,85)})}
  for(let i=0;i<5;i++){const x=this.range(300,W-300),y=this.range(250,H-700);if(hyp(x-hx,y-hy)<600)continue;this.water.push({x,y,r:this.range(70,130)})}
  for(let x=-40;x<W+60;x+=130)this.water.push({x,y:H-10+Math.sin(x*.004)*18,r:120,sea:1});
  {const p0=this.water[0];let ra=Math.atan2(p0.y-hy,p0.x-hx),rx=p0.x,ry=p0.y;for(let i=0;i<46;i++){ra+=Math.sin(i*.5+hx*.013)*.2;rx+=Math.cos(ra)*30;ry+=Math.sin(ra)*30;if(rx<-30||rx>W+30||ry<-30||ry>H+30)break;if(hyp(rx-hx,ry-hy)<190)break;this.water.push({x:rx,y:ry,r:19,rv:1})}}
  this.food=[];const place=(t,cnt,cap,rate)=>{let k=0,g=0;while(k<cnt&&g++<4000){const a=this.rnd()*6.283,d=this.range(70,1500),x=hx+Math.cos(a)*d,y=hy+Math.sin(a)*d;if(x<40||x>W-40||y<40||y>H-40)continue;if(this.water.some(w=>hyp(w.x-x,w.y-y)<w.r*1.3))continue;this.food.push({t,x,y,n:cap*.6,cap,rate});k++}};
  place('b',230,8,.008);place('r',160,5,.004);
  // trees and bushes are scenery (no gameplay): placed once so the world looks like a real landscape
  this.trees=[];for(let k=0,g=0;k<300&&g++<5000;){const x=this.range(40,W-40),y=this.range(40,H-40);if(hyp(x-hx,y-hy)<150)continue;if(this.water.some(w=>hyp(w.x-x,w.y-y)<w.r*1.4))continue;this.trees.push({x,y,s:.8+this.rnd()*.6,k:this.rnd()<.6?0:1});k++}
  for(let i=0;i<36;i++)this.spawnAnimal(true);
  if(this.mode==='wild'){this.buildWild(V('founderCount'));for(let i=0;i<this.predN;i++)this.spawnPred()}else if(this.mode==='families')this.buildFamilies();else this.buildAmoebas(n);
  this.say(this.mode==='wild'?'Sixteen adults with no knowledge settle by the fire. Wolves roam the land.':this.mode==='families'?'Four mothers and their children settle by the fire.':'A band of '+n+' adults with no knowledge settles by the fire.')}
 buildWild(n){this._off=this.rnd()*12|0;this._used=new Set();const hx=this.hearth.x,hy=this.hearth.y;n=Math.min(n,CAST.length);
  for(let i=0;i<n;i++){const k=CAST[i],sl=this.slots&&this.slots[i]?this.slots[i]:null,sx=sl?sl.sex:k.sex,ang=this.rnd()*6.283,d=this.range(20,90),tx=k.tribe?1:-1;const c=this.person(sx,k.age,hx+Math.cos(ang)*d,hy+Math.sin(ang)*d,this.net(),null,null,1);c.kind=sx;c.cn=k.cn;c.hue=COUNTRIES[k.cn].h;c.sur=k.last;c.tribe=k.tribe;c.ci=i;c.name=sl?String(sl.name||'Player').slice(0,32):k.first+' '+k.last;if(sl){c.custom=1;c.p=Object.assign({},sl.p)}
   const f=this.founders&&this.founders[i];if(f)c.nn=Float32Array.from(f.nn);c.bg=this.newBg();this.setBody(c);c.met*=1-(c.bd.w-1)*.5;const r=this.reg[c.id];r.n=c.name;if(r.lk){r.lk.ph=sl?(sl.ph||null):k.ph;r.lk.cn=k.cn;if(sl)r.lk.vis=1}this.cr.push(c)}
  this.extras.forEach((e,k)=>{const a=24,ang=this.rnd()*6.283,d=this.range(20,90);const c=this.person(e.sex,a,hx+Math.cos(ang)*d,hy+Math.sin(ang)*d,this.net(),null,null,1);c.kind=e.sex;this.assignCountry(c,(this._off+12+k)%12,null);c.name=String(e.name||'Visitor').slice(0,32);c.custom=1;c.p=Object.assign({},e.p);c.bg=this.newBg();this.setBody(c);const r=this.reg[c.id];r.n=c.name;if(r.lk){r.lk.ph=e.ph||null;r.lk.vis=1}this.cr.push(c)})}
 LOCI=6
 newBg(){const al=(mu,sd,lo,hi)=>{const a=[];for(let i=0;i<2;i++){const h=[];for(let k=0;k<this.LOCI;k++)h.push(clamp(mu+this.gauss()*sd,lo,hi));a.push(h)}return a};return{w:al(1,.42,.4,1.7),hg:al(1,.21,.7,1.3),look:al(.5,.5,0,1)}}
 // children get, at each of 6 loci per trait, one randomly chosen copy from each parent (Mendel), with rare small mutations. So a child sits between its parents, siblings differ, and grandparents can show again.
 childBg(m,f){const o={};for(const k of['w','hg','look']){const pick=(par)=>{const g=par&&par.bg?par.bg[k]:this.newBg()[k],h=[];for(let i=0;i<this.LOCI;i++){let v=g[this.rnd()<.5?0:1][i];if(this.rnd()<.02)v+=this.gauss()*.08;h.push(v)}return h};o[k]=[pick(m),pick(f)]}return o}
 setBody(c){const mean=a=>(a[0].reduce((x,y)=>x+y,0)+a[1].reduce((x,y)=>x+y,0))/(2*this.LOCI),g=c.bg;c.bd={w:clamp(mean(g.w),.8,1.3),hg:clamp(mean(g.hg)*(c.sex==='m'?1.04:.97),.85,1.15),look:clamp(mean(g.look),0,1)};c.bd.sp=clamp(1-(c.bd.w-1)*.45,.9,1.1);if(this.reg&&this.reg[c.id])this.reg[c.id].lk={s:c.sex,cn:c.cn,h:c.hue,w:+c.bd.w.toFixed(2),hg:+c.bd.hg.toFixed(2),id:c.id}}
 spawnFauna(){const hx=this.hearth.x,hy=this.hearth.y,put=(k,n,cx,cy,sp)=>{for(let i=0;i<n;i++){for(let g=0;g<60;g++){let x,y;if(cx==null){const a=this.rnd()*6.283,d=this.range(sp[0],sp[1]);x=hx+Math.cos(a)*d;y=hy+Math.sin(a)*d}else{x=cx+this.range(-40,40);y=cy+this.range(-40,40)}if(x<60||x>W-60||y<60||y>H-60)continue;if(this.water.some(w=>hyp(w.x-x,w.y-y)<w.r*1.3))continue;this.fauna.push({k,x,y,vx:0,vy:0,dir:this.rnd()*6.283,st:150,id:this.nid++});break}}};
  put('hare',V('hareCount'),null,null,[260,1500]);put('fox',V('foxCount'),null,null,[500,1700]);
  const bn=V('bisonHerd');if(bn>0){const a=this.rnd()*6.283,d=this.range(900,1700),cx=clamp(hx+Math.cos(a)*d,200,W-200),cy=clamp(hy+Math.sin(a)*d,200,H-200);put('bison',bn,cx,cy)}
  put('lion',V('lionCount'),null,null,[1100,1800]);
  for(let i=0;i<this.bearN;i++){const w=this.water.length?this.water[Math.floor(this.rnd()*this.water.length)]:null;if(!w)break;for(let g=0;g<40;g++){const a=this.rnd()*6.283,x=w.x+Math.cos(a)*w.r*1.5,y=w.y+Math.sin(a)*w.r*1.5;if(x<60||x>W-60||y<60||y>H-60||hyp(x-hx,y-hy)<500)continue;this.fauna.push({k:'bear',x,y,vx:0,vy:0,dir:this.rnd()*6.283,st:150,rest:0,tgt:null,id:this.nid++,wi:this.water.indexOf(w)});break}}}
 guardOf(c){if(c.age>=8*YEAR)return null;for(const id of [c.mom,c.dad]){const g=id&&this.byId(id);if(g&&g.age>=ADULT&&g.hp>.3&&hyp(g.x-c.x,g.y-c.y)<45)return g}return null}
 stepBears(){const t=this.tick,night=this.isNight(),hx=this.hearth.x,hy=this.hearth.y;
  for(const f of this.fauna){if(f.k!=='bear')continue;let sx=0,sy=0,sp=.3;
   const w=this.water[f.wi]||this.water[0];
   if(f.rest>t){f.tgt=null;f.run=false;if(w&&hyp(w.x-f.x,w.y-f.y)>w.r*1.6){const dx=w.x-f.x,dy=w.y-f.y,d=hyp(dx,dy)||1;sx=dx/d;sy=dy/d;sp=.25}else if(t%80===0){f.dir+=this.gauss()*.8;sx=Math.cos(f.dir)*.4;sy=Math.sin(f.dir)*.4;sp=.2;if(w&&hyp(w.x-f.x,w.y-f.y)<w.r*1.7&&this.rnd()<.3)this.bearFish=(this.bearFish||0)+1}}
   else{let tg=f.tgt&&this.cr.includes(f.tgt)?f.tgt:null;if(!tg){let bd=V('bearSight');for(const c of this.cr){if(c.age<LACT)continue;const d=hyp(c.x-f.x,c.y-f.y);if(d<bd&&!(night&&hyp(c.x-hx,c.y-hy)<110)){bd=d;tg=c}}f.tgt=tg}
    if(tg){const dx=tg.x-f.x,dy=tg.y-f.y,d=hyp(dx,dy)||1;let grp=0;for(const o of this.cr)if(o.age>=ADULT&&hyp(o.x-tg.x,o.y-tg.y)<45)grp++;
     {const gd=this.guardOf(tg);if(gd){f.rest=t+DAY;f.tgt=null;this.guards=(this.guards||0)+1;this.say(gd.name+' shielded '+tg.name+' and a bear backed off.');continue}}if(grp>=3||(night&&hyp(tg.x-hx,tg.y-hy)<110)){f.rest=t+DAY;f.tgt=null;this.bearAway=(this.bearAway||0)+1;this.first('bearaway',tg.name+' and the others stood together and a bear backed off.')}
     else if(d<14){tg.hp-=V('bearBite');tg.lastBear=t;this.bearHit=(this.bearHit||0)+1;tg.p.bold=Math.max(.05,tg.p.bold-.08);f.rest=t+DAY*3;f.tgt=null;this.say(tg.name+' was mauled by a bear.')}
     else if(f.st>0){if(f.st>140)this.first('bearstalk','A bear is stalking '+tg.name+'.');sx=dx/d;sy=dy/d;sp=1.7;f.st--;f.run=true}else{f.rest=t+DAY;f.tgt=null;f.run=false;f.st=150;this.bearEsc=(this.bearEsc||0)+1;this.say(tg.name+' escaped from a bear.')}}
    else{f.run=false;if(w&&hyp(w.x-f.x,w.y-f.y)>w.r*2.4){const dx=w.x-f.x,dy=w.y-f.y,d=hyp(dx,dy)||1;sx=dx/d;sy=dy/d}else{if(t%60===0)f.dir+=this.gauss()*.9;sx=Math.cos(f.dir);sy=Math.sin(f.dir)}sp=.3;if(f.st<150)f.st+=.35}}
   f.vx+=(sx*sp-f.vx)*.2;f.vy+=(sy*sp-f.vy)*.2;f.x=clamp(f.x+f.vx,40,W-40);f.y=clamp(f.y+f.vy,40,H-40);
   for(const q of this.water){const ex=f.x-q.x,ey=f.y-q.y,e=hyp(ex,ey);if(e<q.r*1.1){f.x=q.x+ex/(e||1)*q.r*1.1;f.y=q.y+ey/(e||1)*q.r*1.1}}}}
 stepFauna(){const t=this.tick,F=this.fauna;if(!F.length)return;
  for(let i=F.length-1;i>=0;i--){const f=F[i];if(f.k==='bear')continue;let thr=null,td=1e9;
   const R={hare:70,fox:130,bison:70,lion:380}[f.k];
   for(const c of this.cr){if(c.age<LACT)continue;const d=hyp(c.x-f.x,c.y-f.y);if(d<td){td=d;thr=c}}
   let tx=null,ty=null,ts=1e9;
   if(f.k==='hare'){for(const o of F)if(o.k==='fox'){const d=hyp(o.x-f.x,o.y-f.y);if(d<90&&d<ts){ts=d;tx=o.x;ty=o.y}}for(const p of this.preds){const d=hyp(p.x-f.x,p.y-f.y);if(d<100&&d<ts){ts=d;tx=p.x;ty=p.y}}}
   let sx=0,sy=0,sp;
   if(thr&&td<R&&f.st>0||tx!=null){const ax=tx!=null?tx:thr.x,ay=tx!=null?ty:thr.y,dx=f.x-ax,dy=f.y-ay,d=hyp(dx,dy)||1;sx=dx/d;sy=dy/d;sp=f.k==='lion'?.9:f.k==='bison'?1.1:1.9;f.st--;f.run=true}
   else if(f.k==='fox'&&f.st>20){let h=null,hd=200;for(const o of F)if(o.k==='hare'){const d=hyp(o.x-f.x,o.y-f.y);if(d<hd){hd=d;h=o}}
    if(h){const dx=h.x-f.x,dy=h.y-f.y,d=hyp(dx,dy)||1;if(d<9){F.splice(F.indexOf(h),1);f.st=40;f.rest=t+DAY*3;if(i>=F.length)continue;continue}sx=dx/d;sy=dy/d;sp=1.95;f.st-=.5;f.run=true}
    else{f.run=false;if(t%60===0)f.dir+=this.gauss()*.9;sx=Math.cos(f.dir);sy=Math.sin(f.dir);sp=.35;if(f.st<150)f.st+=.35}}
   else{f.run=false;if(t%60===0||f.dir==null)f.dir+=this.gauss()*.9;sx=Math.cos(f.dir);sy=Math.sin(f.dir);sp=f.k==='bison'?.22:f.k==='lion'?.3:.3;if(f.st<150)f.st+=.35}
   if(f.rest>t&&f.k==='fox'){sx=0;sy=0}
   f.vx+=(sx*sp-f.vx)*.2;f.vy+=(sy*sp-f.vy)*.2;f.x=clamp(f.x+f.vx,40,W-40);f.y=clamp(f.y+f.vy,40,H-40);if(f.x<=40||f.x>=W-40||f.y<=40||f.y>=H-40)f.dir+=3.1;
   for(const w of this.water){const ex=f.x-w.x,ey=f.y-w.y,e=hyp(ex,ey);if(e<w.r*1.1){f.x=w.x+ex/(e||1)*w.r*1.1;f.y=w.y+ey/(e||1)*w.r*1.1;f.dir+=2}}}
  if(t%600===0){const hc=F.filter(o=>o.k==='hare').length;if(hc<V('hareCount')-4&&this.season()==='Spring'){const m=F.filter(o=>o.k==='hare')[0];if(m)F.push({k:'hare',x:m.x+3,y:m.y+3,vx:0,vy:0,dir:this.rnd()*6.283,st:150,id:this.nid++})}}}
 infect(c){const t=this.tick;if(c.sick&&t<c.sick)return;c.sick=t+DAY*3;c.lastSick=t;this.infections=(this.infections||0)+1;this.first('sick'+c.id,c.name+' fell ill after eating raw food.')}
 spawnPred(){const hx=this.hearth.x,hy=this.hearth.y;for(let g=0;g<60;g++){const a=this.rnd()*6.283,d=this.range(380,1500),x=hx+Math.cos(a)*d,y=hy+Math.sin(a)*d;if(x<60||x>W-60||y<60||y>H-60)continue;if(this.water.some(w=>hyp(w.x-x,w.y-y)<w.r*1.3))continue;this.preds.push({x,y,vx:0,vy:0,st:120,dir:this.rnd()*6.283,rest:0,tgt:null,chase:false});return}}
 fit(c){const e=((c.dt!=null?c.dt:this.tick)-(c.t0||0))/YEAR;return c.kids.length*2+e}
 genomes(){const a=this.fallen.concat(this.cr.map(c=>({nn:c.nn0||c.nn,p:c.p,bd:c.bd,fit:this.fit(c),n:c.name,qs:(c.cq||[]).map(x=>x.k),cn:c.cn,kids:c.kids.length,yrs:+(c.age/YEAR).toFixed(1),tr:c.tribe||0,lk:this.reg[c.id]&&this.reg[c.id].lk})));a.sort((x,y)=>y.fit-x.fit);return a.slice(0,40)}
 report(){const t=this.tick,y=t/YEAR,R=Object.values(this.reg),f=this.firsts,alive=this.cr.length,b=this.sh,tot=(b.b+b.n+b.i)||1;
  const goals=[['Survive 1 year',y>=1],['Survive 5 years',y>=5],['Survive 10 years',y>=10],['Survive '+V('capYears')+' years',y>=V('capYears')],['First hunt',f.kill!=null],['First baby',this.births>0],['Three generations',this.maxGen>=3],['Five generations',this.maxGen>=5],['Stand together against a wolf',this.stand>0],['Share food 10 times',this.shared>=10],['A child grows up',R.some(r=>r.g>1&&((r.x||t)-r.b)/YEAR>=14)]];
  const lines=[];for(const r of R){if(r.m==null&&r.d==null){lines.push({id:+Object.keys(this.reg).find(k=>this.reg[k]===r),n:r.n,lk:r.lk,desc:0})}}
  const root=id=>{let r=this.reg[id];while(r&&r.m!=null)r=this.reg[r.m];return r};
  for(const L of lines)L.desc=0;for(const r of R){if(r.m==null)continue;const rs=new Set([root(r.m),r.d!=null?root(r.d):null]);for(const L of lines)if(rs.has(this.reg[L.id]))L.desc++}
  const people=this.cr.map(c=>({lk:this.reg[c.id]&&this.reg[c.id].lk,n:c.name,kids:c.kids.length,yrs:+(c.age/YEAR).toFixed(1),p:c.p,alive:true})).concat(R.filter(r=>r.x!=null&&r.p).map(r=>({lk:r.lk,n:r.n,kids:r.kids,yrs:r.age,p:r.p,alive:false})));people.sort((a,b)=>(b.kids*2+b.yrs/8)-(a.kids*2+a.yrs/8));const avg={};for(const k of['bold','social','curious','generous','dom']){avg[k]=this.cr.length?this.cr.reduce((x,c)=>x+c.p[k],0)/this.cr.length:.5}
  return{traits:{avg,top:people.slice(0,5)},years:+y.toFixed(1),alive,births:this.births,deaths:this.deaths,maxGen:this.maxGen,kills:this.kills,escapes:this.esc,stands:this.stand,shared:this.shared,causes:this.causes,goals,lines,share:{brain:b.b/tot,noise:b.n/tot,instinct:b.i/tot}}}
 summary(){return{years:+(this.tick/YEAR).toFixed(2),births:this.births,deaths:this.deaths,maxGen:this.maxGen,kills:this.kills,alive:this.cr.length,causes:this.causes,survived:!this.extinct}}
 stepPreds(){const t=this.tick,night=this.isNight(),hx=this.hearth.x,hy=this.hearth.y,sight=V('predSight')*(night?1.25:1);
  for(const p of this.preds){let sx=0,sy=0,sp;
   if(p.rest>t){p.chase=false;p.tgt=null;if(t%50===0)p.dir+=this.gauss()*.8;sx=Math.cos(p.dir);sy=Math.sin(p.dir);sp=.6;if(p.st<120)p.st+=.5}
   else{let tg=p.tgt&&this.cr.includes(p.tgt)?p.tgt:null;if(!tg){let bd=sight;for(const c of this.cr){if(c.age<LACT)continue;const d=hyp(c.x-p.x,c.y-p.y);if(d<bd&&!(night&&hyp(c.x-hx,c.y-hy)<110)){bd=d;tg=c}}p.tgt=tg;if(tg&&!p.chase){p.chase=true}}
    if(tg){const dx=tg.x-p.x,dy=tg.y-p.y,d=hyp(dx,dy)||1;let grp=0;for(const o of this.cr)if(o.age>=ADULT&&hyp(o.x-tg.x,o.y-tg.y)<45)grp++;
     {const gd=this.guardOf(tg);if(gd){p.rest=t+DAY;p.tgt=null;this.guards=(this.guards||0)+1;this.say(gd.name+' shielded '+tg.name+' and a wolf backed off.');continue}}if(grp>=3||(night&&hyp(tg.x-hx,tg.y-hy)<110)){p.rest=t+DAY;p.tgt=null;this.stand++;this.first('wolfaway',tg.name+' and the others stood together and a wolf backed off.');continue}
     if(d<11){tg.hp-=V('predBite');tg.lastWolf=t;tg.p.bold=Math.max(.05,tg.p.bold-.06);p.rest=t+DAY*3;p.tgt=null;this.say(tg.name+' was mauled by a wolf.');continue}
     if(p.st>0){sx=dx/d;sy=dy/d;sp=2.45;p.st--}else{p.rest=t+DAY*.7;p.tgt=null;p.chase=false;this.say(tg.name+' escaped from a wolf.');tg.p.bold=Math.min(.95,tg.p.bold+.04);this.esc++;continue}}
    else{let da=null,dd=sight*.7;if(V('wolfDeer'))for(const a of this.animals){const d=hyp(a.x-p.x,a.y-p.y);if(d<dd){dd=d;da=a}}
    if(da&&p.st>20){const dx=da.x-p.x,dy=da.y-p.y,d=hyp(dx,dy)||1;if(d<11){const ix=this.animals.indexOf(da);if(ix>=0)this.animals.splice(ix,1);if(this.rnd()<.35)this.meat.push({t:'m',x:da.x,y:da.y,n:4,age:0});p.rest=t+DAY*6;p.tgt=null;p.chase=false;this.wolfKills=(this.wolfKills||0)+1;this.first('wolfdeer','A wolf brought down a deer.');continue}sx=dx/d;sy=dy/d;sp=2.1;p.st-=.6;p.chase=true}
    else{p.chase=false;if(t%50===0||p.dir==null)p.dir+=this.gauss()*.8;sx=Math.cos(p.dir);sy=Math.sin(p.dir);sp=.7;if(p.st<120)p.st+=.5}}}
   p.vx+=(sx*sp-p.vx)*.25;p.vy+=(sy*sp-p.vy)*.25;p.x=clamp(p.x+p.vx,30,W-30);p.y=clamp(p.y+p.vy,30,H-30);if(p.x<=30||p.x>=W-30||p.y<=30||p.y>=H-30)p.dir+=3.1;
   for(const w of this.water){const ex=p.x-w.x,ey=p.y-w.y,e=hyp(ex,ey);if(e<w.r*1.1){p.x=w.x+ex/(e||1)*w.r*1.1;p.y=w.y+ey/(e||1)*w.r*1.1;p.dir+=2}}}}
 buildAmoebas(n){this._off=this.rnd()*12|0;this._used=new Set();const hx=this.hearth.x,hy=this.hearth.y,sx=this.sexes(n);for(let i=0;i<n;i++){const a=this.range(18,34),ang=this.rnd()*6.283,d=this.range(20,90);const c=this.person(sx[i],a,hx+Math.cos(ang)*d,hy+Math.sin(ang)*d,this.net(),null,null,1);c.kind=sx[i];this.assignCountry(c,(i+this._off)%12,this._used);this.cr.push(c)}}
 buildFamilies(){this._off=this.rnd()*12|0;this._used=new Set();let ci=0;const hx=this.hearth.x,hy=this.hearth.y,ages=[[1.0,1.6],[3.6,5],[6.5,8]];
  for(let m=0;m<this.mothers;m++){const ang=m*(6.2832/this.mothers)+this.range(-.2,.2),cx=hx+Math.cos(ang)*60,cy=hy+Math.sin(ang)*60;const mo=this.person('f',this.range(23,31),cx,cy,this.net(),null,null,1);mo.kind='f';this.assignCountry(mo,this._off+(ci++),this._used);this.cr.push(mo);
   for(const ar of ages){const sx=this.rnd()<.5?'f':'m',c=this.person(sx,this.range(ar[0],ar[1]),cx+this.range(-14,14),cy+this.range(-14,14),this.net(),null,null,1);c.mom=mo.id;mo.kids.push(c.id);c.af[mo.id]=.8;mo.af[c.id]=.8;c.kind=sx;this.assignCountry(c,this._off+(ci++),this._used);if(c.age<LACT)mo.lastBirth=this.tick-c.age;this.cr.push(c)}}}
 spawnAnimal(init){const hx=this.hearth.x,hy=this.hearth.y;for(let g=0;g<40;g++){const a=this.rnd()*6.283,d=init?this.range(260,1600):this.range(900,1700),x=hx+Math.cos(a)*d,y=hy+Math.sin(a)*d;if(x<50||x>W-50||y<50||y>H-50)continue;if(this.water.some(w=>hyp(w.x-x,w.y-y)<w.r*1.3))continue;this.animals.push({x,y,vx:0,vy:0,st:150,dir:this.rnd()*6.283,id:this.nid++});return}}
 askCouncil(){const MQ=World.COUNCILQ,t=this.tick;for(const c of this.cr){if(c.age<14*YEAR)continue;c.cq=c.cq||[];if(c.cq.length>=3)continue;let k=null;if(c.wm<.22)k='cold';else if(c.h>.88)k='hungry';else if(c.th>.88)k='thirsty';else if(c.sl>.92)k='tired';else if(c.so>.92)k='lonely';else if(c.hp<.35)k='hurt';if(!k)continue;if(c.cq.some(x=>x.k===k))continue;const h=(Math.imul((c.id*2654435761)^(t*40503),2246822519)>>>0)%100;if(h>=12)continue;const q=MQ[k];c.cq.push({k,t});this.cq.push({t,id:c.id,name:c.name,tribe:c.tribe||0,age:+(c.age/YEAR).toFixed(1),k,q});if(this.cq.length>200)this.cq.shift();this.say(c.name+' asks the council: "'+q+'"')}}
 say(m){this.log.push({t:this.tick,m});if(this.log.length>400)this.log.shift()}
 first(key,msg){if(this.firsts[key]==null){this.firsts[key]=this.tick;this.say(msg)}}
 byId(id){for(const c of this.cr)if(c.id===id)return c;return null}
 near(c,pred,r){let b=null,bd=r*r;for(const o of this.cr){if(o===c||!pred(o))continue;const d=(o.x-c.x)**2+(o.y-c.y)**2;if(d<bd){bd=d;b=o}}return b}
 isKin(a,b){return a.id===b.mom||a.id===b.dad||b.id===a.mom||b.id===a.dad||(a.mom&&a.mom===b.mom)||(a.dad&&a.dad===b.dad)}
 // ---- perception and decision (every 4 ticks). No goal is chosen here: the net alone turns what the being senses into movement.
 decide(c){const t=this.tick,night=this.isNight(),T=this.temp(),hx=this.hearth.x,hy=this.hearth.y;
  let fb=null,fd=1e9;if(c.fc&&c.fc.n>=1&&(t+c.id)%4!==0){fb=c.fc;fd=hyp(fb.x-c.x,fb.y-c.y)}else{for(const f of this.food){if(f.n<1)continue;const d=hyp(f.x-c.x,f.y-c.y);if(d<fd){fd=d;fb=f}}
  for(const f of this.meat){if(f.n<1)continue;const d=hyp(f.x-c.x,f.y-c.y)/1.6;if(d<fd){fd=d;fb=f}}c.fc=fb}
  c.tf=fb;let wb=null,wd=1e9;for(const w of this.water){const d=hyp(w.x-c.x,w.y-c.y)-w.r;if(d<wd){wd=d;wb=w}}
  c.wd=wd;c.nearWater=wd<18;c.dd=[fd,Math.max(0,wd),hyp(hx-c.x,hy-c.y)];
  let ab=null,ad=1e9;for(const a of this.animals){const d=hyp(a.x-c.x,a.y-c.y);if(d<ad){ad=d;ab=a}}
  let nb=null,nd=1e9,n40=0,nA=0;for(const o of this.cr){if(o===c)continue;const d=hyp(o.x-c.x,o.y-c.y);if(d<40)n40++;if(d<70){nA=Math.max(nA,.4+.6*(c.af[o.id]||0));c.af[o.id]=Math.min(1,(c.af[o.id]||0)+.0016)}const sc=d*(1.4-.6*(c.af[o.id]||0));if(sc<nd){nd=sc;nb=o}}
  c.nbN=n40;c.nbA=nA;{const p=c.p,dh=hyp(c.x-hx,c.y-hy);if(c.age>=ADULT){if(n40>=2)p.social=Math.min(.95,p.social+.00004);else if(n40===0)p.social=Math.max(.05,p.social-.00003);if(dh>350)p.curious=Math.min(.95,p.curious+.00005);else p.curious=Math.max(.05,p.curious-.00001)}}
  const dirTo=(x,y)=>{const dx=x-c.x,dy=y-c.y,d=hyp(dx,dy)||1;return[dx/d,dy/d,Math.min(1,d/600)]};
  const fdv=fb?dirTo(fb.x,fb.y):[0,0,1],wdv=wb?dirTo(wb.x,wb.y):[0,0,1],hdv=dirTo(hx,hy),ndv=nb?dirTo(nb.x,nb.y):[0,0,1],adv=ab&&ad<500?dirTo(ab.x,ab.y):[0,0,1];
  let pr=null,pd=1e9;for(const p of this.preds){const d=hyp(p.x-c.x,p.y-c.y);if(d<pd){pd=d;pr=p}}
  const prox=pr&&pd<320?1-pd/320:0,pv=pr&&prox>0?dirTo(pr.x,pr.y):[0,0,1];c.fear=prox;
  const mo=c.age<8*YEAR?this.byId(c.mom):null,mdv=mo?dirTo(mo.x,mo.y):[0,0,1];
  const sa=Math.sin(6.2831853*this.dayPhase()),ca=Math.cos(6.2831853*this.dayPhase()),sp=Math.sin(6.2831853*this.phase()),cp=Math.cos(6.2831853*this.phase());
  const I=c.in||(c.in=new Float32Array(NIN));
  I[0]=fdv[0];I[1]=fdv[1];I[2]=fdv[2];I[3]=wdv[0];I[4]=wdv[1];I[5]=wdv[2];I[6]=hdv[0];I[7]=hdv[1];I[8]=hdv[2];I[9]=ndv[0];I[10]=ndv[1];I[11]=ndv[2];I[12]=adv[0];I[13]=adv[1];I[14]=adv[2];
  I[15]=c.h;I[16]=c.th;I[17]=1-c.wm;I[18]=c.sl;I[19]=c.so;I[20]=night?1:0;I[21]=sa;I[22]=ca;I[23]=sp;I[24]=cp;I[25]=Math.min(1,c.age/(70*YEAR));I[26]=mdv[0];I[27]=mdv[1];I[28]=mdv[2];I[29]=pv[0];I[30]=pv[1];I[31]=c.fear;I[32]=(c.p.bold-.5)*2;I[33]=(c.p.social-.5)*2;I[34]=(c.p.curious-.5)*2;I[35]=(c.p.generous-.5)*2;I[36]=(c.p.dom-.5)*2;{const T=this.tick;I[37]=Math.max(0,1-(T-(c.pT==null?-1e9:c.pT))/90);I[38]=c.nau||0;I[39]=c.fat||0;if(c.mw){const q=dirTo(c.mw.x,c.mw.y);I[40]=q[0];I[41]=q[1]}else{I[40]=0;I[41]=0}I[42]=nb&&nb.pT!=null&&nd<130&&T-nb.pT<90?1:0}
  if(!c.nn0)c.nn0=Float32Array.from(c.nn);const w=c.nn,hid=c.hid||(c.hid=new Float32Array(NHID)),mu=c.mu||(c.mu=new Float32Array(NOUT));
  forward(w,I,hid,mu);
  // optional inborn pull (Advanced slider 'Instinct'; 0 = none): a weak push toward whatever would relieve the strongest need. The net learns on top of it.
  let dx=0,dy=0;if(this.instinct>0&&!c.asleep){const need=[[c.h,fdv],[c.th,wdv],[1-c.wm,hdv],[c.so*.7,ndv],[c.fear*1.4,[-pv[0],-pv[1],0]]];let bn=need[0];for(const n of need)if(n[0]>bn[0])bn=n;const u=Math.max(0,bn[0]-.15);dx=bn[1][0]*u*this.instinct*4;dy=bn[1][1]*u*this.instinct*4;if(c.sl>.8&&!c.asleep)c.a[2]=0}
  // exploration noise shrinks as the being collects rewards
  c.sig=SIG1+(SIG0-SIG1)*Math.exp(-c.nr/SIGN);const a=c.a,an=c.an||(c.an=new Float32Array(NOUT)),nz=c.nz||(c.nz=new Float32Array(NOUT)),PERS=V('noisePersistence'),NS=Math.sqrt(1-PERS*PERS);for(let q=0;q<NOUT;q++){nz[q]=PERS*nz[q]+NS*this.gauss();an[q]=clamp(mu[q]+c.sig*nz[q],-1.3,1.3);a[q]=clamp(an[q]+(q===0?dx:q===1?dy:0),-1.3,1.3)}
  {const mb=hyp(mu[0],mu[1]),nb2=c.sig*hyp(nz[0],nz[1]),ib=hyp(dx,dy),au=c.au||(c.au=[0,0,0]);au[0]+=(mb-au[0])*.02;au[1]+=(nb2-au[1])*.02;au[2]+=(ib-au[2])*.02;this.sh.b+=mb;this.sh.n+=nb2;this.sh.i+=ib}
  if(this.learn){const e=c.el||(c.el=new Float32Array(NW)),g=this._g;gradLogP(w,I,hid,mu,an,c.sig,g);for(let k=0;k<NW;k++)e[k]=LAMBDA*e[k]+g[k];
   // imitation: copy the movement of someone nearby who was just rewarded (strongest for children and their mother)
   if(this.imit>0){for(const o of this.cr){if(o===c||t-o.rT>40||!o.a)continue;const d=hyp(o.x-c.x,o.y-c.y);if(d>90)continue;
     const k=V('imitationRate')*this.imit*(c.age<8*YEAR?2:1)*((c.mom===o.id||c.dad===o.id)?1.6:1)*(.4+.6*Math.max(0,c.af[o.id]||0));gradLogP(w,I,hid,mu,o.an||o.a,.3,g);for(let q=0;q<NW;q++)w[q]=clamp(w[q]+k*g[q],-3,3)}}}
  // what it feels (words only describe the state; they do not drive anything)
  const f=[['hungry',c.h],['thirsty',c.th],['cold',1-c.wm],['sleepy',c.sl],['lonely',c.so]];let m=f[0];for(const x of f)if(x[1]>m[1])m=x;
  c.thought=m[1]>.6?'Feels very '+m[0]+'.':m[1]>.35?'Feels '+m[0]+'.':'Feels fine.';
  if(c.preg&&m[1]<.5)c.thought+=' Expecting a child.';
  return}
 move(c){const a=c.a,o=this.cr;let ux=a[0],uy=a[1];const mag=hyp(ux,uy),age=c.age,sp=(age<LACT?0:age<ADULT?1.6:2.2)*(c.bd?c.bd.sp:1);
  let s=c.asleep?0:sp*Math.min(1,mag)*(c.busy>this.tick?.08:1)*(1-.35*Math.max(0,((c.fat||0)-.6)/.4))*(1-.3*(c.nau||0));if(mag>.05){ux/=mag;uy/=mag}else{ux=0;uy=0;s=0}
  if(c.rod&&c.rod.goal){const p=c.rod.goal,d=hyp(p.x-c.x,p.y-c.y)||1;ux=(p.x-c.x)/d;uy=(p.y-c.y)/d;s=sp*.88}else if(c.rod&&c.rod.casting){s=c.vx=c.vy=0}
  {const k=V('turnSmooth');c.vx+=(ux*s-c.vx)*k;c.vy+=(uy*s-c.vy)*k}c.x=clamp(c.x+c.vx,20,W-20);c.y=clamp(c.y+c.vy,20,H-20);
  for(const w of this.water){const ex=c.x-w.x,ey=c.y-w.y,e=hyp(ex,ey);if(e<w.r){c.x=w.x+ex/(e||1)*w.r;c.y=w.y+ey/(e||1)*w.r}}}
 die(c,cause){const i=this.cr.indexOf(c);if(i<0)return;c.dt=this.tick;this.cr.splice(i,1);this.deaths++;{const r=this.reg[c.id];if(r){r.x=this.tick;r.cause=cause;r.kids=c.kids.length;r.cn=c.cn;r.p=Object.assign({},c.p);r.age=+(c.age/YEAR).toFixed(1)}}this.fallen.push({nn:c.nn0||c.nn,p:c.p,bd:c.bd,fit:this.fit(c),n:c.name,cn:c.cn,kids:c.kids.length,yrs:+(c.age/YEAR).toFixed(1),tr:c.tribe||0,lk:this.reg[c.id]&&this.reg[c.id].lk});if(this.fallen.length>240){this.fallen.sort((a,b)=>b.fit-a.fit);this.fallen.length=120}this.causes[cause]=(this.causes[cause]||0)+1;const gs=this.gens[c.gen]||(this.gens[c.gen]={born:0,died:0,age:0,rew:0});gs.died++;gs.age+=c.age/YEAR;gs.rew+=c.nr;
  this.say(c.name+' ('+(c.age/YEAR).toFixed(1)+' y, '+(c.sex==='f'?'woman':'man')+') died: '+cause+'.');
  if(this.cr.length===0){this.extinct=true;this.say('The band has died out.')}
  for(const o of this.cr)if(o.age<LACT&&o.mom===c.id){o.orphan=true}}
 birth(m){const f=this.byId(m.preg.dad),sex=this.rnd()<.5?'f':'m',gen=m.gen+1,nn=this.net();{const A=m.nn0||m.nn,B=(f&&(f.nn0||f.nn))||A;for(let i=0;i<NW;i++)nn[i]=clamp(.5*A[i]+.5*B[i]+this.gauss()*.05,-3,3)}
  const c=this.person(sex,0,m.x+this.range(-8,8),m.y+this.range(-8,8),nn,m,f,gen);c.h=.3;this.assignCountry(c,m.cn||0,null);{const sr=(f&&f.sur)||m.sur;if(sr){c.sur=sr;c.name+=' '+sr;this.reg[c.id].n=c.name}c.tribe=m.tribe}c.bg=this.childBg(m,f);this.setBody(c);this.cr.push(c);m.kids.push(c.id);m.preg=null;c.p.resist=clamp((((m.p.resist==null?.3:m.p.resist)+(f&&f.p&&f.p.resist!=null?f.p.resist:(m.p.resist==null?.3:m.p.resist)))/2)+this.gauss()*.05,.02,.98);m.lastBirth=this.tick;m.af[c.id]=.8;c.af[m.id]=.8;this.births++;this.maxGen=Math.max(this.maxGen,gen);
  (this.gens[gen]||(this.gens[gen]={born:0,died:0,age:0,rew:0})).born++;
  this.say(m.name+' gave birth to '+c.name+(f?' (father '+f.name+')':'')+'.')}
 // animals: graze, flee from people, tire when chased. A tired animal can be caught.
 // living nature: deer age, calve in spring, starve in hard winters; berry bushes seed in autumn and sprout in spring
 nature(t){const s=this.season(),A=this.animals;
  if(t%90===0){for(const a of A){a.age=(a.age==null?this.range(1,6)*YEAR:a.age)+90}
   if(s==='Spring'){const ad=A.filter(a=>a.age>1.5*YEAR);if(ad.length>=2&&A.length<66&&this.rnd()<.3){const m=ad[this.rnd()*ad.length|0];this.animals.push({x:m.x+3,y:m.y+3,vx:0,vy:0,st:150,dir:this.rnd()*6.283,id:this.nid++,age:0});this.say('A fawn was born in the herd.')}}
   if(s==='Winter'&&this.rnd()<.05&&A.length>18){const i=this.rnd()*A.length|0;A.splice(i,1)}
   for(let i=A.length-1;i>=0;i--)if(A[i].age>12*YEAR)A.splice(i,1)
   if(A.length<15&&this.rnd()<.02)this.spawnAnimal(false)}
  if(t%300===0){const b=this.food.filter(f=>f.t==='b');if(s==='Autumn'&&b.length<400){const p=b[this.rnd()*b.length|0];if(p&&p.n>p.cap*.4){const a=this.rnd()*6.283,d=this.range(20,70),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(x>40&&x<W-40&&y>40&&y<H-40&&!this.water.some(w=>hyp(w.x-x,w.y-y)<w.r*1.3))this.food.push({t:'b',x,y,n:0,cap:p.cap,rate:p.rate,age:0,seed:1})}}
   if(s==='Winter'&&b.length>150&&this.rnd()<.1){const i=this.food.findIndex(f=>f.t==='b'&&f.n<=0);if(i>=0)this.food.splice(i,1)}}}
 stepAnimals(){const t=this.tick;for(const an of this.animals){let near=null,nd=1e9;for(const c of this.cr){if(c.age<LACT)continue;const d=hyp(c.x-an.x,c.y-an.y);if(d<nd){nd=d;near=c}}
   let pw=null,pwd=90;for(const q of this.preds){const d=hyp(q.x-an.x,q.y-an.y);if(d<pwd){pwd=d;pw=q}}
   let sx=0,sy=0,sp;if(pw&&an.st>0){const dx=an.x-pw.x,dy=an.y-pw.y,d=hyp(dx,dy)||1;sx=dx/d;sy=dy/d;sp=1.9;an.st-=.8;an.run=true}else if(near&&nd<65&&an.st>0){const dx=an.x-near.x,dy=an.y-near.y,d=hyp(dx,dy)||1;sx=dx/d;sy=dy/d;sp=1.8;an.st--;an.run=true}
   else{an.run=false;if(t%40===0||an.dir==null)an.dir+=this.gauss()*.9;sx=Math.cos(an.dir);sy=Math.sin(an.dir);sp=near&&nd<65?.7:.35;if(an.st<150)an.st+=.35}
   an.vx+=(sx*sp-an.vx)*.2;an.vy+=(sy*sp-an.vy)*.2;an.x=clamp(an.x+an.vx,30,W-30);an.y=clamp(an.y+an.vy,30,H-30);if(an.x<=30||an.x>=W-30||an.y<=30||an.y>=H-30)an.dir+=3.1;
   for(const w of this.water){const ex=an.x-w.x,ey=an.y-w.y,e=hyp(ex,ey);if(e<w.r*1.1){an.x=w.x+ex/(e||1)*w.r*1.1;an.y=w.y+ey/(e||1)*w.r*1.1;an.dir+=2}}}
  // a kill: someone touches a tired animal, or two people surround it
  for(let i=this.animals.length-1;i>=0;i--){const an=this.animals[i];let k=0,first=null;for(const c of this.cr){if(c.age<ADULT)continue;const d=hyp(c.x-an.x,c.y-an.y);if(d<13){k++;if(!first)first=c}}
   if(first&&((an.st<=0&&k>=1)||k>=2)){this.animals.splice(i,1);this.meat.push({t:'m',x:an.x,y:an.y,n:10,age:0});first.p.dom=Math.min(.95,first.p.dom+.03);first.p.bold=Math.min(.95,first.p.bold+.01);this.kills++;this.say(first.name+(k>1?' and others':'')+' brought down a deer.');this.first('kill',first.name+' killed an animal for the first time. The band had no knowledge of hunting.')}}}
 step(){if(this.extinct||this.done)return;const t=++this.tick;if(this.council&&t%90===0)this.askCouncil();if(t>=V('capYears')*YEAR){this.done=true;this.say('The tribe survived '+V('capYears')+' years.')}const hd=this.hardness(),T=this.temp(),night=this.isNight(),winter=this.season()==='Winter',hx=this.hearth.x,hy=this.hearth.y;
  if(t%10===0){const mb=this.mult('b'),mr=this.mult('r');for(const f of this.food){if(f.t==='b'){if(mb>0)f.n=Math.min(f.cap,f.n+f.rate*10*mb);else f.n=Math.max(0,f.n-.4)}else f.n=Math.min(f.cap,f.n+f.rate*10*mr)}
   this.nature(t);
   for(const m of this.meat){m.age+=10;if(m.t==='fish'&&m.age>=800)m.n=0}this.meat=this.meat.filter(m=>m.n>=1&&m.age<800)}
  this.stepAnimals();this.stepPreds();if(!this._fz){this._fz=1;if(!this.fauna.length&&this.mode==='wild')this.spawnFauna()}this.stepFauna();this.stepBears();
  if(t%90===0){let fs=0;for(const f of this.food)fs+=f.n;for(const f of this.meat)fs+=f.n;this.hist.push({n:this.cr.length,f:fs,t});if(this.hist.length>400)this.hist.shift()}
  if(this.book&&t%DAY===0)for(const l of this.book.lakes)l.stock=Math.min(8,l.stock+1);if(this.book&&!this.book.reader&&t>=60)pickReader(this);const list=this.cr.slice();
  for(const c of list){c.age++;const nw=c.nn;
   if(!c.in||(t+c.id)%4===0)this.decide(c);
   const inf=c.age<LACT;
   const pv=c.prev||(c.prev={h:c.h,th:c.th,wm:c.wm,sl:c.sl,so:c.so,hp:c.hp});
   c.h=Math.min(1,c.h+c.met/(V('hungerFullDays')*DAY)*(inf?.7:1)*hd);c.th=Math.min(1,c.th+hd/(V('thirstFullDays')*DAY));
   const dh=hyp(hx-c.x,hy-c.y);if(c.hard==null)c.hard=this.hard0;const hdn=c.hard;const loss=Math.max(0,(15-T)/23)/420*hd/hdn,huddle=Math.min(.6,c.nbN*.15);let wmd=-loss*(1-huddle);if(dh<110)wmd+=1/60;else if(T>=15)wmd+=1/300;c.wm=clamp(c.wm+wmd,0,1);
   // sleep is the being's own choice (third output); it is forced awake when very hungry/thirsty or fully rested
   const sh=V('sleepHours')+(winter?V('sleepWinterExtra'):0);
   if(c.asleep){c.sl=Math.max(0,c.sl-1/(sh/24*DAY));if(c.sl<.03||c.a[2]<-.3||c.h>.85||c.th>.85)c.asleep=false}else{c.sl=Math.min(1,c.sl+1/((24-sh)/24*DAY));if(c.a[2]>.35&&c.sl>.15&&!inf)c.asleep=true}
   if(c.nbN>0)c.so=Math.max(0,c.so-.004*(.4+.6*c.nbA));else c.so=Math.min(1,c.so+(.5+c.p.social)/(1.8*DAY));
   c.act=c.asleep?'sleeping':hyp(c.vx,c.vy)<.3?'standing':'moving';
   if(c.nearWater&&c.th>.04){c.th=Math.max(0,c.th-.02);c.act='drinking';c.mw={x:c.x,y:c.y};c.busy=this.tick+6;this.first('drink',c.name+' drank from the water for the first time.');if(c.h>.3&&c.age>=ADULT&&this.rnd()<V('fishChance')){c.h=Math.max(0,c.h-V('fishVal'));this.fish=(this.fish||0)+1;if(this.rnd()<V('infectChance')*3*(1-(c.p.resist==null?.3:c.p.resist)))this.infect(c);this.first('fish',c.name+' caught a fish with bare hands for the first time.')}}
   if(inf){const m=this.byId(c.mom);if(m){c.x=m.x+5;c.y=m.y+5;c.vx=0;c.vy=0;c.tx=c.x;c.ty=c.y;c.nearWater=false;c.tf=null;c.th=Math.max(0,c.th-.004);if(c.h>.1){c.h=Math.max(.05,c.h-.003);m.h=Math.min(1,m.h+.00045)}c.act='nursing';c.thought='Carried and nursed by '+m.name+'.'}}
   if(c.age>=LACT&&c.age<8*YEAR){const mo=this.byId(c.mom);if(mo&&hyp(mo.x-c.x,mo.y-c.y)<40){c.th=Math.max(0,c.th-.003);c.h=Math.max(0,c.h-.0012);mo.h=Math.min(1,mo.h+.0003)}}
   if(!inf&&c.tf&&c.h>.12&&t>=c.eatAt&&hyp(c.tf.x-c.x,c.tf.y-c.y)<16&&c.tf.n>=1){const f=c.tf,val=(f.t==='b'?.2:f.t==='r'?.22:.4)*(c.age<ADULT?.6:1);if(f.t==='fish'&&this.book){this.book.eaten++;this.book.lastMeal=c.name}f.n-=1;c.eatAt=t+8;c.act='eating';c.busy=t+10;if(f.t==='m'&&this.rnd()<V('infectChance')*(1-(c.p.resist==null?.3:c.p.resist)))this.infect(c);this.first('eat'+f.t,f.t==='fish'?c.name+' ate fresh fish.':f.t==='m'?c.name+' ate meat for the first time.':f.t==='b'?c.name+' found a berry bush and ate fruit for the first time.':f.t==='r'?c.name+' dug up roots and ate them for the first time.':c.name+' ate wild plants for the first time.');
    let give=0;if(c.age>=ADULT){const rc=this.near(c,o=>o.h>.5&&(o.age<ADULT||this.isKin(c,o)||(c.af[o.id]||0)>.4||(c.sex==='m'&&o.sex==='f'&&o.age>=FFROM&&!this.isKin(c,o))),45);if(rc&&this.rnd()<c.p.generous){give=val*.5;rc.h=Math.max(0,rc.h-give);c.af[rc.id]=Math.min(1,(c.af[rc.id]||0)+.05);rc.af[c.id]=Math.min(1,(rc.af[c.id]||0)+.05);c.rep=Math.min(1,c.rep+.02);c.p.generous=Math.min(.95,c.p.generous+.004);rc.p.generous=Math.min(.95,rc.p.generous+.02);this.shared++;c.act='sharing'}
     else if(c.p.dom>.6){const hv=this.near(c,o=>o.h>.7&&o.age>=ADULT,30);if(hv){hv.af[c.id]=Math.max(-1,(hv.af[c.id]||0)-.01);c.rep=Math.max(-1,c.rep-.01)}}}
    c.h=Math.max(0,c.h-(val-give))}
   if(c.sick&&t<c.sick)c.hp-=V('infectLoss')*(1-.8*(c.p.resist==null?.3:c.p.resist))/(3*DAY);if(c.h>=1)c.hp-=1/(V('hungerDeathDays')*DAY)/Math.sqrt(c.hard||1);if(c.th>=1)c.hp-=1/(V('thirstDeathDays')*DAY);if(c.wm<=0)c.hp-=1/(V('coldDeathDays')*DAY)/(c.hard||1);
   {const hh=c.hard||1;if(c.wm<.6||c.h>.7){c.hard=Math.min(this.hard0+1.5,hh+.00006)}else if(c.wm>.9&&c.h<.4&&hh>1){c.hard=Math.max(1,hh-.00002)}}
   if(c.h<.7&&c.th<.7&&c.wm>.3&&c.hp<1)c.hp=Math.min(1,c.hp+1/(3*DAY));
   {const D=this.doc[c.tribe?1:0];if(D){let k;
     if((k=D.food)&&c.h>pv.h)c.h=Math.min(1,pv.h+(c.h-pv.h)*(1-k));
     if((k=D.water)&&c.th>pv.th)c.th=Math.min(1,pv.th+(c.th-pv.th)*(1-k));
     if((k=D.rest)&&c.sl>pv.sl)c.sl=Math.min(1,pv.sl+(c.sl-pv.sl)*(1-k));
     if((k=D.fire)&&c.wm>pv.wm)c.wm=Math.min(1,pv.wm+(c.wm-pv.wm)*(1+k));
     if((k=D.huddle)&&c.wm<pv.wm)c.wm=Math.max(0,pv.wm-(pv.wm-c.wm)*(1-k));
     if((k=D.together)&&c.so<pv.so)c.so=Math.max(0,pv.so-(pv.so-c.so)*(1+k));
     if((k=D.heal)&&c.hp>pv.hp)c.hp=Math.min(1,pv.hp+(c.hp-pv.hp)*(1+k))}}
   // feelings: pleasure = a need just got better, pain = health just got worse. This is the ONLY teaching signal.
   {const dh1=pv.h-c.h,dth=pv.th-c.th,dwm=c.wm-pv.wm,dsl=pv.sl-c.sl,dso=pv.so-c.so;
    let r=GAIN*(.3*dh1+.3*dth+.2*dwm+.05*dsl+.15*dso)-GAIN*2*Math.max(0,pv.hp-c.hp);
    if(SCENT>0&&c.dd){const q=c.pdd;if(q){const sf=Math.min(60,q[0]-c.dd[0]),sw=Math.min(60,q[1]-c.dd[1]),sh=Math.min(60,q[2]-c.dd[2]);r+=SCENT*GAIN*(c.h*sf+c.th*sw+(1-c.wm)*sh)/60}c.pdd=c.dd.slice()}if(pv.hp-c.hp>.004)c.pT=t;
    if(r>.003&&c.act!=='nursing'){c.rT=t;c.nr++}
    c.rb=(c.rb||0)*.998+r*.002;if(this.learn&&c.el&&!inf){const ad=r-c.rb;if(ad!==0){const e=c.el;for(let k=0;k<NW;k++)nw[k]=clamp(nw[k]+LR*ad*e[k],-3,3)}}
    pv.h=c.h;pv.th=c.th;pv.wm=c.wm;pv.sl=c.sl;pv.so=c.so;pv.hp=c.hp}
   if(c.hp<=0){this.die(c,c.lastBear&&t-c.lastBear<2*DAY?'bear attack':c.lastWolf&&t-c.lastWolf<2*DAY?'wolf attack':c.lastSick&&t-c.lastSick<4*DAY?'infection':c.lastFight&&t-c.lastFight<2*DAY?'fight over food':c.th>=1?'thirst':c.wm<=0?'cold':'starvation');continue}
   if(c.orphan&&c.age<LACT&&this.rnd()<.002){this.die(c,'orphaned infant');continue}
   if(t%10===0){let nb=0,hungryNear=null;for(const o of this.cr){if(o===c)continue;const dd=hyp(o.x-c.x,o.y-c.y);if(dd<90)nb++;if(dd<14&&o.age>=ADULT&&!hungryNear)hungryNear=o}
    const crowd=Math.max(0,nb-6)/10;c.nau=crowd>.2?Math.min(1,(c.nau||0)+.06):Math.max(0,(c.nau||0)-.01);c.fat=c.asleep?Math.max(0,(c.fat||0)-.04):Math.min(1,Math.max(0,(c.fat||0)+hyp(c.vx,c.vy)*.0045-.003));
    if(c.h>.8&&c.age>=ADULT&&hungryNear&&this.rnd()<.012*(.3+c.p.dom+(1-c.p.generous)+crowd)){hungryNear.hp-=.12;hungryNear.lastFight=t;c.p.dom=Math.min(1,c.p.dom+.01);hungryNear.p.bold=Math.max(0,hungryNear.p.bold-.01);this.fights=(this.fights||0)+1}
    const a=c.age/YEAR,hz=hazard(a)*10/YEAR*(1+crowd*2.5);if(this.rnd()<hz){this.die(c,crowd>.3?'epidemic in a crowded camp':a<1?'infant illness':a<15?'childhood illness or accident':a<55?'illness or accident':'old age');continue}
    if(c.sex==='f'&&!c.preg&&c.age>=FFROM&&c.age<=FTO&&(c.lastBirth==null||t-c.lastBirth>=POST)&&c.h<.75&&this.cr.length<V('maxPop')){const mt=this.near(c,o=>o.sex==='m'&&o.age>=FFROM&&!this.isKin(c,o),420);if(mt&&this.rnd()<CONC/YEAR*10*(0.6+1.2*Math.max(0,c.af[mt.id]||0))*(0.75+0.5*((mt.bd&&mt.bd.look)||.5))){c.preg={dad:mt.id,at:t}}}
    if(c.preg&&t-c.preg.at>=GEST)this.birth(c)}
   // life quality (for the chart only; it does not teach anything)
   if(t%10===0){c.rw+=1-(.3*c.h+.2*c.th+.2*(1-c.wm)+.1*c.sl+.2*c.so)-(1-c.hp)*.5;c.ct++}
   if(!inf&&(t+c.id*7)%LEARN===0&&c.ct>5){const mean=c.rw/c.ct;c.rw=0;c.ct=0;c.tr.push(+mean.toFixed(3));if(c.tr.length>12)c.tr.shift()}
   if(this.book)waterWork(this,c);this.move(c)}
  // people do not walk through each other
  const L=this.cr;for(let i=0;i<L.length;i++){const p=L[i];if(p.age<LACT)continue;for(let j=i+1;j<L.length;j++){const q=L[j];if(q.age<LACT)continue;const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d<10){const push=(10-d)/2,ux=d>.01?dx/d:1,uy=d>.01?dy/d:0;p.x-=ux*push;p.y-=uy*push;q.x+=ux*push;q.y+=uy*push}}}
 }
 pack(){const cr=this.cr.map(c=>{const o={rod:c.rod};for(const k of KEYS)o[k]=c[k];o.nn=Array.from(c.nn);o.a=Array.from(c.a);o.nz=c.nz?Array.from(c.nz):null;o.orphan=!!c.orphan;return o});
  return{book:this.book,reg:this.reg,esc:this.esc,stand:this.stand,sh:this.sh,v:5,seed:this.seed,rs:this.rs,learn:this.learn,mode:this.mode,inherit:this.inherit,imit:this.imit,instinct:this.instinct,tick:this.tick,nid:this.nid,births:this.births,deaths:this.deaths,shared:this.shared,kills:this.kills,causes:this.causes,maxGen:this.maxGen,extinct:this.extinct,hearth:this.hearth,preds:this.preds,water:this.water,food:this.food,meat:this.meat,animals:this.animals,trees:this.trees,gens:this.gens,firsts:this.firsts,cr,log:this.log.slice(-120),hist:this.hist}}
 static unpack(d){const w=new World({seed:d.seed,empty:true,mode:d.mode,inherit:d.inherit,imitation:d.imit,instinct:d.instinct});for(const k of['rs','learn','tick','nid','births','deaths','shared','kills','causes','maxGen','extinct','hearth','preds','water','food','meat','animals','trees','gens','firsts','hist','reg','esc','stand','sh'])if(d[k]!==undefined)w[k]=d[k];w.book=d.book;w.log=d.log||[];
  w.cr=d.cr.map(o=>{const c=Object.assign({},o);c.nn=Float32Array.from(o.nn);c.a=Float32Array.from(o.a||[0,0,0]);c.nz=o.nz?Float32Array.from(o.nz):null;if(c.rod)c.rod.target=null;c.tf=null;c.nbN=0;c.nbA=0;c.tx=c.x;c.ty=c.y;c.wd=999;c.nearWater=false;c.prev=null;return c});return w}
}
World.hazard=hazard;
// next founders from the best genomes of earlier simulations: tournament selection, mutation, and 20% fresh random minds to keep variety
World.DOC={fire:{m:.08,n:'Keep the fire',d:'Warmth comes back 8% faster near the fire'},huddle:{m:.07,n:'Huddle together',d:'Cold bites 7% slower'},food:{m:.06,n:'Share the food',d:'Hunger grows 6% slower'},water:{m:.06,n:'Know the water',d:'Thirst grows 6% slower'},rest:{m:.06,n:'Rest in turns',d:'Tiredness grows 6% slower'},together:{m:.10,n:'Never walk alone',d:'Loneliness fades 10% faster'},heal:{m:.08,n:'Tend the hurt',d:'Wounds heal 8% faster'}};
World.COUNCILQ={cold:'How do we keep warm through the winter?',hungry:'Where can we find food when the land is empty?',thirsty:'How do we find safe water?',tired:'How can we rest without being hunted?',lonely:'How do we keep the group together?',hurt:'How do we heal and avoid being hurt again?'};
World.nextFounders=function(pool,seed,n){n=n||12;let a=(seed>>>0)||1;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},gs=()=>{let u=0;while(u<1e-9)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2831853*r())};
 const out=[],E=World.EVO||1,RND=E>1?.08:.2,MR=E>1?+(World.MR||.1):.12,MS=E>1?+(World.MS||.1):.12;const sorted=pool&&pool.length?pool.slice().sort((x,y)=>y.fit-x.fit):[];const pick=()=>{const T=E>1?3:2;let b=sorted[r()*sorted.length|0];for(let k=1;k<T;k++){const c=sorted[r()*sorted.length|0];if(c.fit>b.fit)b=c}return b};
 for(let i=0;i<n;i++){if(!sorted.length||r()<RND){out.push(null);continue}let b=pick();const nn=Float32Array.from(b.nn);
  if(E>1&&i<2){out.push({nn:Array.from(nn),p:Object.assign({},b.p),bd:Object.assign({},b.bd||{w:1,hg:1,look:.5})});continue}
  if(E>1&&r()<.5){const o=pick();if(o.nn.length===nn.length)for(let k=0;k<nn.length;k++)if(r()<.5)nn[k]=o.nn[k]}
  for(let k=0;k<nn.length;k++)if(r()<MR)nn[k]=clamp(nn[k]+gs()*MS,-3,3);
  const p={};for(const k of Object.keys(b.p))p[k]=clamp(b.p[k]+gs()*.07,.02,.98);const bd=Object.assign({},b.bd||{w:1,hg:1,look:.5});bd.w=clamp(bd.w+gs()*.04,.8,1.25);bd.hg=clamp(bd.hg+gs()*.02,.9,1.1);bd.look=clamp(bd.look+gs()*.08,0,1);out.push({nn:Array.from(nn),p,bd})}
 return out};
const out={CAST,TRIBES,COUNTRIES,World,W,H,DAY,YEAR,NW,NIN,NHID,NOUT,hazard};
if(typeof module!=='undefined'&&module.exports)module.exports=out;else root.Microcosm=out;
})(typeof self!=='undefined'?self:this);
