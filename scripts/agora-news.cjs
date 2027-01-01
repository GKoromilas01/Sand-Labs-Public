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
  F('The Guardian', 'Politics', 'https://www.theguardian.com/politics/rss'), F('The Guardian', 'Economics', 'https://www.theguardian.com/business/rss'),
  F('The Guardian', 'Technology', 'https://www.theguardian.com/technology/rss'), F('The Guardian', 'Environment', 'https://www.theguardian.com/environment/rss'),
  F('The Guardian', 'Culture', 'https://www.theguardian.com/culture/rss'), F('The Guardian', 'Society', 'https://www.theguardian.com/society/rss'),
  F('The Guardian', 'General', 'https://www.theguardian.com/world/rss'),
  F('NPR', 'Politics', 'https://feeds.npr.org/1014/rss.xml'), F('NPR', 'Economics', 'https://feeds.npr.org/1006/rss.xml'),
  F('NPR', 'Technology', 'https://feeds.npr.org/1019/rss.xml'), F('NPR', 'Culture', 'https://feeds.npr.org/1008/rss.xml'),
  F('NPR', 'Society', 'https://feeds.npr.org/1128/rss.xml'), F('NPR', 'General', 'https://feeds.npr.org/1004/rss.xml'),
  F('Al Jazeera', 'General', 'https://www.aljazeera.com/xml/rss/all.xml'),
  F('Fox News', 'Politics', 'https://moxie.foxnews.com/google-publisher/politics.xml'), F('Fox News', 'Economics', 'https://moxie.foxnews.com/google-publisher/economy.xml'),
  F('Fox News', 'Technology', 'https://moxie.foxnews.com/google-publisher/tech.xml'),
  F('National Review', 'Politics', 'https://www.nationalreview.com/feed/'),
  F('WIRED', 'Technology', 'https://www.wired.com/feed/rss'), F('Ars Technica', 'Technology', 'https://feeds.arstechnica.com/arstechnica/index'),
  F('WIRED', 'Environment', 'https://www.wired.com/feed/category/science/latest/rss'),
  F('Efsyn', 'Politics', 'https://www.efsyn.gr/rss.xml'), F('Protothema', 'General', 'https://www.protothema.gr/rss/'),
  F('Kathimerini', 'General', 'https://www.kathimerini.gr/infeeds/rss/news.xml')
];
const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim();
const HOSTS = new Set(['www.theguardian.com', 'www.npr.org', 'www.aljazeera.com', 'www.foxnews.com', 'www.nationalreview.com', 'www.wired.com', 'arstechnica.com', 'www.efsyn.gr', 'www.protothema.gr', 'www.kathimerini.gr']);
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
