/* Runs before native app scripts. Native stores read only the initial user's namespace. */
(()=>{'use strict';const name=location.pathname.split('/apps/')[1]?.split('/')[0],cfg=window.SandProfileConfigs?.[name];if(!cfg)return;
let owner='guest';const raw=window.localStorage;try{const session=JSON.parse(sessionStorage.getItem('sand-board-auth-v1')||raw.getItem('sand-board-auth-v1')||'null');if(typeof session?.user?.id==='string'&&session.user.id)owner=session.user.id}catch{}
const C=window.SandProfileCore;try{
 window.SandProfileStorage=C.scope(raw,cfg,owner);
 window.SandProfileBoot={cfg,owner,storage:window.SandProfileStorage,raw};
}catch(error){window.SandProfileBoot={cfg,owner,failed:true,error:error.message};window.stop();document.addEventListener('DOMContentLoaded',()=>{document.body.replaceChildren();const p=document.createElement('p');p.textContent='Private profile could not be opened safely. Browser data was retained. Free browser storage or export your existing backup before switching accounts.';document.body.append(p)})}
})();
