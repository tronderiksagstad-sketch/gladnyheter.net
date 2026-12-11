// Henter RSS fra norske medier, filtrerer ut gladnyheter med nøkkelord,
// dropper politikk og betalingsmur, og skriver data/news.json.
// Kjør:  node scripts/fetch.mjs
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { FEEDS, POSITIVE, NEGATIVE, POLITICS, CATEGORY_RULES } from './config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'GladnyheterBot/1.0 (+https://gladnyheter.net)';

const decode = (s = '') =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').trim();

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1]) : '';
};
const tags = (xml, name) =>
  [...xml.matchAll(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'gi'))].map((m) => decode(m[1]));

function parseFeed(xml, feed) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const img =
      (it.match(/<media:content[^>]*url="([^"]+)"/) || [])[1] ||
      (it.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1] || '';
    return {
      title: tag(it, 'title'),
      summary: tag(it, 'description'),
      url: tag(it, 'link'),
      image: decode(img),
      tags: [...tags(it, 'category')].flatMap((t) => t.split(',').map((x) => x.trim())).filter(Boolean),
      published: new Date(tag(it, 'pubDate') || tag(it, 'dc:date') || Date.now()).toISOString(),
      source: feed.source,
      region: feed.region || null,
    };
  });
}

const norm = (s) => ' ' + s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ') + ' ';
// Treff på ordstart, slik at «jubler» treffer «jubl», men «ap» ikke treffer «apotek».
const hit = (text, stems) => stems.filter((st) => text.includes(' ' + st));

export function score(item) {
  const text = norm(`${item.title} ${item.summary} ${item.tags.join(' ')}`);
  const pos = POSITIVE.strong.filter((w) => text.includes(' ' + w));
  const weak = POSITIVE.weak.filter((w) => text.includes(' ' + w));
  const neg = hit(text, NEGATIVE);
  const pol = POLITICS.filter((w) => text.includes(' ' + w));
  const points = pos.length * 2 + weak.length;
  return { points, strongHits: pos.length, neg, pol, matched: [...pos, ...weak] };
}

export function categorize(item) {
  if (item.region) return 'Lokalt';
  const hay = norm(`${item.url} ${item.tags.join(' ')} ${item.title}`);
  for (const [cat, words] of CATEGORY_RULES) if (words.some((w) => hay.includes(w))) return cat;
  return 'Samfunn';
}

