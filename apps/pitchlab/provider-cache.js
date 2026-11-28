/* Trusted repository transport; never accepts a browser-supplied provider snapshot. */
(function(root){'use strict';
const CHECKPOINT='https://raw.githubusercontent.com/GKoromilas01/Sand-Labs-Public/main/apps/pitchlab/provider-cache.json';
function validURL(value){try{const u=new URL(value);return u.origin==='https://site.api.espn.com'&&/^\/apis\/site\/v2\/sports\/soccer\/[a-z0-9.]+\/(scoreboard|summary)$/.test(u.pathname)&&!u.username&&!u.password}catch{return false}}
function open(snapshot,now=new Date()){
 const at=Date.parse(snapshot?.checkedAt),time=+now;
 if(snapshot?.schema!==1||!Number.isFinite(at)||at>time||time-at>2*3600000||!snapshot.responses||typeof snapshot.responses!=='object'||Array.isArray(snapshot.responses)||Object.keys(snapshot.responses).length>200)throw Error('Provider checkpoint missing, invalid or older than two hours.');
 for(const [url,row] of Object.entries(snapshot.responses)){const observed=Date.parse(row?.fetchedAt);if(!validURL(url)||!Number.isFinite(observed)||observed>time||observed<at-15*60000||!row.data||typeof row.data!=='object')throw Error('Invalid checkpoint observation.');}
 return {checkedAt:snapshot.checkedAt,async fetchJSON(url){if(!validURL(url))throw Error('Provider URL is not allowed.');const row=snapshot.responses[url];if(!row)throw Error('Provider checkpoint has no observation for this request.');return {...JSON.parse(JSON.stringify(row.data)),__pitchObservedAt:row.fetchedAt};}};
}
async function load(fetcher=fetch,now=new Date()){const c=new AbortController(),timer=setTimeout(()=>c.abort(),10000);try{const r=await fetcher(CHECKPOINT,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('Provider checkpoint HTTP '+r.status);const text=await r.text();if(new TextEncoder().encode(text).length>8000000)throw Error('Provider checkpoint exceeds size limit.');return open(JSON.parse(text),now)}finally{clearTimeout(timer)}}
const api={CHECKPOINT,validURL,open,load};if(typeof module!=='undefined')module.exports=api;root.PitchProviderCache=api;
})(typeof window!=='undefined'?window:globalThis);
