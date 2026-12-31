/* Sand Labs shared soundtrack. One file, two engines, so Microcosm and Zoetica can play each other's music.
   SandMusic.micro: the 16 Microcosm tracks (step sequencer).  SandMusic.zoet: the 5 Zoetica tracks (pad + groove engine).
   Both are generated live with WebAudio: no audio files, nothing recorded, nothing downloaded.
   Add a new track here and it appears in both games. */
(function(root){'use strict';
const SandMusic={};
SandMusic.micro=(function(){let ac=null,bus=null,nz=null;
 const mf=n=>440*Math.pow(2,(n-69)/12),pick=a=>a[Math.random()*a.length|0];
 const TR=[{name:'Slow Tide',bpm:68,len:16*24},{name:'Soft Pulse',bpm:104,len:16*40},{name:'Glass Garden',bpm:92,len:16*32},{name:'Night Drive',bpm:112,len:16*40},{name:'Morning Mist',bpm:72,len:16*24},{name:'Deep Current',bpm:118,len:16*48},{name:'Aurora',bpm:84,len:16*32},{name:'Ice Pulse',bpm:100,len:16*40},{name:'Techno Drift',bpm:128,len:16*48},{name:'Electronica Loop',bpm:108,len:16*40},{name:'Tech House',bpm:124,len:16*48},{name:'Dub Ambient',bpm:78,len:16*32},{name:'Deep House Dawn',bpm:122,len:16*48},{name:'Ice Cave Pads',bpm:70,len:16*32},{name:'Electro Caravan',bpm:116,len:16*48},{name:'Minimal Forest',bpm:120,len:16*40},{name:'Neon Rain',bpm:96,len:16*40},{name:'Dawn Chorus',bpm:66,len:16*32},{name:'Acid Meadow',bpm:118,len:16*48},{name:'Cosmic Dust',bpm:60,len:16*32},{name:'Soft Machines',bpm:110,len:16*40}];
 function env(g,t,a,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
 function tone(f,t,a,d,v,type,lp){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;if(lp){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=lp;o.connect(b);b.connect(g)}else o.connect(g);env(g,t,a,d,v);g.connect(bus);o.start(t);o.stop(t+a+d+.1)}
 function hit(t,v,hp,d){const s=ac.createBufferSource();s.buffer=nz;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=ac.createGain();env(g,t,.002,d,v);s.connect(f);f.connect(g);g.connect(bus);s.start(t);s.stop(t+d+.05)}
 function kick(t,v){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);env(g,t,.003,.28,v);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.35)}
 const AM=[57,60,64,67],DM=[50,53,57,60],PENT=[69,72,74,76,79,81,84,86];
 function play(k,s,t){
  if(k===0){if(s%32===0){const ch=pick([[57,60,64],[53,57,60],[55,59,62],[52,55,59]]);ch.forEach(n=>tone(mf(n),t,3.5,6,.07,'sine',900));tone(mf(ch[0]-12),t,3,7,.06,'sine')}
   if(s%8===4&&Math.random()<.3)tone(mf(pick(PENT)),t,.02,2.2,.025,'triangle')}
  else if(k===1){if(s%4===0)kick(t,.3);if(s%4===2)hit(t,.035,7500,.05);if(s%8===4)hit(t,.05,1800,.12);
   if([0,6,10,14].includes(s%16))tone(mf(pick([33,33,36,40])),t,.01,.22,.14,'sawtooth',380);
   if(s%32===0){(Math.random()<.5?AM:[55,59,62,65]).forEach(n=>tone(mf(n),t,.6,3.2,.045,'triangle',1100))}
   if(s%16===12&&Math.random()<.5)tone(mf(pick(PENT)),t,.01,.5,.03,'sine')}
  else if(k===2){if(Math.random()<.34)tone(mf(pick(PENT)-(Math.random()<.2?12:0)),t,.01,pick([.4,.9,1.8]),.05,pick(['triangle','sine']));
   if(s%64===0)tone(mf(33),t,2,9,.06,'sine',200);if(Math.random()<.015)hit(t,.03,3000,.06)}
  else if(k===3){if(s%4===0)kick(t,.26);if(s%8===6)hit(t,.04,5000,.04);if(s%16===0)tone(mf(pick([26,29,33])),t,.05,1.6,.17,'sine');
   if(s%32===0)DM.forEach(n=>tone(mf(n),t,1.5,5,.045,'triangle',800));if(s%8===3&&Math.random()<.45)tone(mf(pick([62,65,69,72])),t,.01,.3,.04,'square',1400)}
  else if(k===4){if(s%32===0){const ch=pick([[60,64,67,71],[57,60,64,67],[62,65,69,72],[55,59,62,66]]);ch.forEach((n,i)=>tone(mf(n+(i===3?12:0)),t,4,7,.05,i%2?'triangle':'sine',1200));tone(mf(ch[0]-24),t,3,8,.07,'sine',180)}if(s%4===2&&Math.random()<.28)tone(mf(pick(PENT)),t,.02,2.6,.022,'sine');if(s%2===1&&Math.random()<.5)hit(t,.012,9000,.03)}
  else if(k===5){if(s%4===0)kick(t,.27);if(s%4===2)hit(t,.04,7000,.05);if(s%8===4)hit(t,.05,1500,.1);if(s%8===3||s%8===6)tone(mf(pick([31,31,34,36])),t,.01,.3,.15,'sawtooth',300);if(s%16===6||s%16===14)[57,60,64,67].forEach(n=>tone(mf(n),t,.01,.35,.035,'triangle',1500));if(s%64===0)[45,52,57,60].forEach(n=>tone(mf(n),t,2,7,.035,'sine',700))}
  else if(k===6){if(Math.random()<.55){const sq=[0,2,4,5,7,5,4,2];tone(mf(PENT[sq[s%8]]-(s%32<16?0:12)),t,.01,pick([.4,.7]),.04,'triangle',2200)}if(s%32===0)tone(mf(38),t,2.5,8,.08,'sine',220);if(s%16===0)hit(t,.014,6000,.25);if(s%32===16)[62,65,69].forEach(n=>tone(mf(n),t,1.5,5,.03,'sine',900))}
  else if(k===7){if(s%8===0||s%8===5)kick(t,.22);if(s%2===1)hit(t,.03,9000,.02);if([2,3,7,11,14].includes(s%16))tone(mf(pick([69,72,76,79])),t,.005,.2,.045,'square',1800);if(s%16===0)tone(mf(31),t,.05,2.4,.12,'sine',160);if(s%32===8)[57,64,67].forEach(n=>tone(mf(n),t,.8,3,.03,'triangle',1000))}
  else if(k===8){if(s%4===0)kick(t,.26);if(s%4===2)hit(t,.05,8000,.07);if(s%8===4)hit(t,.05,1800,.12);if(s%2===1)tone(mf(pick([29,29,29,32,34])),t,.005,.13,.11,'sawtooth',260);if([0,3,6,10,12].includes(s%16))tone(mf(pick([53,56,58,60,65])),t,.005,.14,.035,'sawtooth',900+Math.random()*900);if(s%128===0)[57,60,64].forEach(n=>tone(mf(n),t,4,10,.03,'sine',700))}
  else if(k===9){if([0,6,10].includes(s%16))kick(t,.2);if([4,12].includes(s%16))hit(t,.06,2500,.1);if(Math.random()<.6)hit(t,.02,9000,.03);if(Math.random()<.35)tone(mf(pick(PENT)),t,.005,.22,.035,'square',1600);if(s%16===0)tone(mf(pick([33,36,38])),t,.02,.9,.12,'sine',200);if(Math.random()<.05)hit(t,.05,4000,.05);if(s%64===0)[60,64,67,71].forEach(n=>tone(mf(n),t,2,6,.025,'triangle',900))}
  else if(k===10){if(s%4===0)kick(t,.26);if(s%8===4)hit(t,.05,1800,.12);hit(t,.015,9500,.025);if(s%4===2)hit(t,.04,7500,.08);if(s%8===3||s%8===6)tone(mf(pick([34,34,37,41])),t,.01,.2,.12,'sawtooth',400);if(s%16===2)[60,64,67,71].forEach(n=>tone(mf(n),t,.01,.22,.028,'square',1400));if(s%64===0)[53,57,60,64].forEach(n=>tone(mf(n),t,2.5,8,.03,'sine',800))}
  else if(k===12){if(s%4===0)kick(t,.25);if(s%8===4)hit(t,.04,2200,.1);if(s%4===2)hit(t,.03,9000,.04);if(s%16===0)tone(mf(pick([28,28,31])),t,.02,.9,.15,'sine');
   if(s%32===0)[[57,60,64,69],[55,59,62,67]][s%64?1:0].forEach(n=>tone(mf(n),t,.3,2.6,.04,'sawtooth',1200));if([3,7,10,14].includes(s%16)&&Math.random()<.6)tone(mf(pick(PENT)),t,.01,.25,.035,'triangle',2400)}
  else if(k===13){if(s%32===0){const ch=pick([[50,57,62,65],[48,55,60,64],[53,60,64,67]]);ch.forEach((n,i)=>tone(mf(n),t,5,8,.045,i%2?'sine':'triangle',700))}
   if(s%16===8&&Math.random()<.5)tone(mf(pick(PENT)+12),t,.02,3,.025,'sine');if(s%64===0)tone(mf(26),t,3,9,.06,'sine',160)}
  else if(k===14){if(s%8===0||s%8===5)kick(t,.23);if(s%4===2)hit(t,.04,8000,.05);if(s%8===4)hit(t,.05,1600,.1);
   if([0,3,6,10,12].includes(s%16))tone(mf(pick([33,33,36,38,40])),t,.005,.2,.12,'sawtooth',500);if(s%16===0)tone(mf(pick([69,72,76])),t,.01,.5,.04,'square',1500);if(s%32===16)tone(mf(pick(PENT)),t,.01,1.2,.03,'triangle')}
  else if(k===15){if(s%4===0)kick(t,.2);hit(t,.012,10000,.02);if(s%8===6)hit(t,.04,3000,.08);if(Math.random()<.4)tone(mf(pick(PENT)-12),t,.005,.12,.05,'sine',1800);
   if(s%64===0)tone(mf(31),t,1,5,.08,'sine',220)}
  else if(k===16){if(s%8===0)kick(t,.2);if(s%8===4)hit(t,.045,2200,.14);if(s%2===1)hit(t,.012,9500,.02);const arp=[69,72,76,79,76,72][s%6];if(s%2===0)tone(mf(arp+(s%48<24?0:-5)),t,.005,.32,.04,'sawtooth',1700);if(s%32===0)[57,60,64].concat(s%64?[65]:[67]).forEach(n=>tone(mf(n-12),t,1.5,4,.04,'triangle',700));if(s%16===0)tone(mf(33),t,.02,1.1,.12,'sine',180)}
  else if(k===17){if(s%32===0){const ch=pick([[62,66,69,73],[64,68,71,76],[59,62,66,71]]);ch.forEach((n,i)=>tone(mf(n),t,4.5,7,.04,i%2?'sine':'triangle',1300));tone(mf(ch[0]-24),t,3,8,.06,'sine',200)}if(s%4===2&&Math.random()<.22)tone(mf(pick([81,83,86,88,90])),t,.004,1.6,.03,'sine');if(Math.random()<.04)hit(t,.008,8000,.35)}
  else if(k===18){if(s%4===0)kick(t,.24);if(s%8===4)hit(t,.045,2000,.1);hit(t,.012,10000,.02);const nt=[33,33,45,33,36,33,48,31][s%8];if(s%16!==15){const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=mf(nt);f.type='lowpass';f.Q.value=9;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(1500+Math.random()*900,t+.07);f.frequency.exponentialRampToValueAtTime(260,t+.2);env(g,t,.004,.2,.07);o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+.3)}if(s%64===0)[57,60,64].forEach(n=>tone(mf(n),t,2.5,8,.025,'sine',900))}
  else if(k===19){if(s%64===0){tone(mf(31),t,6,12,.07,'sine',150);tone(mf(43),t,6,12,.04,'sine',300);tone(mf(50),t,7,11,.03,'triangle',500)}if(s%16===0&&Math.random()<.5)tone(mf(pick([74,77,81,86])),t,1.5,5,.022,'sine');if(Math.random()<.03)hit(t,.01,6000,.5)}
  else if(k===20){if([0,5,8,13].includes(s%16))kick(t,.22);if(s%8===4)hit(t,.05,2600,.09);if([2,6,9,14].includes(s%16))hit(t,.02,9000,.025);if([0,3,7,10,12].includes(s%16))tone(mf(pick([36,36,39,41,43])),t,.005,.18,.11,'square',420);if(s%16===8)tone(mf(pick([72,75,79,84])),t,.01,.5,.035,'triangle',2000);if(s%32===0)[60,63,67,70].forEach(n=>tone(mf(n),t,.5,2.6,.03,'sawtooth',1000))}
  else{if(s%64===0){const ch=pick([[57,64,67,71],[55,62,65,69]]);ch.forEach(n=>tone(mf(n),t,3,10,.045,'triangle',900))}if(s%16===6&&Math.random()<.5)tone(mf(pick([69,72,76])),t,.01,.7,.05,'sine',2400);if(s%16===0)kick(t,.16);if(s%8===4)hit(t,.012,8000,.15);if(s%32===0)tone(mf(33),t,1,4,.1,'sine',150)}}
 return{tracks:TR,step(ctx,b,noise,k,s,t){ac=ctx;bus=b;nz=noise;play(k,s,t)}}})();
