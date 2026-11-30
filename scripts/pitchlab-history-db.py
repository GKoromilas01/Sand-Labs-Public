"""Rebuild the Pitch Lab history database from the canonical ledger (apps/pitchlab/daily.json).

Plain program: no network, no AI, no secrets. The ledger is the source of truth and is append-only
(guarded by scripts/pitchlab-daily.cjs), so this database is rebuilt from scratch every run and can
never drift. Tables answer: which matches were picked, what was predicted, what happened, which news
was read, how accurate each forecaster/source was, and how each paper experiment performed.
"""
import argparse, json, sqlite3, sys
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--source', default='apps/pitchlab/daily.json')
parser.add_argument('--db', default='apps/pitchlab/history/pitchlab.sqlite')
args = parser.parse_args()

data = json.loads(Path(args.source).read_text(encoding='utf-8'))
db = Path(args.db)
db.parent.mkdir(parents=True, exist_ok=True)
if db.exists():
    db.unlink()
con = sqlite3.connect(db)
con.execute('PRAGMA foreign_keys=ON')
con.executescript('''
CREATE TABLE matches(id TEXT PRIMARY KEY, day TEXT, league TEXT, home TEXT, away TEXT, kickoff TEXT,
  picked_at TEXT, fixture_source TEXT, settled INTEGER, home_goals INTEGER, away_goals INTEGER,
  outcome TEXT, result_source TEXT, result_checked_at TEXT);
CREATE TABLE forecasts(match_id TEXT REFERENCES matches(id), method TEXT, recorded_at TEXT,
  pick TEXT, home_p REAL, draw_p REAL, away_p REAL, predicted_score TEXT, detail TEXT,
  before_kickoff INTEGER, PRIMARY KEY(match_id, method));
CREATE TABLE news(match_id TEXT REFERENCES matches(id), checked_at TEXT, headline TEXT, description TEXT,
  published TEXT, url TEXT, caution INTEGER, method TEXT);
CREATE TABLE news_checks(match_id TEXT PRIMARY KEY REFERENCES matches(id), checked_at TEXT, articles INTEGER,
  caution INTEGER, probabilities_adjusted INTEGER, prediction_use TEXT);
CREATE TABLE odds(match_id TEXT REFERENCES matches(id), observed_at TEXT, provider TEXT,
  home_odds REAL, draw_odds REAL, away_odds REAL, source TEXT);
CREATE TABLE source_forecasts(id TEXT PRIMARY KEY, match_id TEXT, provider TEXT, publisher TEXT, url TEXT,
  published_at TEXT, captured_at TEXT, pick TEXT, home_goals INTEGER, away_goals INTEGER);
CREATE TABLE evaluations(match_id TEXT REFERENCES matches(id), forecaster TEXT, kind TEXT, pick TEXT,
  actual TEXT, correct_outcome INTEGER, exact_score INTEGER, before_kickoff INTEGER,
  PRIMARY KEY(match_id, forecaster));
CREATE TABLE paper_tickets(id TEXT PRIMARY KEY, label TEXT, day TEXT, recorded_at TEXT, budget REAL, status TEXT, net REAL);
CREATE TABLE paper_bets(ticket_id TEXT REFERENCES paper_tickets(id), match_id TEXT, pick TEXT, stake REAL,
  decimal_odds REAL, provider TEXT, observed_at TEXT, estimated_edge REAL, status TEXT, payout REAL);
CREATE TABLE runs(ledger_updated_at TEXT, automation TEXT, matches INTEGER, settled INTEGER);
CREATE VIEW forecaster_accuracy AS
  SELECT forecaster, kind, COUNT(*) AS completed, SUM(correct_outcome) AS correct, ROUND(100.0*SUM(correct_outcome)/COUNT(*),1) AS outcome_pct,
         SUM(exact_score) AS exact_scores
  FROM evaluations WHERE before_kickoff=1 GROUP BY forecaster, kind;
''')

def outcome_of(hg, ag):
    return 'home' if hg > ag else 'away' if hg < ag else 'draw'

def argmax(h, d, a):
    return max((('home', h), ('draw', d), ('away', a)), key=lambda kv: kv[1])[0]

def before(recorded, kickoff):
    return int(bool(recorded and kickoff and recorded < kickoff))

