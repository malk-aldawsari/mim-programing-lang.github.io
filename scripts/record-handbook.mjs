// Runs every example of the English handbook (handbook-en/) with the compiler in MEEM_BIN, the way the compiler's own
// tests/test_docs.py runs the handbook: the code in a file «example.me» in an empty temporary folder, no input, no flags.
// It rewrites the ```output / ```error block under each example with what the compiler printed, and writes
// handbook-en/examples/manifest.json. A successful example must also succeed with --strict.
//
//   MEEM_BIN=/path/to/meem node scripts/record-handbook.mjs           record
//   MEEM_BIN=/path/to/meem node scripts/record-handbook.mjs --check   only compare, change nothing (fails on a difference)
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { MEEM_BIN, meemJson, root } from './lib/meem.mjs';
import { hbDir, hbFiles, parseExamples, formatError } from './lib/handbook.mjs';

const check = process.argv.includes('--check');
const version = meemJson(['--version']);
const prefix = 'docs/handbook/';
const examples = [];
const problems = [];

function run(code, flags = []) {
  const tmp = mkdtempSync(path.join(tmpdir(), 'meem-hb-'));
  const file = path.join(tmp, 'example.me');
  writeFileSync(file, code.endsWith('\n') ? code : code + '\n');
  const env = { ...process.env };
  delete env.MEEM_PATH;
  return new Promise((resolve, reject) => {
    const child = execFile(MEEM_BIN, ['run', file, ...flags], { cwd: tmp, env, encoding: 'utf8', timeout: 300_000, maxBuffer: 64 << 20 }, (e, stdout, stderr) => {
      rmSync(tmp, { recursive: true, force: true });
      if (e && typeof e.code !== 'number') reject(e); // could not start, or was killed
      else resolve({ stdout, stderr, exit: e ? e.code : 0 });
    });
    child.stdin.on('error', () => {}); // the program ended without reading its input
    child.stdin.end();
  });
}

// Every example is a program of its own in its own folder, so they run a few at a time (three quarters of the cores).
const results = new Map();
const queue = hbFiles().flatMap((file) => parseExamples(readFileSync(path.join(hbDir, file), 'utf8')).map((e) => ({ key: `${file}#${e.n}`, code: e.code })));
const worker = async () => {
  for (let job; (job = queue.shift()); ) {
    const r = await run(job.code);
    const s = r.exit === 0 && r.stderr === '' ? await run(job.code, ['--strict']) : null;
    results.set(job.key, { r, s });
  }
};
await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() * 0.75)) }, worker));

for (const file of hbFiles()) {
  const full = path.join(hbDir, file);
  const text = readFileSync(full, 'utf8');
  const lines = text.split('\n');
  const title = (/^#\s+(.*)$/m.exec(text)?.[1] ?? file).replace(/`/g, '');
  const found = parseExamples(text);
  // from the last example to the first, so the line numbers of the earlier ones stay valid
  for (const e of [...found].reverse()) {
    const { r, s } = results.get(`${file}#${e.n}`);
    const m = { path: `${prefix}${file}#${e.n}`, title, topic: file.split('/')[0], tags: [], flags: [], ...r, version: version.version };
    if (s) {
      if (s.exit !== 0 || s.stdout !== r.stdout) problems.push(`${file}#${e.n}: fails with --strict (exit ${s.exit})`);
    }
    const kind = r.exit === 0 && r.stderr === '' ? 'output' : 'error';
    const body = kind === 'output' ? r.stdout.replace(/\n$/, '') : formatError(m).replace(/\n$/, '');
    // the block under the example: from its ``` line to the closing ```
    let j = e.start;
    while (!/^```(output|error)\s*$/.test(lines[j])) j++;
    const shown = lines.slice(j + 1, e.end).join('\n');
    if (lines[j] !== '```' + kind || shown !== body) {
      if (check) problems.push(`${file}#${e.n}: the ${lines[j].slice(3)} block does not match what the compiler prints`);
      lines.splice(j, e.end - j + 1, '```' + kind, ...(body === '' ? [] : body.split('\n')), '```');
    }
    examples.unshift(m);
  }
  if (!check) writeFileSync(full, lines.join('\n'));
}
if (!check) {
  mkdirSync(path.join(hbDir, 'examples'), { recursive: true });
  examples.sort((a, b) => a.path.localeCompare(b.path, 'en'));
  writeFileSync(
    path.join(hbDir, 'examples/manifest.json'),
    JSON.stringify({ generated_by: 'scripts/record-handbook.mjs', release: version.version, development: version.version, compiler: version.build, examples }, null, 1) + '\n',
  );
}
console.log(`[record-handbook] ${examples.length} examples with ${version.build}${check ? ' (check only)' : ''}.`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