SandMusic.zoet=(function(){
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const mtof=m=>440*Math.pow(2,(m-69)/12);
const KEYS=[50,53,48,55,52];
const PENTA=[0,3,5,7,10];
const TRACKS={
  tide:{name:'Tide Pool',bpm:94,key:0,prog:[[0,7,10,15],[-4,3,7,12],[-7,0,3,10],[-2,5,9,14]],pad:'sawtooth',bright:1,bells:0.045,arp:3,groove:'tech'},
  vent:{name:'Deep Vent',bpm:80,key:-3,prog:[[0,3,7,10],[-2,3,5,10],[-4,0,3,7],[-5,2,5,10]],pad:'triangle',bright:0.6,bells:0.02,arp:9,groove:'dub'},
  glass:{name:'Glass Garden',bpm:104,key:2,prog:[[0,4,7,11],[2,5,9,12],[-3,0,4,7],[-5,2,5,9]],pad:'triangle',bright:1.3,bells:0.08,arp:0,groove:'broken'},
  night:{name:'Night Current',bpm:122,key:0,prog:[[0,5,7,10],[0,3,7,10],[-2,5,7,9],[-4,3,7,10]],pad:'sawtooth',bright:0.85,bells:0.02,arp:9,groove:'night'},
  shore:{name:'First Shore',bpm:100,key:5,prog:[[0,4,7,14],[-3,0,4,9],[-7,0,4,7],[-5,2,7,11]],pad:'triangle',bright:1.15,bells:0.05,arp:2,groove:'perc'},
};
const AU={ctx:null,mIn:null,noise:null,dlySend:null,track:'tide',danger:0,techno:true,filmMode:false,chord:[0,7,10,15]};
let PROG=TRACKS.tide.prog,STEP=60/94/4,chordI=0,acidPat=[];const running=true;
const curSize=()=>3,keyRoot=()=>KEYS[curSize()-1]+TRACKS[AU.track].key;
function tone(type,freq,t,a,peak,d,dest,o={}){
  const ac=AU.ctx,osc=ac.createOscillator(),g=ac.createGain();
  osc.type=type;osc.frequency.setValueAtTime(freq,t);
  if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+(o.glide||d));
  if(o.detune)osc.detune.value=o.detune;
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);
  osc.connect(g);g.connect(dest);if(o.send)g.connect(o.send);
  osc.start(t);osc.stop(t+a+d+0.05);
}
function noiseHit(t,d,peak,type,f,q,dest){
  const ac=AU.ctx,s=ac.createBufferSource(),bf=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=AU.noise;bf.type=type;bf.frequency.value=f;bf.Q.value=q;
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+0.003);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  s.connect(bf);bf.connect(g);g.connect(dest);s.start(t,Math.random()*0.5);s.stop(t+d+0.05);
}
function newAcid(){acidPat=[];for(let i=0;i<16;i++){const on=Math.random()<(i%4===0?0.85:0.45);acidPat.push(on?{n:pick([0,0,0,12,7,3,10,-12]),acc:Math.random()<0.3,slide:Math.random()<0.2}:null);}}
// warm detuned pad with tape wobble (Aphex-ish ambient)
function padChord(t){
  const ac=AU.ctx,dur=STEP*64,root=keyRoot(),ch=PROG[chordI%PROG.length],sz=curSize(),TT=TRACKS[AU.track];
  AU.chord=ch;chordI++;
  const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=0.8;
  f.frequency.setValueAtTime(350*TT.bright,t);f.frequency.linearRampToValueAtTime((850+sz*140)*TT.bright,t+dur*0.5);f.frequency.linearRampToValueAtTime(400,t+dur+3);
  const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.045,t+3);g.gain.setValueAtTime(0.045,t+dur-0.5);g.gain.linearRampToValueAtTime(0.0001,t+dur+3.5);
  f.connect(g);g.connect(AU.mIn);
  const lfo=ac.createOscillator(),la=ac.createGain();lfo.frequency.value=rnd(0.15,0.3);la.gain.value=10;lfo.connect(la);lfo.start(t);lfo.stop(t+dur+4);
  for(const n of ch)for(const dt of [-7,7]){const o=ac.createOscillator();o.type=TT.pad;o.frequency.value=mtof(root+n);o.detune.value=dt;la.connect(o.detune);o.connect(f);o.start(t);o.stop(t+dur+4);}
  if(sz>=2){const o=ac.createOscillator(),sg=ac.createGain();o.type='sine';o.frequency.value=mtof(root+ch[0]-12);
    sg.gain.setValueAtTime(0.0001,t);sg.gain.linearRampToValueAtTime(0.08,t+2.5);sg.gain.setValueAtTime(0.08,t+dur-0.5);sg.gain.linearRampToValueAtTime(0.0001,t+dur+2);
    o.connect(sg);sg.connect(AU.mIn);o.start(t);o.stop(t+dur+2.5);}
}
function bell(t,m,v){const f=mtof(m);tone('sine',f,t,0.005,0.055*v,2.6,AU.mIn,{send:AU.dlySend});tone('sine',f*2.76,t,0.003,0.018*v,0.8,AU.mIn);}
function kick(t,v){const ac=AU.ctx,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(44,t+0.11);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.28*v+0.0002,t+0.005);g.gain.exponentialRampToValueAtTime(0.0001,t+0.3);o.connect(g);g.connect(AU.mIn);o.start(t);o.stop(t+0.35);}
// gentle techno: rolling bass, offbeat hats, shaker, soft rim, minimal blips
function techBass(t,v){const ac=AU.ctx,o=ac.createOscillator(),bf=ac.createBiquadFilter(),g=ac.createGain();
  o.type='sawtooth';o.frequency.value=mtof(keyRoot()+AU.chord[0]-24);bf.type='lowpass';bf.Q.value=4;
  bf.frequency.setValueAtTime(520,t);bf.frequency.exponentialRampToValueAtTime(160,t+0.16);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.06*v,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+0.19);
  o.connect(bf);bf.connect(g);g.connect(AU.mIn);o.start(t);o.stop(t+0.22);}
