// Adds independent third-party forecasts to the shared ledger (sourceForecasts). Plain program: NO AI, no secrets.
// Source: ClubElo fixtures table (http://api.clubelo.com/Fixtures) = published goal-difference probabilities per match.
// Rules: only matches already recorded in the ledger and not yet kicked off; one forecast per source+match, never rewritten;
// a match is added only when BOTH team names map to exactly one ClubElo fixture on that date; anything unclear is skipped and logged.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const arg = (n, f) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : f; };
const ledgerPath = path.resolve(arg('--ledger', path.join(root, 'apps/pitchlab/daily.json')));
const csvPath = arg('--csv');
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '');
const ALIAS = { mancity: 'manchestercity', manunited: 'manchesterunited', spurs: 'tottenham', wolves: 'wolverhampton', gladbach: 'monchengladbach', leipzig: 'rbleipzig', bayern: 'bayernmunich', inter: 'intermilan', milan: 'acmilan', atletico: 'atleticomadrid', paris: 'parissaintgermain', psg: 'parissaintgermain', koeln: 'cologne', frankfurt: 'eintrachtfrankfurt', stuttgart: 'vfbstuttgart' };
const canon = s => { const n = norm(s); return ALIAS[n] || n; };
function sameTeam(a, b) { const x = canon(a), y = canon(b); if (x === y) return true; const [s, l] = x.length <= y.length ? [x, y] : [y, x]; return s.length >= 4 && l.includes(s); }
function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/); const head = lines.shift().split(',').map(h => h.trim());
  const col = h => head.indexOf(h);
  const need = ['Date', 'Home', 'Away'].map(col); if (need.some(i => i < 0)) throw new Error('Unexpected ClubElo header: ' + head.slice(0, 8).join('|'));
  const gd = head.map((h, i) => ({ h, i })).filter(c => /^GD/.test(c.h)).map(c => { const m = c.h.match(/^GD(<|>|=)(-?\d+)$/); if (!m) return null; const k = Number(m[2]); return { i: c.i, gd: m[1] === '<' ? k - 1 : m[1] === '>' ? k + 1 : k }; }).filter(Boolean);
  if (gd.length < 5) throw new Error('No goal-difference columns found');
  return lines.filter(Boolean).map(l => { const c = l.split(','); let home = 0, draw = 0, away = 0; for (const g of gd) { const v = Number(c[g.i]); if (!Number.isFinite(v)) continue; if (g.gd > 0) home += v; else if (g.gd === 0) draw += v; else away += v; } const t = home + draw + away; return { date: c[col('Date')], home: c[col('Home')], away: c[col('Away')], homeP: home / t, drawP: draw / t, awayP: away / t, total: t }; }).filter(r => r.total > 0.9 && r.total < 1.1);
}
async function main() {
  const now = arg('--now') ? new Date(arg('--now')) : new Date();
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
  const text = csvPath ? fs.readFileSync(csvPath, 'utf8') : await (async () => { const errs = []; for (const u of ['https://api.clubelo.com/Fixtures', 'http://api.clubelo.com/Fixtures', 'http://clubelo.com/Fixtures']) { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; PitchLab/0.14; +https://gkoromilas01.github.io/Sand-Labs-Public/)' } }); if (!r.ok) { errs.push(u + ' HTTP ' + r.status); continue; } const t = await r.text(); if (/^\s*</.test(t)) { errs.push(u + ' returned HTML'); continue; } return t; } catch (e) { errs.push(u + ' ' + e.message + (e.cause ? ' (' + (e.cause.code || e.cause.message) + ')' : '')); } } throw new Error(errs.join('; ')); })();
  const rows = parseCsv(text);
  ledger.sourceForecasts ||= [];
  const have = new Set(ledger.sourceForecasts.map(f => f.providerId + '|' + f.matchId));
  let added = 0; const skipped = [];
  for (const p of ledger.entries) {
    if (p.settled || !p.fixtureConfirmed || Date.parse(p.kickoff) <= now.getTime() + 60000 || have.has('clubelo|' + p.id)) continue;
    const day = new Date(p.kickoff).toISOString().slice(0, 10);
    const hits = rows.filter(r => (r.date === day || r.date === p.day) && sameTeam(r.home, p.home) && sameTeam(r.away, p.away));
    if (hits.length !== 1) { skipped.push(p.home + ' - ' + p.away + ' (' + hits.length + ' matches)'); continue; }
    const r = hits[0], pick = ['home', 'draw', 'away'].sort((a, b) => r[b + 'P'] - r[a + 'P'])[0];
    ledger.sourceForecasts.push({ id: 'clubelo-' + p.id, matchId: p.id, providerId: 'clubelo', providerName: 'ClubElo model', publisher: 'clubelo.com', url: 'http://clubelo.com/Fixtures', publishedAt: now.toISOString(), capturedAt: now.toISOString(), homeGoals: null, awayGoals: null, pick, homeP: +r.homeP.toFixed(4), drawP: +r.drawP.toFixed(4), awayP: +r.awayP.toFixed(4), note: 'ClubElo published fixture table fetched before kickoff: home ' + (100 * r.homeP).toFixed(0) + '% / draw ' + (100 * r.drawP).toFixed(0) + '% / away ' + (100 * r.awayP).toFixed(0) + '%. Rating-based statistical model, not a human opinion; no score is selected.' });
    added++;
  }
  if (added) { ledger.updatedAt = ledger.updatedAt; fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 1) + '\n'); }
  console.log(`ClubElo: ${rows.length} fixtures read, ${added} forecasts added, ${skipped.length} skipped.` + (skipped.length ? ' Skipped: ' + skipped.join('; ') : ''));
}
module.exports = { parseCsv, sameTeam };
if (require.main === module) main().catch(e => { console.error('ClubElo step failed (ledger unchanged):', e.message); process.exit(0); });
