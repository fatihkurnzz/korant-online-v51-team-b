import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { readCheckpoint, saveCheckpoint } from '../../../tools/kabul/ekran_checkpoint.mjs';
import progress from '../ilerleme.js';
import { ui } from './dalga1-akis.mjs';
import { fixture } from './dalga1-fikstur.mjs';

const require = createRequire(import.meta.url);
const options = parseArgs({ options: {
  tree: { type: 'string', default: '.' }, out: { type: 'string' }, browser: { type: 'string' },
  context: { type: 'string' }, state: { type: 'string' }, base: { type: 'string' },
  entry: { type: 'string', default: 'index.html' }, publication: { type: 'string' },
} }).values;
assert(options.out, '--out is required');
assert(['index.html', 'kaynak.html'].includes(options.entry));
const publication = options.publication ? resolve(options.publication) : null;
const root = resolve(publication || options.tree, 'oyun-son');
const output = resolve(options.out);
const git = (...args) => execFileSync('git', ['-C', resolve(options.tree), ...args]);
const sha = data => createHash('sha256').update(data).digest('hex');
const candidate = git('rev-parse', 'HEAD').toString().trim();
const tree = git('ls-tree', '-r', 'HEAD', '--', 'oyun-son');
const treeSha = sha(tree);
assert.equal(git('status', '--porcelain', '--', 'oyun-son').toString(), '', 'Candidate game tree must be clean');
let publicationSha = null;
if (publication) {
  const source = (await readFile(join(publication, 'SOURCE_SHA'), 'utf8')).trim();
  assert.equal(source, candidate, 'Publication does not identify this candidate');
  const manifest = await readFile(join(publication, 'PUBLICATION.sha256'));
  execFileSync('sha256sum', ['--quiet', '-c', 'PUBLICATION.sha256'], { cwd: publication });
  publicationSha = sha(manifest);
}

const files = ['dalga1.mjs', 'dalga1-akis.mjs', 'dalga1-olcum.mjs', 'dalga1-fikstur.mjs',
  '../ilerleme.js', '../../../tools/kabul/ekran_checkpoint.mjs'];
const runner = Object.fromEntries(await Promise.all(files.map(async file =>
  [file, sha(await readFile(new URL(file, import.meta.url)))])));