const hat=(t,v,open)=>noiseHit(t,open?0.11:0.035,0.028*v,'highpass',open?6500:8500,0.7,AU.mIn);
function rim(t,v){tone('triangle',1650,t,0.002,0.05*v,0.035,AU.mIn,{send:AU.dlySend});noiseHit(t,0.05,0.03*v,'bandpass',2600,2,AU.mIn);}
function riser(t){const ac=AU.ctx,src=ac.createBufferSource(),bf=ac.createBiquadFilter(),g=ac.createGain(),d=STEP*16;
  src.buffer=AU.noise;src.loop=true;bf.type='bandpass';bf.Q.value=3;bf.frequency.setValueAtTime(400,t);bf.frequency.exponentialRampToValueAtTime(6000,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.03,t+d);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.05);
  src.connect(bf);bf.connect(g);g.connect(AU.mIn);src.start(t);src.stop(t+d+0.1);}
// squelchy resonant acid line (Plastikman-ish minimal)
function acid(t,s,v){
  const p=acidPat[s%16];if(!p)return;
  const ac=AU.ctx,root=keyRoot()+AU.chord[0]-12,o=ac.createOscillator(),bf=ac.createBiquadFilter(),g=ac.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(mtof(root+p.n),t);
  bf.type='lowpass';bf.Q.value=15;const pk=p.acc?2600:1200;
  bf.frequency.setValueAtTime(180,t);bf.frequency.exponentialRampToValueAtTime(pk,t+0.012);bf.frequency.exponentialRampToValueAtTime(190,t+0.17+(p.slide?0.12:0));
  const len=STEP*(p.slide?1.9:0.8),pv=0.09*v*(p.acc?1.35:1)+0.0002;
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pv,t+0.005);g.gain.setValueAtTime(pv,t+len*0.8);g.gain.exponentialRampToValueAtTime(0.0001,t+len);
  o.connect(bf);bf.connect(g);g.connect(AU.mIn);if(p.acc)g.connect(AU.dlySend);
  o.start(t);o.stop(t+len+0.05);
}
function musicArp(t){const r=keyRoot()+12,ch=AU.chord;for(let i=0;i<10;i++){const n=ch[i%4]+12*Math.floor(i/4);tone('triangle',mtof(r+n),t+i*STEP*0.5,0.004,0.06,0.5,AU.mIn,{send:AU.dlySend});tone('sine',mtof(r+n+12),t+i*STEP*0.5,0.003,0.025,0.9,AU.mIn);}}
function tom(t,f,v){tone('sine',f,t,0.004,0.16*v,0.28,AU.mIn,{to:f*0.7,glide:0.2});}
function snare(t,v){noiseHit(t,0.14,0.06*v,'bandpass',1800,0.9,AU.mIn);tone('triangle',190,t,0.002,0.04*v,0.08,AU.mIn);}
function scheduleStep(s,t){
  const sz=curSize(),d=AU.danger;
  if(s%64===0){padChord(t);if(s%128===0)newAcid();}
  const T=TRACKS[AU.track];
  if(s%2===0&&Math.random()<T.bells+0.012*sz){bell(t,keyRoot()+PENTA[Math.floor(Math.random()*5)]+pick(T.groove==='dub'?[0,12,12,24]:[12,24,24,36]),rnd(0.5,1));}
  if(sz>=T.arp&&s%2===0&&Math.random()<0.5){const n=AU.chord[(s/2)%4]+12;tone('triangle',mtof(keyRoot()+n),t,0.004,0.03,0.32,AU.mIn,{send:AU.dlySend});}
  if(T.groove==='broken'&&s%2===1&&Math.random()<0.55){const n=AU.chord[(s*3)%4]+24+(Math.random()<0.3?12:0);tone('sine',mtof(keyRoot()+n),t,0.002,0.022,0.18,AU.mIn,{send:AU.dlySend});}
  if(sz>=4&&s%16===8&&Math.random()<0.5)bell(t,keyRoot()+36+pick(PENTA),0.6);
  // arrangement: 32-bar cycle -> intro, hats in, full groove, breakdown, build
  const bar=Math.floor(s/16)%32,q=s%16;
  const introLen=T.groove==='night'?4:8;
  const sec=(!running||!AU.techno||AU.filmMode)?'off':bar<introLen?'intro':bar<introLen+4?'hats':bar<24?'full':bar<28?'break':'build';
  const grooveOn=sec==='full'||sec==='build'||(sec==='hats'&&bar>=introLen+2);
  let kickOn=false;
  if(T.groove==='tech'||T.groove==='night'){
    kickOn=grooveOn||d>0.3;
    if(kickOn&&s%4===0)kick(t,Math.max(0.85,d*1.2));
    if(sec!=='off'&&sec!=='intro'){
      if(s%4===2)hat(t,sec==='break'?0.6:1,q===14);
      if(Math.random()<0.6)noiseHit(t,0.025,0.006+Math.random()*0.008,'bandpass',6500,1.5,AU.mIn);
    }
    if((sec==='full'||(sec==='hats'&&bar>=introLen+2))&&(s%4===2||(s%4===3&&Math.random()<0.35)))techBass(t,1);
    if(sec==='full'&&(q===12||(q===4&&Math.random()<0.4)))rim(t,1);
    if((sec==='full'||sec==='break')&&[3,7,10,14].includes(q)&&Math.random()<0.18)tone('sine',mtof(keyRoot()+36+pick(PENTA)),t,0.002,0.03,0.12,AU.mIn,{send:AU.dlySend});
    if(T.groove==='night'&&sec==='full'&&d<0.25)acid(t,s,0.3);
  }else if(T.groove==='dub'){
    kickOn=grooveOn&&(q===0||q===10)||d>0.3&&s%4===0;
    if(kickOn)kick(t,0.9);
    if(grooveOn&&q===8)rim(t,1.2);
    if(sec!=='off'&&sec!=='intro'&&(q===6||q===14))hat(t,0.7,q===14);
    if(grooveOn&&(q===0||q===3||q===11))techBass(t,0.9);
  }else if(T.groove==='broken'){
    kickOn=grooveOn&&(q===0||q===10||(q===7&&Math.random()<0.4))||d>0.3&&s%4===0;
    if(kickOn)kick(t,0.8);
    if(grooveOn&&(q===4||q===12))snare(t,1);
    if(sec!=='off'&&sec!=='intro'&&Math.random()<0.45)noiseHit(t,0.03,0.012+Math.random()*0.012,'highpass',8000,0.7,AU.mIn);
    if(grooveOn&&(q===2||q===8))techBass(t,0.7);
  }else if(T.groove==='perc'){
    kickOn=d>0.3&&s%4===0;if(kickOn)kick(t,d);
    if(grooveOn&&(q===0||q===6||q===10))tom(t,q===0?95:q===6?120:140,1);
    if(sec!=='off'&&sec!=='intro'&&s%2===0)noiseHit(t,0.05,0.012+(s%4===2?0.01:0),'bandpass',5000,1.2,AU.mIn);
    if(grooveOn&&q===12)rim(t,0.8);
    if(grooveOn&&s%4===2)techBass(t,0.6);
  }
  if(sec==='build'&&bar===31&&q===0)riser(t);
  if(d>0.04){
    if(!kickOn&&s%4===0)kick(t,d);
    if(sec==='off'||sec==='intro'){if(s%4===2)hat(t,d,false);}
    acid(t,s,d);
  }
}
function begin(ctx,out,noise,id){if(AU.ctx!==ctx||AU.mIn!==out){AU.ctx=ctx;AU.mIn=out;AU.noise=noise;const dl=ctx.createDelay(1.5),fb=ctx.createGain(),lp=ctx.createBiquadFilter();dl.delayTime.value=.32;fb.gain.value=.35;lp.type='lowpass';lp.frequency.value=2400;AU.dlySend=ctx.createGain();AU.dlySend.gain.value=.5;AU.dlySend.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(out)}
 const T=TRACKS[id];AU.track=id;PROG=T.prog;STEP=60/T.bpm/4;chordI=0;AU.chord=PROG[0];newAcid()}