for e in data['entries']:
    settled = int(bool(e.get('settled')))
    hg, ag = (e.get('hg'), e.get('ag')) if settled else (None, None)
    actual = outcome_of(hg, ag) if settled else None
    con.execute('INSERT INTO matches VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)', (e['id'], e.get('day'), e['league'], e['home'], e['away'], e['kickoff'],
        e.get('recordedAt'), e.get('fixtureSource'), settled, hg, ag, actual, e.get('resultSource'), e.get('resultCheckedAt')))
    entries = []
    entries.append(('baseline', 'model', e['recordedAt'], argmax(e['homeP'], e['drawP'], e['awayP']), e['homeP'], e['drawP'], e['awayP'], None, e.get('model')))
    r = e.get('researchForecast')
    if r:
        entries.append(('research', 'human-research', r.get('recordedAt'), r.get('pick'), None, None, None, None, r.get('reason')))
    a = e.get('algorithmForecast')
    if a:
        entries.append(('poisson', 'model', a.get('recordedAt'), argmax(a['homeP'], a['drawP'], a['awayP']), a['homeP'], a['drawP'], a['awayP'], a.get('mostLikelyScore'), a.get('method')))
    for method, kind, rec, pick, h, d, aw, score, detail in entries:
        b = before(rec, e['kickoff'])
        con.execute('INSERT INTO forecasts VALUES(?,?,?,?,?,?,?,?,?,?)', (e['id'], method, rec, pick, h, d, aw, score, detail, b))
        if settled and pick:
            exact = None
            if score and '–' in str(score):
                try:
                    x, y = (int(v) for v in str(score).split('–'))
                    exact = int((x, y) == (hg, ag))
                except ValueError:
                    exact = None
            con.execute('INSERT INTO evaluations VALUES(?,?,?,?,?,?,?,?)', (e['id'], method, kind, pick, actual, int(pick == actual), exact, b))
    n = e.get('latestNewsAssessment') or e.get('newsAssessment')
    if n:
        con.execute('INSERT INTO news_checks VALUES(?,?,?,?,?,?)', (e['id'], n.get('checkedAt'), len(n.get('articles', [])), int(bool(n.get('caution'))),
            int(bool(n.get('probabilitiesAdjusted'))), n.get('predictionUse')))
        for art in n.get('articles', []):
            con.execute('INSERT INTO news VALUES(?,?,?,?,?,?,?,?)', (e['id'], n.get('checkedAt'), art.get('headline'), art.get('description'), art.get('published'),
                art.get('url'), int(bool(art.get('caution'))), n.get('method')))
    for s in e.get('marketSnapshots', []):
        con.execute('INSERT INTO odds VALUES(?,?,?,?,?,?,?)', (e['id'], s.get('observedAt'), s.get('provider'), s.get('homeOdds'), s.get('drawOdds'), s.get('awayOdds'), s.get('source')))

by_id = {e['id']: e for e in data['entries']}
for s in data.get('sourceForecasts', []):
    con.execute('INSERT INTO source_forecasts VALUES(?,?,?,?,?,?,?,?,?,?)', (s['id'], s['matchId'], s.get('providerName'), s.get('publisher'), s.get('url'),
        s.get('publishedAt'), s.get('capturedAt'), s.get('pick'), s.get('homeGoals'), s.get('awayGoals')))
    m = by_id.get(s['matchId'])
    if m and m.get('settled'):
        actual = outcome_of(m['hg'], m['ag'])
        exact = int((s.get('homeGoals'), s.get('awayGoals')) == (m['hg'], m['ag'])) if s.get('homeGoals') is not None else None
        con.execute('INSERT OR IGNORE INTO evaluations VALUES(?,?,?,?,?,?,?,?)', (m['id'], 'source:' + str(s.get('providerName')), 'published-source', s.get('pick'),
            actual, int(s.get('pick') == actual), exact, before(s.get('capturedAt'), m['kickoff'])))

tickets = [t for t in [data.get('paperTicket'), *data.get('paperExperiments', [])] if t]
seen = set()
for t in tickets:
    if t['id'] in seen:
        continue
    seen.add(t['id'])
    total_stake = payout_total = 0.0
    pending = False
    rows = []
    for b in t['bets']:
        m = by_id.get(b['matchId'])
        if not m or not m.get('settled'):
            status, payout = 'pending', None
            pending = True
        else:
            win = outcome_of(m['hg'], m['ag']) == b['pick']
            status, payout = ('won', round(b['stake'] * b['decimalOdds'], 2)) if win else ('lost', 0.0)
            payout_total += payout
        total_stake += b['stake']
        rows.append((t['id'], b['matchId'], b['pick'], b['stake'], b['decimalOdds'], b.get('provider'), b.get('observedAt'), b.get('estimatedEdge'), status, payout))
    status = 'pending' if pending else 'settled'
    net = None if pending else round(payout_total - total_stake, 2)
    con.execute('INSERT INTO paper_tickets VALUES(?,?,?,?,?,?,?)', (t['id'], t.get('label'), t.get('day'), t.get('recordedAt'), t.get('budget'), status, net))
    con.executemany('INSERT INTO paper_bets VALUES(?,?,?,?,?,?,?,?,?,?)', rows)

con.execute('INSERT INTO runs VALUES(?,?,?,?)', (data.get('updatedAt'), json.dumps(data.get('automation'), ensure_ascii=False), len(data['entries']),
    sum(1 for e in data['entries'] if e.get('settled'))))
con.commit()
for row in con.execute('SELECT forecaster, completed, correct, outcome_pct FROM forecaster_accuracy'):
    print('accuracy', row)
print('matches', con.execute('SELECT COUNT(*) FROM matches').fetchone()[0], 'news', con.execute('SELECT COUNT(*) FROM news').fetchone()[0],
      'tickets', con.execute('SELECT COUNT(*) FROM paper_tickets').fetchone()[0])
con.close()
