// Daily Pitch Lab run. Plain program: NO AI calls, no credits, no secrets.
// Reads the provider checkpoint written just before by pitchlab-provider-cache.cjs, then runs the
// same refresh + daily paper-ticket logic the page uses and writes the canonical ledger.
// Safety: never drops a record, never rewrites a frozen forecast, never changes a settled score.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const arg = (name, fallback) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : fallback; };
const ledgerPath = path.resolve(arg('--ledger', path.join(root, 'apps/pitchlab/daily.json')));
const cachePath = path.resolve(arg('--cache', path.join(root, 'apps/pitchlab/provider-cache.json')));
const outPath = path.resolve(arg('--out', ledgerPath));
require(path.join(root, 'apps/pitchlab/poisson.js'));
const Live = require(path.join(root, 'apps/pitchlab/live.js'));
const Paper = require(path.join(root, 'apps/pitchlab/paper.js'));
const Cache = require(path.join(root, 'apps/pitchlab/provider-cache.js'));
const Ledger = require(path.join(root, 'apps/pitchlab/ledger.js'));

const FROZEN = ['recordedAt', 'homeP', 'drawP', 'awayP', 'model', 'researchForecast', 'algorithmForecast', 'kickoff', 'home', 'away', 'league'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const strip = d => { const c = JSON.parse(JSON.stringify(d)); delete c.updatedAt; delete c.liveRefresh; return c; };

function guard(before, after) {
  const byId = new Map(after.entries.map(e => [e.id, e]));
  for (const old of before.entries) {
    const now = byId.get(old.id);
    if (!now) throw new Error('Refusing to drop record ' + old.id);
    for (const k of FROZEN) if (k in old && !same(old[k], now[k])) throw new Error('Refusing to rewrite frozen field ' + k + ' of ' + old.id);
    if (old.settled && (!now.settled || old.hg !== now.hg || old.ag !== now.ag)) throw new Error('Refusing to change settled result of ' + old.id);
  }
  const tickets = d => [d.paperTicket, ...(d.paperExperiments || [])].filter(Boolean);
  const newTickets = new Map(tickets(after).map(t => [t.id, t]));
  for (const t of tickets(before)) if (!newTickets.has(t.id) || !same(t.bets, newTickets.get(t.id).bets)) throw new Error('Refusing to alter paper ticket ' + t.id);
}

// Daily selection happens at the first run after 07:00 Athens time (GitHub often delays or skips scheduled runs, so waiting for 12:00 lost most of the day's matches). Hourly runs in between only check results for matches already recorded.
const athens = d => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }; };
function phaseFor(before, now, forced) {
  if (forced) return forced;
  const t = athens(now);
  return t.hour >= 7 && before.automation?.lastSelectDay !== t.day ? 'select' : 'results';
}

async function main() {
  const before = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
  const snapshot = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  // --now lets an offline test replay an older checkpoint; production uses the real clock.
  const now = arg('--now') ? new Date(arg('--now')) : new Date();
  const provider = Cache.open(snapshot, now);
  const phase = phaseFor(before, now, arg('--phase'));
  const day = athens(now).day;
  let data = await Live.refresh(before, { now, fetchJSON: provider.fetchJSON });
  if (phase === 'select') data = Paper.ensureDaily(data, { now });
  else { // results-only: keep what was already recorded, add nothing new
    const known = new Set(before.entries.map(e => e.id));
    data.entries = data.entries.filter(e => known.has(e.id));
    data.paperTicket = before.paperTicket; data.paperExperiments = before.paperExperiments; data.paperDayStatus = before.paperDayStatus;
  }
  data.automation = { enabled: true, mode: 'GitHub Actions, plain program, no AI', selectTime: 'first run after 07:00 Europe/Athens', lastRunAt: now.toISOString(), lastPhase: phase,
    lastSelectDay: phase === 'select' ? day : before.automation?.lastSelectDay || null,
    note: 'At the first run after 07:00 Athens time each day the matches covered that day are selected, predictions are frozen and the daily paper ticket is recorded. Other runs only check finished results.' };
  guard(before, data);
  Ledger.validate(JSON.parse(JSON.stringify(data)));
  const changed = !same(strip(before), strip(data)) || before.automation?.enabled !== true;
  if (!changed) { console.log('No ledger change; nothing written.'); return; }
  data.updatedAt = now.toISOString();
  fs.writeFileSync(outPath, JSON.stringify(data, null, 1) + '\n');
  const settled = data.entries.filter(e => e.settled).length;
  console.log(`Phase ${phase}. Ledger written: ${data.entries.length} matches (${data.entries.length - before.entries.length} new), ${settled} settled.`);
}
module.exports = { guard, phaseFor, athens };
if (require.main === module) main().catch(error => { console.error('Daily run failed:', error.message); process.exit(1); });