return{tracks:TRACKS,ids:Object.keys(TRACKS),begin,step:scheduleStep}})();
/* Auto-leveler: every track is brought to the same average loudness, so no song is louder than another (Microcosm and Zoetica). */
SandMusic.TARGET_RMS=0.05;
SandMusic.leveler=function(ac,out){const inp=ac.createGain(),comp=ac.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=18;comp.ratio.value=3;comp.attack.value=.01;comp.release.value=.3;
 const lg=ac.createGain();lg.gain.value=1;const an=ac.createAnalyser();an.fftSize=2048;const buf=new Float32Array(an.fftSize);
 inp.connect(comp);comp.connect(an);comp.connect(lg);lg.connect(out);
 const st={raw:0,gain:1};let avg=0,have=false;
 const iv=setInterval(()=>{if(ac.state==='closed'){clearInterval(iv);return}if(ac.state!=='running')return;an.getFloatTimeDomainData(buf);let e=0;for(let i=0;i<buf.length;i++)e+=buf[i]*buf[i];const r=Math.sqrt(e/buf.length);
  if(r<.004)return;/* silence: hold the current gain */
  avg=have?avg+(r-avg)*.04:r;have=true;st.raw=avg;const g=Math.max(.3,Math.min(3.2,SandMusic.TARGET_RMS/avg));st.gain=g;lg.gain.setTargetAtTime(g,ac.currentTime,1.2)},100);
 inp.tap=lg;inp._lev=st;inp.restart=()=>{have=false};return inp};
root.SandMusic=SandMusic;
})(typeof self!=='undefined'?self:this);
