(()=>{'use strict';const game=document.getElementById('game'),bar=game?.querySelector('.toolbar');if(!bar)return;
const options=document.createElement('details');options.id='chessOptions';const summary=document.createElement('summary');summary.textContent='Options';options.append(summary);bar.append(options);
for(const id of ['musicToggle','musicVolume']){const el=document.getElementById(id);if(el)options.append(el)}
const exportButton=document.getElementById('exportPgn');exportButton.hidden=true;exportButton.setAttribute('aria-hidden','true');
const aside=game.querySelector('aside'),study=document.createElement('details');study.id='chessPractice';const title=document.createElement('summary');title.textContent='Practice and puzzles (optional)';study.append(title);const moves=aside.querySelector('h2:nth-of-type(2)');for(const node of [...aside.childNodes]){if(node===moves)break;study.append(node)}aside.prepend(study);
const importPanel=document.getElementById('pgnFile')?.closest('details');if(importPanel){importPanel.querySelector('summary').textContent='Import a saved game (optional)';options.append(importPanel)}
const footer=document.querySelector('footer');if(footer)footer.textContent='Chess · Sand Labs · Continue your saved game with your account or this browser.';
})();