// Betalingsmur: tegn i feeden først, deretter selve artikkelsiden (schema.org isAccessibleForFree).
const PAYWALL_HINT = /(pluss|plus\b|sumo|abonnement|premium|låst)/i;
async function isFree(item) {
  if (PAYWALL_HINT.test(item.url) || item.tags.some((t) => PAYWALL_HINT.test(t)) || /^\s*\+/.test(item.title)) return false;
  try {
    const res = await fetch(item.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return false;
    const html = await res.text();
    if (/"isAccessibleForFree"\s*:\s*(false|"False"|"false")/i.test(html)) return false;
    if (/paywall|data-premium|subscriber-only/i.test(html.slice(0, 200000)) && !/nrk\.no/.test(item.url)) return false;
    return true;
  } catch {
    return /nrk\.no/.test(item.url); // NRK er alltid gratis; andre kilder droppes hvis vi ikke får sjekket
  }
}

async function loadFeed(feed) {
  try {
    const res = await fetch(feed.url, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return parseFeed(await res.text(), feed);
  } catch (e) {
    console.warn('! feed feilet:', feed.url, e.message);
    return [];
  }
}


// ---------- Utvelgelse ----------
const AI_KEY = process.env.ANTHROPIC_API_KEY;
const AI_MODEL = process.env.AI_MODEL || 'claude-haiku-5-5';
const readJson = async (f, fallback) => { try { return JSON.parse(await readFile(path.join(root, f), 'utf8')); } catch { return fallback; } };
const urlKey = (u) => u.replace(/[?#].*$/, '');

const CATS = ['Sport', 'Kultur', 'Dyr og natur', 'Helse', 'Vitenskap', 'Mat og reise', 'Samfunn'];
async function classifyBatch(batch) {
  const list = batch.map((b, i) => `${i}. ${b.title} — ${b.summary}`.slice(0, 400)).join('\n');
  const prompt = `Du velger ut gladnyheter til en norsk nettavis som bare har gode nyheter.
Godkjenn en sak bare hvis den er tydelig positiv for vanlige folk: redninger, rekorder, gode overraskelser, solidaritet, prestasjoner, fine dyrehistorier, gode fremskritt innen helse og forskning, kultur og feiring.
Avvis alt som handler om politikk, krig, kriminalitet, ulykker, sykdom, død, økonomiske problemer, tvist, kritikk, eller som er nøytralt, tvetydig eller bare kjedelig. Når du er i tvil, avvis.
Kategorier: ${CATS.join(', ')}.
Svar kun med JSON: en liste med {"i": nummer, "glad": true|false, "kategori": "<kategori>"} for hver sak.

${list}`;
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': AI_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: 4000, messages: [{ role: 'user', content: prompt }] }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error('AI HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
  const text = (await res.json()).content?.map((c) => c.text || '').join('') || '';
  const arr = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
  return new Map(arr.map((r) => [r.i, r]));
}

const all = (await Promise.all(FEEDS.map(loadFeed))).flat();
const blocklist = (await readJson('data/blocklist.json', [])).map((s) => s.toLowerCase());
const seenStore = await readJson('data/seen.json', {});       // url -> tidspunkt vi vurderte den
const dedupe = new Set(), dedupeTitle = new Set(), pool = [];
for (const it of all) {
  const key = urlKey(it.url), tkey = it.title.toLowerCase();
  if (!it.title || !key || dedupe.has(key) || dedupeTitle.has(tkey)) continue;
  dedupe.add(key); dedupeTitle.add(tkey);
  if (blocklist.some((b) => key.toLowerCase().includes(b) || tkey.includes(b))) continue;
  pool.push(it);
}

let candidates = [];
let mode = 'nøkkelord';
let aiError = null;
if (AI_KEY) {
  mode = 'AI';
  // Hard forhåndsfilter (billig): politikk og tydelig negative saker sendes aldri til AI. Kun nye saker vurderes.
  const fresh = pool.filter((it) => !seenStore[urlKey(it.url)]).filter((it) => {
    const s = score(it);
    return s.neg.length === 0 && s.pol.length === 0;
  });
  try {
    for (let i = 0; i < fresh.length; i += 40) {
      const batch = fresh.slice(i, i + 40);
      const verdicts = await classifyBatch(batch);
      batch.forEach((it, j) => {
        seenStore[urlKey(it.url)] = new Date().toISOString();
        const v = verdicts.get(j);
        if (v?.glad === true) candidates.push({ ...it, category: it.region ? 'Lokalt' : CATS.includes(v.kategori) ? v.kategori : categorize(it), matched: ['ai'] });
      });
    }
  } catch (e) {
    console.warn('! AI feilet, bruker nøkkelord:', e.message);
    mode = 'nøkkelord (AI feilet)';
    aiError = String(e.message).slice(0, 300);
    candidates = [];
  }
}
if (!AI_KEY || mode.startsWith('nøkkelord')) {
  for (const it of pool) {
    const s = score(it);
    if (s.points >= 2 && s.neg.length === 0 && s.pol.length === 0) {
      candidates.push({ ...it, category: categorize(it), points: s.points, matched: s.matched });
    }
  }
}

const kept = [];
for (const it of candidates) if (await isFree(it)) kept.push(it);

// Arkiv: behold tidligere funn i 14 dager, så forsiden fylles opp over tid.
const prev = await readJson('data/news.json', { items: [] });
const cutoff = Date.now() - 14 * 864e5;
const known = new Set(prev.items.map((i) => urlKey(i.url)));
const byUrl = new Map();
for (const it of [...prev.items, ...kept]) {
  const k = urlKey(it.url);
  if (new Date(it.published).getTime() > cutoff && !blocklist.some((b) => k.toLowerCase().includes(b) || it.title.toLowerCase().includes(b))) byUrl.set(k, it);
}
const merged = [...byUrl.values()].sort((a, b) => b.published.localeCompare(a.published));
const fresh = kept.filter((it) => !known.has(urlKey(it.url)));

for (const [k, t] of Object.entries(seenStore)) if (new Date(t).getTime() < cutoff) delete seenStore[k];

await mkdir(path.join(root, 'data'), { recursive: true });
await writeFile(path.join(root, 'data/news.json'), JSON.stringify({ generated: new Date().toISOString(), mode, aiError, scanned: pool.length, items: merged.slice(0, 150) }, null, 1));
await writeFile(path.join(root, 'data/seen.json'), JSON.stringify(seenStore));
await writeFile(path.join(root, 'data/new-items.md'), fresh.map((i) => `- **${i.title}** (${i.region ? i.source + ' ' + i.region : i.source}, ${i.category})\n  ${i.url}`).join('\n'));
console.log(`Modus: ${mode}. Skannet ${pool.length}, ${candidates.length} treff, ${kept.length} uten betalingsmur, ${fresh.length} nye.`);
