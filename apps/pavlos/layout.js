/* Pavlos 0.5.1 — bigger picture, few buttons. Everything non-essential lives behind one Menu button. */
(function () {
  var css = [
    '.masthead{padding:4px 12px!important;display:flex!important;align-items:center;gap:12px}',
    '.masthead .lab,.masthead .edition,.masthead .tagline,.masthead .chapter span{display:none!important}',
    '.masthead .title{margin:0!important;display:flex;align-items:center;gap:12px}',
    '.masthead h1{font-size:20px!important;margin:0!important}.masthead h1 span{display:inline!important;font-size:10px!important;margin:0 0 0 6px!important}',
    '.masthead .chapter{padding-left:10px!important;border-left:1px solid #526455}.masthead .chapter strong{font-size:13px!important}',
    '.topbar{padding:4px 10px!important;gap:8px!important;min-height:0!important;flex-wrap:nowrap!important;align-items:center}',
    '.topbar button{min-height:32px!important;padding:3px 10px!important;font-size:13px!important}',
    '.room-tabs{padding:4px 8px!important;gap:5px!important}.room-tabs button{min-height:32px!important;font-size:12px!important;padding:2px 6px!important}',
    '#pvMenuBtn{margin-left:auto;font-weight:700;border:1px solid #eabc61!important;color:#f2e3bf}',
    '#pvMenu{position:absolute;right:8px;top:60px;z-index:60;width:min(340px,calc(100vw - 16px));max-height:calc(100vh - 60px);overflow:auto;background:#173033;border:1px solid #648375;border-radius:10px;padding:10px;box-shadow:0 10px 30px #000a}',
    '#pvMenu[hidden]{display:none!important}#pvMenu>*{display:block!important;margin:6px 0!important;width:100%}',
    '#pvMenu button{min-height:38px!important;width:100%!important;text-align:left}#pvMenu .volume{display:flex!important;gap:8px;align-items:center}#pvMenu .volume input{flex:1}',
    '.cabinet{position:relative}',
    '.control-desk #howToPlay{display:none!important}',
    '.control-desk .object-buttons{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important}',
    '.control-desk .object-buttons button{min-height:44px!important;padding:3px 6px!important;font-size:12px!important}',
    '.control-desk .objective .steps{display:none!important}.control-desk .objective{padding:6px 10px!important}.control-desk .objective h2{font-size:15px!important;margin:2px 0!important}.control-desk .objective p{font-size:12px!important;margin:2px 0!important}',
    '.control-desk .bottom{padding:6px 10px!important;display:flex;gap:6px;flex-wrap:wrap}.control-desk .bottom button{min-height:32px!important;font-size:12px!important}',
    '@media(min-width:761px){.game-layout{grid-template-columns:minmax(0,1fr) 230px!important}.game-layout .scene{width:min(100%,calc((100svh - 215px)*1.9355))!important}.masthead{min-height:56px}.control-desk{max-height:calc(100svh - 150px);overflow:auto}}',
    '@media(min-width:761px) and (max-height:720px){.masthead,.cabinet>footer{display:none!important}body{padding:2px!important}.topbar{padding-right:235px!important}.game-layout .scene{width:min(100%,calc((100svh - 160px)*1.9355))!important}.control-desk{max-height:calc(100svh - 100px)}.dialogue{padding:6px 12px!important}.dialogue{display:flex!important;gap:10px;align-items:baseline;min-height:0!important}.dialogue .speaker{margin:0!important;white-space:nowrap}.dialogue p{font-size:14px!important;margin:0!important}}',
    '@media(max-width:760px){.masthead{min-height:56px}.masthead h1 span,.masthead .chapter{display:none!important}.topbar #currentLocation{max-width:38vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.topbar{flex-wrap:wrap!important}.room-tabs{flex-wrap:nowrap!important;overflow-x:auto}.room-tabs button{flex:0 0 auto!important;white-space:nowrap}.control-desk .object-buttons{grid-template-columns:1fr 1fr 1fr}.control-desk .object-buttons button{font-size:11px!important}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'pvLayoutStyle'; st.textContent = css; document.head.appendChild(st);

  function build() {
    var bar = document.querySelector('.topbar'); if (!bar || document.getElementById('pvMenu')) return;
    var menu = document.createElement('div'); menu.id = 'pvMenu'; menu.hidden = true; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', 'Menu');
    var ids = ['sound', 'volumeLabel', 'stopVoice', 'replayLine', 'openVideos', 'howTo', 'restart'];
    ids.forEach(function (id) {
      var el = id === 'volumeLabel' ? (document.getElementById('volume') || {}).parentNode : document.getElementById(id);
      if (el && el !== document.body) menu.appendChild(el);
    });
    var save = document.querySelector('.save-desk'); if (save) menu.appendChild(save);
    Array.prototype.slice.call(bar.children).forEach(function (el) {
      var t = el.id || '';
      if (/lang|account|sign/i.test(t + ' ' + el.className)) menu.appendChild(el);
    });
    var btn = document.createElement('button'); btn.id = 'pvMenuBtn'; btn.type = 'button'; btn.textContent = '☰ Menu';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'pvMenu');
    btn.onclick = function (e) { e.stopPropagation(); var open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden && !document.querySelector('dialog[open]')) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
    bar.appendChild(btn); (document.querySelector('.cabinet') || document.body).appendChild(menu);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
