/**
 * Checks that every external URL the site hardcodes still answers.
 *
 * This exists because the portfolio's weakest point is outbound trust: the
 * contact form, the Discord card and the project links all point at services
 * this repo does not control. A Formspree form can be deleted and a repo can be
 * renamed without a single line here changing, and nothing in `lint`, the build
 * or the Playwright suite would notice — they never leave the origin. Run it by
 * hand after touching a link, and let links.yml run it weekly.
 *
 * Failures are URLs that should answer but did not (4xx/5xx/network). Codes that
 * mean "a machine was not welcome" — 403, 405, 429, 999 — are reported as
 * blocked and do not fail the run, because bot-hostile CDNs are not broken
 * links. Nothing here fetches page bodies, so it stays cheap and polite.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIMEOUT_MS = 15_000;
const CONCURRENCY = 6;

// Placeholders and namespaces that are not endpoints, plus the share intents:
// they only answer correctly with query parameters, so probing the bare URL
// says nothing about whether the button works. A bare origin is skipped too: it
// is a constant that gets concatenated with a path (see src/utils/share.ts), not
// a link anyone clicks, and this site is not served from the origin root.
const SKIP = [
  /\/\/(?:www\.)?(?:w3\.org|schema\.org)\b/,
  /\bexample\.(?:com|invalid)\b/,
  /\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/|$)/,
  /\/\/(?:www\.)?(?:twitter|x)\.com\/intent\//,
  /\/\/(?:www\.)?linkedin\.com\/sharing\//,
  /formspree\.io\/f\/abcdwxyz/,
  /^https?:\/\/[^/]+$/,
  /\$\{/,
];

const BLOCKED_STATUSES = new Set([403, 405, 429, 999]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (/\.(ts|tsx|js|jsx|mjs|html|json)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const sources = [
  path.join(root, 'index.html'),
  path.join(root, 'public', 'manifest.json'),
  ...(await walk(path.join(root, 'src'))),
  // The generators hardcode the third-party URLs the generated pages print
  // (Plausible, Lanyard, Formspree, Buttondown), so they are part of the surface
  // that can rot. This script is excluded so it does not check itself.
  ...(await walk(path.join(root, 'scripts'))).filter(
    (file) => path.basename(file) !== 'check-links.mjs'
  ),
];

const found = new Map();
for (const file of sources) {
  const text = await readFile(file, 'utf8');
  for (const match of text.matchAll(/https?:\/\/[^\s"'`)<>\]]+/g)) {
    const url = match[0].replace(/[.,;:]+$/, '');
    if (SKIP.some((pattern) => pattern.test(url))) continue;
    if (!found.has(url)) found.set(url, new Set());
    found.get(url).add(path.relative(root, file));
  }
}

async function probe(url) {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      headers: { 'user-agent': 'kashcmdd-portfolio link check (+https://kashcmdd.github.io/portfolio/)' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // The body is never read: the request only needs its status line, and
    // cancelling the stream keeps a 20 MB page from being downloaded.
    await response.body?.cancel();
    return { url, status: response.status };
  } catch (error) {
    return { url, status: 0, error: error instanceof Error ? error.message : String(error) };
  }
}

const queue = [...found.keys()];
const results = [];
const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
  for (let url = queue.shift(); url !== undefined; url = queue.shift()) {
    results.push(await probe(url));
  }
});
await Promise.all(workers);

const failures = [];
const blocked = [];
for (const result of results.sort((a, b) => a.url.localeCompare(b.url))) {
  if (result.status >= 200 && result.status < 400) {
    console.log(`  ok       ${String(result.status).padEnd(3)} ${result.url}`);
  } else if (BLOCKED_STATUSES.has(result.status)) {
    blocked.push(result);
    console.log(`  blocked  ${String(result.status).padEnd(3)} ${result.url}`);
  } else {
    failures.push(result);
    const detail = result.error ?? `HTTP ${result.status}`;
    console.log(`  FAIL     ${detail.padEnd(3)} ${result.url}`);
    for (const file of found.get(result.url)) console.log(`             ${file}`);
  }
}

console.log(
  `\ncheck-links: ${results.length} URLs, ${failures.length} failing, ${blocked.length} blocked by the host`
);
process.exit(failures.length > 0 ? 1 : 0);
