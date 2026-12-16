import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sameAs = [
  'https://github.com/JonTelep',
  'https://x.com/telep_io',
  'https://www.linkedin.com/in/jonathan-telep-576750115/',
  'https://telep.io',
  'https://bark.telep.io',
  'https://sumvid.app',
  'https://minesswept.com',
];

test('llms.txt is a short markdown index, not HTML', async () => {
  const text = await readFile('llms.txt', 'utf8');
  assert.match(text, /^# Jonathan Telep\n/);
  assert.match(text, /^> Senior Software Engineer at Red Hat/m);
  assert.match(text, /\[Full hireable profile\]\(https:\/\/jonathantelep\.com\/llms-full\.txt\)/);
  assert.match(text, /\[Resume\]\(https:\/\/jonathantelep\.com\/resume\.md\)/);
  assert.match(text, /\[About\]\(https:\/\/jonathantelep\.com\/about\.md\)/);
  assert.match(text, /\[Telep IO llms\.txt\]\(https:\/\/telep\.io\/llms\.txt\)/);
  assert.match(text, /\[telep\.tools llms\.txt\]\(https:\/\/telep\.tools\/llms\.txt\)/);
  assert.match(text, /\[Request time\]\(https:\/\/jonathantelep\.com\/request\)/);
  assert.doesNotMatch(text, /<!DOCTYPE html>/i);
});

test('llms-full.txt is a hireable markdown profile', async () => {
  const text = await readFile('llms-full.txt', 'utf8');
  assert.match(text, /^# Jonathan Telep/);
  assert.match(text, /Cleveland, Ohio/);
  assert.match(text, /Telep IO/);
  assert.match(text, /sumvid/);
  assert.match(text, /telep\.tools/);
  assert.match(text, /https:\/\/jonathantelep\.com\/request/);
  assert.match(text, /https:\/\/telep\.io\/contact/);
  assert.match(text, /https:\/\/github\.com\/JonTelep/);
  assert.match(text, /https:\/\/www\.linkedin\.com\/in\/jonathan-telep-576750115\//);
  assert.match(text, /https:\/\/telep\.io\/llms\.txt/);
  assert.match(text, /https:\/\/jonathantelep\.com\/resume\.md/);
  assert.match(text, /https:\/\/alpha11veterans\.org/);
  assert.match(text, /https:\/\/telepremodeling\.com/);
  assert.doesNotMatch(text, /wikidata\.org/i);
});

test('about.md is a plain profile', async () => {
  const text = await readFile('about.md', 'utf8');
  assert.match(text, /^# Jonathan Telep\n/);
  assert.match(text, /Cleveland, Ohio/);
  assert.match(text, /https:\/\/jonathantelep\.com\/request/);
  assert.match(text, /https:\/\/telep\.io\/contact/);
  assert.match(text, /https:\/\/jonathantelep\.com\/resume\.md/);
  assert.match(text, /Red Hat/);
  assert.match(text, /alpha11veterans\.org/);
  assert.match(text, /telepremodeling\.com/);
});

test('resume.md frames Red Hat as day job and Telep IO as side studio', async () => {
  const text = await readFile('resume.md', 'utf8');
  assert.match(text, /^# Jonathan Telep\n/);
  assert.match(text, /Senior Software Engineer/);
  assert.match(text, /Red Hat/);
  assert.match(text, /side studio/i);
  assert.match(text, /Infoverity/);
  assert.match(text, /The Provato Group/);
  assert.match(text, /jon@telep\.io/);
  assert.match(text, /https:\/\/www\.linkedin\.com\/in\/jonathan-telep-576750115\//);
  assert.match(text, /https:\/\/jonathantelep\.com\/request/);
  assert.match(text, /Ohio University/);
  assert.doesNotMatch(text, /Huron/i);
  assert.doesNotMatch(text, /Andrew Mitchell/i);
  assert.doesNotMatch(text, /open to work/i);
  assert.doesNotMatch(text, /Stripe/i);
  assert.match(text, /Services \/ sites for others/);
  assert.match(text, /https:\/\/alpha11veterans\.org/);
  assert.match(text, /https:\/\/telepremodeling\.com/);
  assert.doesNotMatch(text, /MRR|ARR|\$\d/i);
  const dayJob = text.indexOf('### Red Hat');
  const side = text.indexOf('## Side studio');
  assert.ok(dayJob >= 0 && side > dayJob);
});

test('robots.txt allows AI crawlers used for search and RAG', async () => {
  const text = await readFile('robots.txt', 'utf8');
  assert.match(text, /User-agent: \*\nAllow: \//);
  for (const bot of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot']) {
    const block = text.split(`User-agent: ${bot}`)[1];
    assert.ok(block, bot);
    assert.match(block, /^\nAllow: \//);
    assert.doesNotMatch(block.split('User-agent:')[0], /Disallow: \//);
  }
  assert.match(text, /Cloudflare/);
});

test('homepage JSON-LD is a Person + Organization graph', async () => {
  const html = await readFile('index.html', 'utf8');
  const match = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)<\/script>/);
  assert.ok(match, 'JSON-LD script');
  const data = JSON.parse(match[1]);
  assert.equal(data['@context'], 'https://schema.org');
  const nodes = data['@graph'];
  assert.ok(Array.isArray(nodes));
  const person = nodes.find((node) => node['@type'] === 'Person');
  const telep = nodes.find((node) => node['@type'] === 'Organization' && node.name === 'Telep IO');
  const redHat = nodes.find((node) => node['@type'] === 'Organization' && node.name === 'Red Hat');
  assert.ok(person, 'Person');
  assert.ok(telep, 'Telep IO');
  assert.ok(redHat, 'Red Hat');
  assert.equal(person.name, 'Jonathan Telep');
  assert.equal(person.jobTitle, 'Senior Software Engineer');
  assert.equal(person.address.addressLocality, 'Cleveland');
  assert.equal(person.address.addressRegion, 'Ohio');
  assert.equal(person.contactPoint.url, 'https://jonathantelep.com/request');
  assert.equal(person.worksFor['@id'], redHat['@id']);
  assert.equal(person.founder['@id'], telep['@id']);
  assert.equal(telep.url, 'https://telep.io');
  for (const url of sameAs) assert.ok(person.sameAs.includes(url), url);
  assert.doesNotMatch(match[1], /telep\.tools/);
  const serialized = JSON.stringify(data).toLowerCase();
  assert.doesNotMatch(serialized, /wikidata/);
  assert.doesNotMatch(serialized, /telep\.tools/);
  assert.ok(person.knowsAbout.length >= 8);
  assert.match(html, /rel="describedby" href="https:\/\/jonathantelep\.com\/llms\.txt"/);
  assert.match(html, /<h1 class="name">Jonathan Telep<\/h1>/);
  assert.match(html, /I make things for the internet\./);
  assert.match(html, /src="public\/shelf\/jon-color\.jpg"/);
  assert.doesNotMatch(html, /grayscale\s*\(/);
  assert.doesNotMatch(html, /<form id="request-form"/);
  assert.doesNotMatch(html, /\u2013|\u2014|&ndash;|&mdash;/);
  assert.doesNotMatch(html, /Let's Talk Statistics|Wat Shall I Eat|letstalkstatistics|watshallieat/);
  const pieces = [...html.matchAll(/<a class="visit"[^>]*href="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(pieces, [
    'https://dedi.run',
    'https://thepriceofkings.com',
    'https://starterloot.com',
    'https://sumvid.app',
    'https://bloomer.news',
    'https://telep.io',
    'https://news.telep.io',
    'https://minesswept.com',
    'https://openmedina.org',
    'https://publaish.com',
    'https://tariffrefundready.com',
    'https://agenticcommercecheck.com',
    'https://aichatbotlaws.com',
    'https://easydataquality.com',
    'https://publaish.com/refunds',
    'https://github.com/JonTelep/jclip',
    'https://github.com/JonTelep/unplayer',
    'https://github.com/JonTelep/jsonify',
    'https://github.com/JonTelep/csvify',
    'https://github.com/Telep-IO/seploy',
    'https://github.com/JonTelep/claude-code-visualizer',
    'https://github.com/JonTelep/local-library',
    'https://github.com/Telep-IO/obsidian-claude-context-syncer',
    'https://github.com/JonTelep/visualize-postgres',
    'https://github.com/Telep-IO/oposse',
    'https://github.com/Telep-IO/omusey',
    'https://github.com/Telep-IO/odotsy',
  ]);
  assert.ok(html.includes('>Visit</'));
  const objects = [...html.matchAll(/<a class="object" href="([^"]+)" target="_blank" rel="noopener noreferrer" aria-label="Visit ([^"]+)"/g)];
  assert.deepEqual(objects.map((item) => item[1]), pieces);
  assert.ok(objects.every((item) => item[2].length > 0));
  assert.doesNotMatch(html, /class="hit"|aria-expanded/);
  // Desk homepage: every object is an inline SVG glyph, one per piece.
  assert.equal([...html.matchAll(/<span class="figurine"><svg class="glyph"/g)].length, 27);
  assert.match(html, /href="https:\/\/www\.youtube\.com\/@telep-knows"/);
  assert.doesNotMatch(html, /#music|class="music-link"/);
  const css = await readFile('shelf.css', 'utf8');
  assert.doesNotMatch(css, /\.portrait[^{]*\{[^}]*filter\s*:/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.object:focus-visible/);
  const shelf = await readFile('js/shelf.js', 'utf8');
  assert.match(shelf, /pageshow/);
  assert.match(shelf, /visibilitychange/);
  assert.match(shelf, /pagehide/);
  assert.match(shelf, /Escape/);
  assert.match(shelf, /closest\('\.piece'\)/);
});

test('nginx serves crawler files as text/plain without SPA fallback', async () => {
  const conf = await readFile('nginx.conf.template', 'utf8');
  assert.match(conf, /llms\\\.txt\|llms-full\\\.txt\|robots\\\.txt\|about\\\.md\|resume\\\.md/);
  assert.match(conf, /location = \/sitemap\.xml/);
  assert.match(conf, /default_type application\/xml;/);
  assert.match(conf, /default_type text\/plain;/);
  assert.match(conf, /try_files \$uri =404;/);
  assert.match(conf, /location = \/request/);
  assert.match(conf, /try_files \/request\.html =404;/);
  assert.match(conf, /location = \/api\/request/);
  assert.match(conf, /proxy_pass http:\/\/127\.0\.0\.1:6006\/api\/request/);
  assert.match(conf, /location = \/api\/request\/health/);
  assert.match(conf, /proxy_pass http:\/\/127\.0\.0\.1:6006\/health/);
  assert.match(conf, /error_page 502 503 504 = @inquiry_unavailable/);
  assert.match(conf, /return 500 '\{"error":"failed to send message"\}'/);
});
