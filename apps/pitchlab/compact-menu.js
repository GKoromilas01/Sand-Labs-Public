(()=>{const nav=document.querySelector('nav.tabs');if(!nav)return;
const extra=['paper','sources','data'].map(v=>nav.querySelector('[data-view='+v+']')).filter(Boolean);
const first=nav.querySelector('button');const more=document.createElement('button');
more.type='button';more.id='plMoreTabs';more.className=first?first.className:'';more.textContent='More \u25BE';more.setAttribute('aria-expanded','false');
function set(open){extra.forEach(b=>{b.style.display=open?'':'none'});more.setAttribute('aria-expanded',String(open));more.textContent=open?'Less \u25B4':'More \u25BE'}
nav.append(more);more.addEventListener('click',()=>set(more.getAttribute('aria-expanded')!=='true'));
const act=()=>{if(extra.some(b=>b.getAttribute('aria-selected')==='true'))set(true)};
nav.addEventListener('click',()=>setTimeout(act,0));set(false);act()})();
