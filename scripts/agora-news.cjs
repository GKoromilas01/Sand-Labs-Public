// Agora news snapshot (no AI): reads public RSS feeds and writes apps/isegoria/news.json.
// Only headline, link, source name and publication time are kept; the reader opens the original article.
// The topic comes from the feed it was found in. A feed that fails is skipped and reported in "sources".
const fs = require('fs'), crypto = require('crypto');
const F = (source, topic, url, max = 3) => ({ source, topic, url, max });
const FEEDS = [
  F('BBC News', 'Politics', 'https://feeds.bbci.co.uk/news/politics/rss.xml', 4), F('BBC News', 'Economics', 'https://feeds.bbci.co.uk/news/business/rss.xml', 4),
  F('BBC News', 'Technology', 'https://feeds.bbci.co.uk/news/technology/rss.xml', 3), F('BBC News', 'Environment', 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', 3),
  F('BBC News', 'Culture', 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', 3), F('BBC News', 'Society', 'https://feeds.bbci.co.uk/news/health/rss.xml', 3),
  F('BBC News', 'Society', 'https://feeds.bbci.co.uk/news/education/rss.xml', 2), F('BBC News', 'General', 'https://feeds.bbci.co.uk/news/world/rss.xml', 4),
  F('The Guardian', 'Politics', 'https://www.theguardian.com/us-news/us-politics/rss'), F('The Guardian', 'Politics', 'https://www.theguardian.com/politics/rss'), F('The Guardian', 'Economics', 'https://www.theguardian.com/business/rss'),
  F('The Guardian', 'Technology', 'https://www.theguardian.com/technology/rss'), F('The Guardian', 'Environment', 'https://www.theguardian.com/environment/rss'),
  F('The Guardian', 'Culture', 'https://www.theguardian.com/culture/rss'), F('The Guardian', 'Society', 'https://www.theguardian.com/society/rss'),
  F('The Guardian', 'General', 'https://www.theguardian.com/world/rss'),
  F('NPR', 'Politics', 'https://feeds.npr.org/1014/rss.xml'), F('NPR', 'Economics', 'https://feeds.npr.org/1006/rss.xml'),
  F('NPR', 'Technology', 'https://feeds.npr.org/1019/rss.xml'), F('NPR', 'Culture', 'https://feeds.npr.org/1008/rss.xml'),
  F('NPR', 'Society', 'https://feeds.npr.org/1128/rss.xml'), F('NPR', 'General', 'https://feeds.npr.org/1004/rss.xml'),
  F('Al Jazeera', 'General', 'https://www.aljazeera.com/xml/rss/all.xml'),
  F('Fox News', 'Politics', 'https://moxie.foxnews.com/google-publisher/politics.xml'), F('Fox News', 'General', 'https://moxie.foxnews.com/google-publisher/latest.xml'),
  F('Fox News', 'Technology', 'https://moxie.foxnews.com/google-publisher/tech.xml'),
  F('National Review', 'Politics', 'https://www.nationalreview.com/feed/'),
  F('WIRED', 'Technology', 'https://www.wired.com/feed/rss'), F('Ars Technica', 'Technology', 'https://feeds.arstechnica.com/arstechnica/index'),
  F('WIRED', 'Environment', 'https://www.wired.com/feed/category/science/latest/rss'),
  F('Efsyn', 'Politics', 'https://www.efsyn.gr/rss.xml'), F('Protothema', 'General', 'https://www.protothema.gr/rss/'),
  F('Kathimerini', 'General', 'https://www.kathimerini.gr/infeeds/rss/politics.xml'),
  F('New York Times', 'Politics', 'https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml'), F('New York Times', 'Economics', 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml'),
  F('New York Times', 'Technology', 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml'), F('New York Times', 'Environment', 'https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml'),
  F('New York Times', 'Culture', 'https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml'), F('New York Times', 'Society', 'https://rss.nytimes.com/services/xml/rss/nyt/Health.xml'),
  F('New York Times', 'General', 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml'),
  F('Washington Post', 'Politics', 'https://feeds.washingtonpost.com/rss/politics'), F('Washington Post', 'General', 'https://feeds.washingtonpost.com/rss/world'),
  F('Wall Street Journal', 'Economics', 'https://feeds.a.dj.com/rss/WSJcomUSBusiness.xml'), F('Wall Street Journal', 'General', 'https://feeds.a.dj.com/rss/RSSWorldNews.xml'),
  F('Politico', 'Politics', 'https://rss.politico.com/politics-news.xml'), F('The Hill', 'Politics', 'https://thehill.com/homenews/feed/'),
  F('The Atlantic', 'General', 'https://www.theatlantic.com/feed/all/'), F('Reason', 'Politics', 'https://reason.com/feed/'),
  F('The Intercept', 'Politics', 'https://theintercept.com/feed/?rss'), F('Jacobin', 'Politics', 'https://jacobin.com/feed'),
  F('Washington Examiner', 'Politics', 'https://www.washingtonexaminer.com/feed'), F('New York Post', 'General', 'https://nypost.com/feed/'),
  F('The Economist', 'Economics', 'https://www.economist.com/finance-and-economics/rss.xml'),
  F('VICE', 'Culture', 'https://www.vice.com/en/rss'), F('VICE', 'Society', 'https://www.vice.com/en/rss/topic/news'),
  F('The Verge', 'Technology', 'https://www.theverge.com/rss/index.xml'), F('TechCrunch', 'Technology', 'https://techcrunch.com/feed/'),
  F('LiFO', 'Culture', 'https://www.lifo.gr/rss.xml'), F('LiFO', 'Society', 'https://www.lifo.gr/feed'),
  F('The Press Project', 'Politics', 'https://thepressproject.gr/feed/'), F('Inside Story', 'Politics', 'https://insidestory.gr/rss.xml'),
  F('Documento', 'Politics', 'https://www.documentonews.gr/rss.xml'), F('Athens Voice', 'Culture', 'https://www.athensvoice.gr/feed/'),
  F('iefimerida', 'General', 'https://www.iefimerida.gr/rss.xml'), F('Ta Nea', 'General', 'https://www.tanea.gr/feed/'),
  F('Naftemporiki', 'Economics', 'https://www.naftemporiki.gr/feed/')
];
const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim();
const HOSTS = new Set(['www.theguardian.com', 'www.npr.org', 'www.aljazeera.com', 'www.foxnews.com', 'www.nationalreview.com', 'www.wired.com', 'arstechnica.com', 'www.efsyn.gr', 'www.protothema.gr', 'www.kathimerini.gr','www.nytimes.com','www.washingtonpost.com','www.wsj.com','www.politico.com','thehill.com','www.theatlantic.com','reason.com','theintercept.com','jacobin.com','www.washingtonexaminer.com','nypost.com','www.economist.com','www.vice.com','www.theverge.com','techcrunch.com','www.lifo.gr','www.thepressproject.gr','thepressproject.gr','www.insidestory.gr','insidestory.gr','www.documentonews.gr','www.athensvoice.gr','www.iefimerida.gr','www.tanea.gr']);
(async () => {
  const seen = new Set(), stories = [], report = {};
  for (const f of FEEDS) {
    let n = 0;
    try {
      const r = await fetch(f.url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; SandLabsAgora/1.0; headline links only)' }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const xml = await r.text();
      for (const m of xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)) {
        if (n >= f.max) break;
        const get = t => { const x = m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return x ? decode(x[1]) : ''; };
        let link = get('link').split('?')[0].replace('://www.bbc.co.uk/', '://www.bbc.com/');
        let u; try { u = new URL(link); } catch (_) { continue; }
        const ok = f.source === 'BBC News' ? (u.hostname === 'www.bbc.com' && /^\/news\/articles\/[a-zA-Z0-9]+$/.test(u.pathname)) : (HOSTS.has(u.hostname) && u.pathname.length > 1);
        const title = get('title');
        if (!ok || !title || title.length > 300 || seen.has(link)) continue;
        const d = Date.parse(get('pubDate') || get('dc:date'));
        seen.add(link); n++;
        const id = f.source === 'BBC News' ? u.pathname.split('/').pop() : crypto.createHash('sha1').update(link).digest('hex').slice(0, 16);
        stories.push({ id, title, url: link, source: f.source, topic: f.topic, publishedAt: Number.isFinite(d) ? new Date(d).toISOString() : null });
      }
      report[f.source + ' / ' + f.topic] = n;
    } catch (e) { report[f.source + ' / ' + f.topic] = 'failed: ' + e.message; }
  }
  console.log(JSON.stringify(report, null, 1));
  if (stories.length < 20) { console.log('too few stories, keeping the old snapshot'); process.exit(0); }
  stories.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  fs.writeFileSync('apps/isegoria/news.json', JSON.stringify({
    schema: 3, sourceUrl: 'https://www.bbc.com/news', capturedAt: new Date().toISOString(),
    scope: 'Headline links from several news outlets with different editorial lines. Topic comes from the feed; times come from the feed. Open the original article for context.',
    feedReport: report, stories
  }, null, 1) + '\n');
})();
