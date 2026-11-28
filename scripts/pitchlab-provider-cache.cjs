// Run on GitHub, outside the provider-rejected Supabase network. No database credentials.
const fs=require('node:fs/promises'),path=require('node:path');
require('../apps/pitchlab/poisson.js');const L=require('../apps/pitchlab/live.js'),C=require('../apps/pitchlab/provider-cache.js');
async function build(seed,{now=new Date(),fetchJSON=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{Accept:'application/json'}});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}}={}){
 const responses={},pending=new Map();
 async function collect(url){if(!C.validURL(url))throw Error('Disallowed provider URL');if(!pending.has(url))pending.set(url,(async()=>{const data=await fetchJSON(url);responses[url]={fetchedAt:new Date().toISOString(),data};return data})());return pending.get(url)}
 // Keep seven days of scoreboards for pending matches already in SQL but absent from the static seed.
 const requests=[];for(let age=0;age<7;age++){const date=L.day(new Date(+now-age*86400000)).replaceAll('-','');for(const code of Object.keys(L.LEAGUES))requests.push('https://site.api.espn.com/apis/site/v2/sports/soccer/'+code+'/scoreboard?dates='+date)}
 let next=0;await Promise.all(Array.from({length:4},async()=>{while(next<requests.length){const url=requests[next++];try{await collect(url)}catch{}}}));
 await L.refresh(seed,{now,fetchJSON:collect});
 const today=L.day(now).replaceAll('-','');for(const code of Object.keys(L.LEAGUES))if(!responses['https://site.api.espn.com/apis/site/v2/sports/soccer/'+code+'/scoreboard?dates='+today])throw Error('Today scoreboard missing: '+code);
 const checkedAt=new Date().toISOString(),snapshot={schema:1,checkedAt,responses};C.open(snapshot,new Date());const serialized=JSON.stringify(snapshot);if(Buffer.byteLength(serialized)>8000000)throw Error('Checkpoint too large');return snapshot;
}
if(require.main===module)(async()=>{const root=path.resolve(__dirname,'..'),seed=JSON.parse(await fs.readFile(path.join(root,'apps/pitchlab/daily.json'),'utf8')),snapshot=await build(seed);await fs.writeFile(path.join(root,'apps/pitchlab/provider-cache.json'),JSON.stringify(snapshot));console.log('Collected '+Object.keys(snapshot.responses).length+' provider observations at '+snapshot.checkedAt)})().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={build};
