// The secret scan that every publish needs: node scripts/secret-scan.mjs <folder> [<folder> ...]
// Exit 0 only when the scan worked and found nothing. A missing tool, an error, or a planted secret that is not found
// is a failure, like a secret: publish-pages.sh then publishes nothing.
// Two parts: TruffleHog (offline: nothing found is sent anywhere), and the rules below for tokens, keys, .env files,
// the home folder of this machine, and e-mail addresses other than the project's.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, lstatSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';

const SKIP_DIRS = new Set(['.git', 'node_modules']);
const ALLOWED_MAIL = [/^meemlang@outlook\.sa$/i, /@users\.noreply\.github\.com$/i, /^noreply@anthropic\.com$/i, /@example\.(com|org)$/i, /^git@github\.com$/i];
// Third-party code with the addresses of its own authors (the translators of Pagefind), public in its package.
const THIRD_PARTY = /(^|\/)(pagefind\/.*\.js|_astro\/ui-core[^/]*\.js)$/;
const RULES = [
  ['token', /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-[A-Za-z0-9_-]{24,}|xox[abprs]-[A-Za-z0-9-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|npm_[A-Za-z0-9]{36})/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['home folder', new RegExp(homedir().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b')],
];
const MAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const ASSET = /\.(webp|png|svg|avif|jpe?g|js|css|woff2?)$/i;

const fail = (m) => { console.error(`[secret-scan] FAILED: ${m}`); process.exit(1); };

function rules(dir) {
  const found = [];
  let files = 0;
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = path.join(d, f);
      const st = lstatSync(p);
      if (st.isDirectory()) { if (!SKIP_DIRS.has(f)) walk(p); continue; }
      if (!st.isFile()) continue;
      files++;
      const rel = path.relative(dir, p);
      if (/^\.env(\.|$)/.test(f) && f !== '.env.example') { found.push(`${rel}: an .env file`); continue; }
      const text = readFileSync(p, 'latin1');
      for (const [name, re] of RULES) if (re.test(text)) found.push(`${rel}: ${name}`);
      if (text.includes('\0') || THIRD_PARTY.test(rel)) continue;
      for (const [m] of text.matchAll(MAIL)) if (!ASSET.test(m) && !ALLOWED_MAIL.some((a) => a.test(m))) found.push(`${rel}: an e-mail address`);
    }
  };
  walk(dir);
  return { files, found: [...new Set(found)] };
}

function trufflehog(dir) {
  const r = spawnSync('trufflehog', ['filesystem', dir, '--no-verification', '--no-update', '--json', '--concurrency=1'], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 300_000 });
  if (r.error) fail(`trufflehog did not run: ${r.error.message}`);
  if (r.status !== 0) fail(`trufflehog ended with code ${r.status}: ${r.stderr.slice(-400)}`);
  // The secret itself is never printed.
  return r.stdout.split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l)).filter((j) => j.DetectorName)
    .map((j) => `${path.relative(dir, j.SourceMetadata?.Data?.Filesystem?.file ?? '?')}: ${j.DetectorName}`)
    .filter((s) => !/^(\.git|node_modules)\//.test(s));
}

const dirs = process.argv.slice(2);
if (!dirs.length) fail('no folder was given');

// Does the scan work? Both parts must find secrets planted now (made up here, and written in no file of the site).
const plant = mkdtempSync(path.join(tmpdir(), 'secret-scan-'));
process.on('exit', () => rmSync(plant, { recursive: true, force: true })); // also when fail() ends the script
{
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const random = (n) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
  writeFileSync(path.join(plant, 'a.txt'), `token = "${'gh' + 'p_'}${random(36)}"\n`);
  writeFileSync(path.join(plant, 'b.txt'), `mail: someone@${'gmail'}.com\n`);
  const own = rules(plant).found.length;
  const hog = trufflehog(plant).length;
  if (own !== 2 || hog < 1) fail(`the scan missed a planted secret (rules ${own} of 2, trufflehog ${hog} of 1)`);
}

let bad = 0;
for (const d of dirs) {
  const dir = path.resolve(d);
  const { files, found } = rules(dir);
  if (!files) fail(`no files in ${d}`);
  const all = [...found, ...trufflehog(dir)];
  bad += all.length;
  for (const f of all) console.error(`  ✗ ${f}`);
  console.log(`[secret-scan] ${d}: ${files} files, ${all.length} found.`);
}
if (bad) fail(`${bad} found; nothing may be published`);
console.log('[secret-scan] OK: the planted secrets were found, and nothing else.');
