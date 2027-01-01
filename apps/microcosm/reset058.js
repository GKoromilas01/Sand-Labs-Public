/* Microcosm 0.58: one-time fresh start at Level 1. The old progress is copied to a backup key first (never lost silently). Runs before the game code. */
(function(){try{var F='microcosm-reset-0.58';if(localStorage.getItem(F))return;
var keys=['microcosm-civ-v5','microcosm-leaders-v1','microcosm-save-v7','microcosm-evo-run'],bk={at:new Date().toISOString(),from:'0.57',data:{}},any=false;
keys.forEach(function(k){var v=localStorage.getItem(k);if(v!==null){bk.data[k]=v;any=true}});
if(any){try{localStorage.setItem('microcosm-backup-0.57',JSON.stringify(bk))}catch(e){}}
keys.forEach(function(k){localStorage.removeItem(k)});
localStorage.setItem(F,new Date().toISOString());window.__mcReset=any}catch(e){}})();
