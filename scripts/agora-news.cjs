// Agora news snapshot: reads BBC News topic RSS feeds (no AI) and writes apps/isegoria/news.json.
// The topic of each story comes from the feed it was found in, not from guessing words in the title.
const fs = require('fs');
const FEEDS = [
  ['Politics', 'politics'], ['Economics', 'business'], ['Technology', 'technology'],
  ['Environment', 'science_and_environment'], ['Culture', 'entertainment_and_arts'],
  ['Society', 'health'], ['Society', 'education'], ['General', 'world']
];
const PER_TOPIC = 6;
const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").trim();
(async () => {
  const seen = new Set(), stories = [], counts = {};
  for (const [topic, path] of FEEDS) {
    try {
      const r = await fetch(`https://feeds.bbci.co.uk/news/${path}/rss.xml`, { headers: { 'user-agent': 'SandLabsAgora/1.0 (headline links only)' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const xml = await r.text();
      for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
        const get = t => { const x = m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return x ? decode(x[1]) : ''; };
        const link = get('link').split('?')[0].replace('://www.bbc.co.uk/', '://www.bbc.com/');
        const mm = link.match(/^https:\/\/www\.bbc\.com\/news\/articles\/([a-zA-Z0-9]+)$/);
        const title = get('title');
        if (!mm || !title || seen.has(mm[1]) || (counts[topic] || 0) >= PER_TOPIC) continue;
        const d = Date.parse(get('pubDate'));
        seen.add(mm[1]); counts[topic] = (counts[topic] || 0) + 1;
        stories.push({ id: mm[1], title, url: link, source: 'BBC News', topic, publishedAt: Number.isFinite(d) ? new Date(d).toISOString() : null });
      }
    } catch (e) { console.log('feed failed', path, e.message); }
  }
  console.log('stories', stories.length, counts);
  if (stories.length < 12) { console.log('too few stories, keeping the old snapshot'); process.exit(0); }
  fs.writeFileSync('apps/isegoria/news.json', JSON.stringify({
    schema: 2, sourceUrl: 'https://www.bbc.com/news', capturedAt: new Date().toISOString(),
    scope: 'Headline links from BBC News topic feeds. Topics come from the feed; publication times come from the feed.', stories
  }, null, 2) + '\n');
})();
