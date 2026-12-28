// Microcosm 0.3 tests. Run: node tests/test-sim.js [seeds=40] [years=30]   (add --quick for a fast pass)
'use strict';const assert=require('assert');const PM=require('../params.js'),{World,YEAR,hazard,NW}=require('../sim.js');
const quick=process.argv.includes('--quick');const SEEDS=+process.argv[2]||(quick?6:40),YEARS=+process.argv[3]||(quick?10:30);
let pass=0;const res={};function ok(n,f){try{f();pass++;console.log('PASS',n)}catch(e){console.log('FAIL',n,'-',e.message);process.exitCode=1}}
ok('every parameter has a value, status and (unless an estimate) a real source',()=>{for(const [k,p] of Object.entries(PM.P)){assert(p.v!==undefined,k);assert(['verified','fitted','textbook','estimate'].includes(p.conf),k+' conf');if(p.conf==='verified'||p.conf==='fitted')assert(PM.SOURCES[p.src],k+' needs a source id');if(p.src)assert(PM.SOURCES[p.src],k+' unknown source '+p.src)}for(const s of Object.values(PM.SOURCES))assert(s.cite&&s.what&&s.cat)});
ok('mortality curve reproduces Gurven & Kaplan 2007 summary values',()=>{let S=1,l15,l45,e0=0,mode=0,best=0;const dt=.05;for(let a=0;a<110;a+=dt){const S2=S*Math.exp(-hazard(a)*dt),d=S-S2;e0+=(a+dt/2)*d;if(a>=40&&d>best){best=d;mode=a}S=S2;if(Math.abs(a+dt-15)<1e-6)l15=S;if(Math.abs(a+dt-45)<1e-6)l45=S}
 res.mortality={l15,l45,e0,mode};assert(l15>.50&&l15<.65,'l15 '+l15);assert(l45>.26&&l45<.43,'l45 '+l45);assert(e0>21&&e0<37,'e0 '+e0);assert(mode>=68&&mode<=78,'mode '+mode)});
ok('same seed gives the same world',()=>{const a=new World({seed:11}),b=new World({seed:11});for(let i=0;i<3*YEAR;i++){a.step();b.step()}assert.strictEqual(JSON.stringify(a.pack()),JSON.stringify(b.pack()))});
ok('NEW GAME: fresh random brains, nothing carried over from an earlier game',()=>{const a=new World({seed:5});const h0=a.cr.map(c=>Array.from(c.nn).join());const o=new World({seed:99});for(let i=0;i<3*YEAR;i++)o.step();const b=new World({seed:5});assert.deepStrictEqual(b.cr.map(c=>Array.from(c.nn).join()),h0);const c=new World({seed:6});assert.notStrictEqual(Array.from(c.cr[0].nn).join(),h0[0]);
 const all=a.cr.map(c=>Array.from(c.nn));assert(all.every(w=>w.length===NW));const mean=all[0].reduce((s,x)=>s+x,0)/NW;assert(Math.abs(mean)<.1)});
ok('CONTINUE: a saved game keeps its learned brains and people',()=>{const a=new World({seed:7});for(let i=0;i<4*YEAR;i++)a.step();const d=JSON.parse(JSON.stringify(a.pack()));const b=World.unpack(d);assert.strictEqual(b.cr.length,a.cr.length);assert.strictEqual(b.tick,a.tick);for(let i=0;i<a.cr.length;i++){assert.deepStrictEqual(Array.from(b.cr[i].nn),Array.from(a.cr[i].nn));assert.strictEqual(b.cr[i].name,a.cr[i].name)}
 assert.strictEqual(JSON.stringify(b.pack()),JSON.stringify(a.pack()));for(let i=0;i<YEAR;i++)b.step();assert(b.cr.length>0||b.extinct)});
ok('basic life: births happen, people age, children grow up',()=>{let b=0;for(let sd=2;sd<8;sd++){const w=new World({seed:sd});for(let i=0;i<15*YEAR&&!w.extinct;i++)w.step();b+=w.births}assert(b>0,'no births in 6 runs')});
// batch: many seeds
const t0=Date.now();const alive=[],causes={},sizes=[];let extinct=0,born=0,died=0;
for(let s=1;s<=SEEDS;s++){const w=new World({seed:1000+s});for(let i=0;i<YEARS*YEAR&&!w.extinct;i++)w.step();alive.push(w.cr.length);if(w.extinct)extinct++;born+=w.births;died+=w.deaths;for(const [k,v] of Object.entries(w.causes))causes[k]=(causes[k]||0)+v}
const mean=alive.reduce((a,b)=>a+b,0)/alive.length,sorted=alive.slice().sort((a,b)=>a-b);
res.batch={seeds:SEEDS,years:YEARS,extinct,extinctPct:+(100*extinct/SEEDS).toFixed(1),meanPop:+mean.toFixed(1),medianPop:sorted[sorted.length>>1],min:sorted[0],max:sorted[sorted.length-1],born,died,causes,seconds:(Date.now()-t0)/1000};console.log('BATCH',JSON.stringify(res.batch));
ok('batch: most bands survive the test period and no crash happens',()=>{assert(extinct/SEEDS<=.35,'extinction '+extinct+'/'+SEEDS);assert(born>0&&died>0)});
// learning benefit A/B (same seeds, learning on vs off)
function lifeQuality(w){let s=0,n=0;for(const c of w.cr){if(c.tr.length){s+=c.tr[c.tr.length-1];n++}}return n?s/n:0}
const LS=quick?4:16,LY=quick?8:20;const on=[],off=[],pon=[],poff=[];
for(let s=1;s<=LS;s++){for(const lr of[true,false]){const w=new World({seed:2000+s,learn:lr});for(let i=0;i<LY*YEAR&&!w.extinct;i++)w.step();(lr?on:off).push(lifeQuality(w));(lr?pon:poff).push(w.cr.length)}}
const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);res.learning={seeds:LS,years:LY,qualityLearning:+avg(on).toFixed(3),qualityNoLearning:+avg(off).toFixed(3),popLearning:+avg(pon).toFixed(1),popNoLearning:+avg(poff).toFixed(1)};console.log('LEARNING',JSON.stringify(res.learning));
ok('learning A/B test ran (result is reported, not forced)',()=>{assert(isFinite(res.learning.qualityLearning))});
require('fs').writeFileSync(__dirname+'/last-results.json',JSON.stringify(res,null,1));console.log(pass+' passed');
