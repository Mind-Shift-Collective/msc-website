// Tell Bing (and other IndexNow search engines) which pages changed.
// Run after a Netlify publish: `node scripts/indexnow.mjs` sends every URL in the live sitemap,
// or `node scripts/indexnow.mjs /events/ /builder-series/` sends only those paths.
// The key is public by design: it lives at /23d79c6d53c87b4eec05672a16ed36b6.txt on the site.
const HOST = 'www.mindshiftcollective.net';
const KEY = '23d79c6d53c87b4eec05672a16ed36b6';

const paths = process.argv.slice(2);
let urlList;
if (paths.length) {
  urlList = paths.map((p) => `https://${HOST}${p.startsWith('/') ? p : `/${p}`}`);
} else {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: sent ${urlList.length} URLs, status ${res.status}`);
