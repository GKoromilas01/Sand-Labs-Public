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

(async () => {
  const before = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
  const snapshot = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  // --now lets an offline test replay an older checkpoint; production uses the real clock.
  const now = arg('--now') ? new Date(arg('--now')) : new Date();
  const provider = Cache.open(snapshot, now);
  let data = await Live.refresh(before, { now, fetchJSON: provider.fetchJSON });
  data = Paper.ensureDaily(data, { now });
  data.automation = { enabled: true, mode: 'daily GitHub Actions run, plain program, no AI', lastRunAt: now.toISOString(), note: 'Page still refreshes on open/Refresh; the daily run keeps the shared ledger and database current when nobody opens the page.' };
  guard(before, data);
  Ledger.validate(JSON.parse(JSON.stringify(data)));
  const changed = !same(strip(before), strip(data)) || before.automation?.enabled !== true;
  if (!changed) { console.log('No ledger change; nothing written.'); return; }
  data.updatedAt = now.toISOString();
  fs.writeFileSync(outPath, JSON.stringify(data, null, 1) + '\n');
  const settled = data.entries.filter(e => e.settled).length;
  console.log(`Ledger written: ${data.entries.length} matches (${data.entries.length - before.entries.length} new), ${settled} settled.`);
})().catch(error => { console.error('Daily run failed:', error.message); process.exit(1); });