await mkdir(output, { recursive: true });
const { chromium } = require('playwright');
const mime = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const file = resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/' + options.entry : url.pathname));
    if (!file.startsWith(root + sep) || !(await stat(file)).isFile()) throw new Error('not a file');
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    createReadStream(file).on('error', error => res.destroy(error)).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((accept, reject) => server.once('error', reject).listen(0, '127.0.0.1', accept));
let browser;
try {
  browser = await chromium.launch({ executablePath: options.browser, headless: true,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  const metadata = { candidate, treeSha, publicationSha, runner, entry: options.entry, node: process.version,
    os: process.platform, arch: process.arch, browser: browser.version(),
    playwright: require('playwright/package.json').version, mode: 'Chromium touch emulation', deviceScaleFactor: 1, trace: 'Playwright action and network events; PNG and DOM stored separately' };
  const origin = 'http://127.0.0.1:' + server.address().port;
  const scopes = ['bag', 'anvil', 'win', 'loss', 'win-continue', 'bag-notice', 'rollback-query', 'rollback-storage'];
  if (options.state) assert(scopes.includes(options.state), 'Unknown --state');
  const cases = [];
  for (const faction of ['sancak', 'ocak']) for (const viewport of [[880, 406], [667, 375], [412, 915]]) {
    for (const language of ['tr', 'en']) for (const state of scopes) {
      const context = [faction, viewport.join('x'), language].join('-');
      if ((options.context && context !== options.context) || (options.state && state !== options.state)) continue;
      const screen = (faction === 'sancak'
        ? { bag: 'P35-009', anvil: 'P35-019', win: 'P35-089', loss: 'P35-089', 'win-continue': 'P35-089', 'bag-notice': 'P35-009' }
        : { bag: 'P35-010', anvil: 'P35-020', win: 'P35-090', loss: 'P35-090', 'win-continue': 'P35-090', 'bag-notice': 'P35-010' })[state] ?? 'P35';
      cases.push({ context, identity: { screen, faction, viewport, language, state, candidate } });
    }
  }
  assert(cases.length, 'No matching context');
  const summary = [];
  for (const { context, identity } of cases) {
    const initial = await fixture(root, identity.faction, identity.state);
    identity.inputSha = sha(JSON.stringify({ metadata, identity, initial }));
    const old = await readCheckpoint(output, identity);
    if (old) {
      const record = Object.keys(old.artifacts).find(p => p.endsWith('/measurement.json'));
      const measured = JSON.parse(await readFile(join(output, record), 'utf8'));
      summary.push({ ...identity, ok: measured.ok, failed: measured.checks.filter(c => !c.ok).map(c => c.name), record, resumed: true });
      console.log(context, identity.state, 'CHECKPOINT', measured.ok);
      continue;
    }
    const folder = join('raw', context, identity.state + '-' + randomUUID());
    await mkdir(join(output, folder), { recursive: true });
    const names = [];
    const capture = async (name, bytes) => {
      const file = join(folder, name);
      await writeFile(join(output, file), bytes, { flag: 'wx' });
      names.push(file);
    };
    const ctx = await browser.newContext({ viewport: { width: identity.viewport[0], height: identity.viewport[1] },
      deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: identity.language === 'tr' ? 'tr-TR' : 'en-US' });
    await ctx.tracing.start({ screenshots: false, snapshots: false });
    const page = await ctx.newPage();
    const tracker = progress.kur(page);
    await tracker.hazir;
    const evidence = { identity, metadata, command: ['node', ...process.argv.slice(1)], checks: [], steps: [], dom: {}, mediaEvents: [],
      errors: [], responseAssets: {}, started: new Date().toISOString(),
      capture: (name, bytes) => capture(name + '.png', bytes) };
    page.on('pageerror', err => evidence.errors.push({ type: 'js', error: err.message }));
    page.on('requestfailed', req => evidence.errors.push({ type: 'request', url: req.url(), error: req.failure()?.errorText }));
    page.on('response', res => {
      const url = new URL(res.url());
      if (res.status() >= 400) evidence.errors.push({ type: 'http', url: url.pathname, status: res.status() });
      if (res.ok() && url.protocol === "http:" && url.origin === origin) evidence.responseAssets[url.pathname] = res.status();
    });
    const devtools = await ctx.newCDPSession(page);
    devtools.on('Media.playerEventsAdded', ({ playerId, events }) => {
      evidence.mediaEvents.push({ playerId, events });
    });
    await devtools.send('Media.enable');
    const flow = ui(page, tracker, evidence, identity);
    try {
      const state = identity.state;
      await flow.enter(origin, initial, state.startsWith('rollback-') ? state.slice(9) : null);
      if (state === 'bag') await flow.bagFlow(initial.itemId);
      else if (state === 'anvil') await flow.anvilFlow(initial.itemId);
      else if (state === 'win-continue') await flow.battleFlow(true, 'continue');
      else if (state === 'bag-notice') await flow.battleFlow(true, 'bag', initial.itemId);
      else if (state === 'win' || state === 'loss') await flow.battleFlow(state === 'win');
      else await flow.rollbackFlow();
      const intro = Object.keys(evidence.responseAssets).filter(file => /^\/audio\/intro\.(ogg|mp3)$/.test(file));
      flow.check('opening-music-loaded', intro.length > 0, intro);
    } catch (error) {
      flow.check('flow', false, error.stack);
      const failure = await progress.zamanli(tracker.ekran(), 5000);
      evidence.failure = failure === progress.YANITSIZ ? 'unresponsive' : failure;
      await flow.screenshot('failure').catch(() => {});
    } finally {
      const trace = join(folder, 'trace.zip');
      await ctx.tracing.stop({ path: join(output, trace) });
      names.push(trace);
      await ctx.close();
    }
    const media = new Map();
    for (const { playerId, events } of evidence.mediaEvents) {
      if (!media.has(playerId)) media.set(playerId, []);
      for (const event of events) {
        try { media.get(playerId).push(JSON.parse(event.value)); } catch { /* CDP can report a non-JSON event. */ }
      }
    }
    const introPlayback = [...media.values()].filter(events =>
      events.some(e => /\/audio\/intro\.(ogg|mp3)$/.test(e.url || ''))
      && events.some(e => e.event === 'kPlay'));
    flow.check('opening-music-played', introPlayback.length > 0, introPlayback.length);
    const unexpected = evidence.errors.filter(r => r.error !== 'net::ERR_ABORTED');
    flow.check('browser-errors', unexpected.length === 0, unexpected);
    const assetHashes = {};
    for (const asset of Object.keys(evidence.responseAssets).sort()) {
      const url = asset === '/' ? '/' + options.entry : asset;
      const file = resolve(root, '.' + decodeURIComponent(url));
      if (file.startsWith(root + sep)) assetHashes[asset] = sha(await readFile(file));
    }
    evidence.assetHashes = assetHashes;
    evidence.ok = evidence.checks.every(c => c.ok);
    evidence.finished = new Date().toISOString();
    delete evidence.capture;
    await capture('fixture.json', JSON.stringify(initial.save, null, 2) + '\n');
    await capture('measurement.json', JSON.stringify(evidence, null, 2) + '\n');
    await saveCheckpoint(output, identity, names);
    const failed = evidence.checks.filter(c => !c.ok).map(c => c.name);
    summary.push({ ...identity, ok: evidence.ok, failed, record: join(folder, 'measurement.json'), resumed: false });
    console.log(context, identity.state, evidence.ok ? 'PASS' : 'FAIL', failed.join(','));
  }
  const rollup = { metadata, mainContexts: 12, mainMeasurements: 36, selected: cases.length,
    passed: summary.filter(c => c.ok).length, cases: summary };
  if (options.base) {
    const baseline = JSON.parse(await readFile(options.base, 'utf8'));
    const key = ({ screen, faction, language, viewport, state }) => [screen, faction, language, viewport.join('x'), state].join('/');
    const previous = new Map(baseline.cases.map(r => [key(r), r]));
    rollup.delta = { baseline: baseline.metadata.candidate, sameRunner: JSON.stringify(baseline.metadata.runner) === JSON.stringify(metadata.runner),
      cases: summary.map(r => {
        const base = previous.get(key(r));
        return { key: key(r), before: base?.ok ?? null, after: r.ok,
          newFailures: r.failed.filter(f => !base?.failed.includes(f)),
          cleared: base?.failed.filter(f => !r.failed.includes(f)) ?? [] };
      }) };
  }
  await writeFile(join(output, 'summary.json'), JSON.stringify(rollup, null, 2) + '\n');
  async function manifests(folder) {
    const entries = await readdir(folder, { withFileTypes: true });
    const files = [];
    for (const e of entries) {
      const path = join(folder, e.name);
      if (e.isDirectory()) files.push(...await manifests(path));
      else if (e.isFile() && e.name !== 'SHA256SUMS') files.push(path);
    }
    return files;
  }
  const paths = (await manifests(output)).sort();
  const manifest = await Promise.all(paths.map(async file => sha(await readFile(file)) + '  ' + relative(output, file)));
  await writeFile(join(output, 'SHA256SUMS'), manifest.join('\n') + '\n');
  process.exitCode = Number(summary.some(r => !r.ok));
} finally {
  await browser?.close();
  await new Promise(accept => server.close(accept));
}
