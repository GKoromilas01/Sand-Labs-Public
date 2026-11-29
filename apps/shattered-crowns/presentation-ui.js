/* Hosted presentation only: native game/media bytes remain unchanged. */
(async()=>{'use strict';const frame=document.querySelector('iframe');try{await window.SandProfileAdapter.ready();const game=frame.contentWindow,doc=game.document;const style=doc.createElement('style');style.textContent=`
#scResponsiveHud{flex-wrap:nowrap!important;gap:4px!important;padding:3px 6px!important;max-height:36px;overflow:hidden}
#scResponsiveHud #resourceBar{flex:1 1 auto!important;min-width:0!important;white-space:nowrap!important;overflow-x:auto!important;font:11px/22px system-ui!important}
#scResponsiveHud #sc154Pause{font:11px/20px system-ui!important;padding:2px 6px!important;min-height:24px!important}
#sc146MenuButton,#sc65Motto,#sc143Tip,#sc154Hint{display:none!important}
#sc146Menu #sc149Status,#sc146Menu #sc1380Zoom,#sc146Menu #sc158CityStatus{position:static!important;inset:auto!important;transform:none!important;max-width:100%!important;margin:8px 0!important;white-space:normal!important;overflow:visible!important}
#sc146Menu #sc149Status{display:flex!important;flex-wrap:wrap!important;gap:5px}
main{bottom:0!important}
body:not(.sand-build-open) #sc140Bar{display:none!important}
#sc140Bar{height:68px!important;min-height:68px!important;max-height:68px!important;padding-top:2px!important;padding-bottom:2px!important}
#sc140Commands button{height:56px!important;min-height:0!important;font-size:10px!important;padding:3px!important}
#sc140Commands button img{max-height:22px!important;max-width:28px!important}
#scHudNotices{bottom:12px!important;right:auto!important;max-width:min(360px,72vw)!important;max-height:22vh!important}
body.sand-build-open #scHudNotices{bottom:76px!important}
#sandBuildToggle{position:fixed;left:10px;bottom:10px;z-index:13000;padding:7px 12px;font:12px system-ui;background:#17372f;color:#fff0ce;border:1px solid #c2a96e;border-radius:6px}
body.sand-build-open #sandBuildToggle{bottom:74px}
#sc50StoryTitle,#sc62Title,#sc69Preview,#sc69Confirm,#sc69Route,#sc69Road>[data-road-status],#sc69Road>[data-road-feedback],#sc69Road>strong{display:none!important}
#sandConnectTown:disabled{background:#666!important;color:#ccc!important;border-color:#888!important;opacity:.65;cursor:not-allowed}
#sc50StoryCaption,#sc50Subtitle,#sc62Caption,#sc62Subtitle{top:auto!important;bottom:6%!important;left:0!important;right:0!important;width:auto!important;max-width:min(860px,88%)!important;margin:0 auto!important;padding:10px 18px!important;text-align:center!important;font:italic 22px/1.5 Georgia,serif!important;color:#fff6dc!important;background:transparent!important;border:0!important;box-shadow:none!important;text-shadow:0 2px 10px #000,0 0 3px #000!important}
#sc62Continue{top:auto!important;bottom:1.5%!important}
`;doc.head.append(style);
const menu=doc.getElementById('sc146Menu');if(menu){const account=doc.createElement('button');account.type='button';account.id='sandGameAccount';account.textContent='Account / saved progress';account.onclick=()=>window.SandAccountUI.open();const fullscreen=doc.createElement('button');fullscreen.type='button';fullscreen.id='sandGameFullscreen';fullscreen.textContent='Full screen';fullscreen.onclick=()=>document.documentElement.requestFullscreen?.().catch(()=>{});menu.append(account,fullscreen);}
const hud=doc.getElementById('scResponsiveHud');if(hud&&menu){for(const child of [...hud.children])if(!['resourceBar','sc154Pause','sc146MenuButton'].includes(child.id))menu.append(child);}
const buildToggle=doc.createElement('button');buildToggle.id='sandBuildToggle';buildToggle.type='button';buildToggle.textContent='Build / Units';buildToggle.setAttribute('aria-expanded','false');buildToggle.onclick=()=>{const open=doc.body.classList.toggle('sand-build-open');buildToggle.setAttribute('aria-expanded',String(open));buildToggle.textContent=open?'Close build / units':'Build / Units'};doc.body.append(buildToggle);
const focusMenu=document.getElementById('sandFocusOptions');if(focusMenu){const gameOptions=document.createElement('button');gameOptions.type='button';gameOptions.textContent='Game options';gameOptions.onclick=()=>{focusMenu.close();doc.getElementById('sc146MenuButton')?.click()};focusMenu.querySelector('[data-focus-controls]').prepend(gameOptions);}
game.dispatchEvent(new game.Event('resize'));
const road=doc.getElementById('sc69Road');if(road&&game.scSettlementAccess){const connect=doc.createElement('button');connect.id='sandConnectTown';connect.type='button';connect.textContent='Connect to town';const cost=doc.createElement('p'),feedback=doc.createElement('p');feedback.setAttribute('role','status');road.append(connect,cost,feedback);
function roadState(){const b=game.scRTSInspectedBuilding,plan=b&&game.scSettlementAccess.plan(b.id),stone=Number(game.sc66World?.res().stone)||0;return {b,plan,stone}}
function refreshRoad(){const {plan,stone}=roadState();connect.disabled=!plan||!!plan.blocked||!plan.points.length||stone<plan.cost;const text=!plan?'Select a building.':plan.blocked?'No clear route to town.':!plan.points.length?'Already connected to town.':plan.cost+' stone required · '+Math.floor(stone)+' available';if(cost.textContent!==text)cost.textContent=text;}
connect.onclick=()=>{const {b,plan,stone}=roadState();if(!plan||plan.blocked||!plan.points.length||stone<plan.cost){refreshRoad();return}const result=game.scSettlementAccess.connect(b.id,plan);feedback.textContent=result.ok?'Connected to town · '+result.cost+' stone used.':result.reason;refreshRoad()};setInterval(refreshRoad,250);refreshRoad();}
for(const p of doc.querySelectorAll('#sc50Entry p'))if(p.textContent.includes('Optional account saves'))p.textContent='Optional account saves are available from the game menu.';
function cinematic(){const active=!!doc.querySelector('#sc47Intro,#sc62Scene');window.SandFocusUI?.setCinematic(active);buildToggle.hidden=active;}new game.MutationObserver(cinematic).observe(doc.body,{childList:true,subtree:true});cinematic();frame.dataset.presentationReady='true';
}catch(error){const note=document.createElement('p');note.textContent='Game presentation could not open: '+error.message;document.body.append(note)}})();
