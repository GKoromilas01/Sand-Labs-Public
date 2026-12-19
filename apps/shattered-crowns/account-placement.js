/* Shattered Crowns hosted entry only. Keeps the shared authentication and private-save handlers intact. */
(()=>{'use strict';
const frame=document.querySelector('iframe[title="Shattered Crowns game"]');
if(!frame)return;
let row=null, timer=0, attempts=0;
function sync(){
 if(!row||!row.isConnected)return;
 const user=window.SandOnline?.getUser();
 for(const button of row.querySelectorAll('button')){
  const kind=button.dataset.scAccount;
  button.hidden=(kind==='signin'||kind==='signup')?!!user:!user;
 }
}
async function invoke(kind){
 // A parent account dialog must be visible outside the game iframe fullscreen.
 try{const d=frame.contentDocument;if(d?.fullscreenElement)await d.exitFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();}catch(_){}
 if(kind==='signout'){
  document.querySelector('#sandAccountDialog [data-signout]')?.click();
  return;
 }
 document.querySelector('#sandAccount [data-account="'+kind+'"]')?.click();
}
function install(){
 let doc;
 try{doc=frame.contentDocument;}catch{return false;}
 const actions=doc?.getElementById('sc50EntryActions');
 if(!actions||!actions.parentElement?.matches('#sc50Entry'))return false;
 row=doc.getElementById('scHostedAccountRow');
 if(!row){
  const style=doc.createElement('style');style.id='scHostedAccountStyle';
  style.textContent='#sc50Entry #scHostedAccountRow{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:7px;max-width:300px;width:100%;margin:12px 0 4px;padding-top:10px;border-top:1px solid #ae996650;box-sizing:border-box}#sc50Entry #scHostedAccountRow button{flex:1 1 0;min-width:100px;width:auto!important;margin:0!important;padding:8px 10px!important;font:500 13px/1.2 system-ui;background:#17362f;color:#f0e4c8;border:1px solid #b99a65;border-radius:5px;cursor:pointer}#sc50Entry #scHostedAccountRow button[data-sc-account=signout],#sc50Entry #scHostedAccountRow button[data-sc-account=signup]{background:#22382f}#sc50Entry #scHostedAccountRow button[hidden]{display:none!important}';
  if(!doc.getElementById(style.id))doc.head.append(style);
  row=doc.createElement('div');row.id='scHostedAccountRow';row.setAttribute('role','group');row.setAttribute('aria-label','Sand Labs account');
  for(const [kind,label] of [['signin','Sign in'],['signup','Sign up'],['account','My Account'],['signout','Sign Out']]){
   const b=doc.createElement('button');b.type='button';b.dataset.scAccount=kind;b.textContent=label;b.hidden=true;b.addEventListener('click',()=>invoke(kind));row.append(b);
  }
  actions.after(row);
  const entry=actions.parentElement;
  const updateCopy=()=>{for(const p of entry.querySelectorAll?.("p")||[]){if(p.textContent.includes("My account above"))p.textContent=p.textContent.replace("My account above","My Account below");}};
  updateCopy();if(typeof MutationObserver!=="undefined")new MutationObserver(updateCopy).observe(entry,{childList:true,subtree:true,characterData:true});
 }
 sync();return true;
}
function start(){clearInterval(timer);attempts=0;if(install())return;timer=setInterval(()=>{if(install()||++attempts>=480)clearInterval(timer)},250);}
frame.addEventListener('load',start);window.addEventListener('sand-auth-update',()=>{if(!row?.isConnected)install();sync()});start();
})();
