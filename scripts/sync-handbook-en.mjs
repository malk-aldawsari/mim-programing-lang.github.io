// Builds handbook-en/ (what the site shows) from handbook/ (the compiler's handbook, imported by import-handbook.mjs).
// The compiler's handbook is in English since 0.20.3, so its text is taken as it is, with the CORRECTIONS below.
// handbook-en/migration/ is not touched: the older guides are still Arabic in the compiler repository and their English
// translation is kept here. After this: scripts/record-handbook.mjs, then scripts/gen-handbook-pages.mjs.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { root } from './lib/meem.mjs';

const from = path.join(root, 'handbook');
const to = path.join(root, 'handbook-en');
const SKIP = new Set(['_related', 'migration', 'examples', 'SOURCE.json']);

// file -> [[text or regular expression, replacement], ...]. A correction that finds nothing stops the script.
const CORRECTIONS = {
  'README.md': [
    ['https://github.com/mim-programing-lang/meem-feedback', 'https://github.com/Malk-Aldawsari/meem-feedback'],
    // the site has every guide in English
    [' The older guides are in Arabic: ', ' The older guides: '],
    [' [error handling](migration/errors.md),', ''],
    [' [0.10 to 0.11](migration/0.10-to-0.11.md),', ''],
  ],
  // the example on the site shows other languages than Arabic (a rule of the site)
  'language/02-types.md': [
    ['(Arabic, Chinese or emoji)', '(Greek, Russian or any other script)'],
    [/ {4}arabic = "[\s\S]*?\n```\n\n```output\n[\s\S]*?\n```/, `    french = "déjà vu"
    greek = "Καλημέρα"
    russian = "Привет"
    print(greeting, " | ", french, " | ", greek, " | ", russian)
    print(len(french), " ", byte_len(french), " ", len(greek), " ", byte_len(greek))
    mixed = greeting + " / " + greek
    print(mixed, " ", len(mixed))
    free(mixed)
\`\`\`

\`\`\`output
Hello | déjà vu | Καλημέρα | Привет
7 9 8 16
Hello / Καλημέρα 16
\`\`\``],
  ],
  // the site writes x86_64
  'language/01-lexicon.md': [[/x86-64/g, 'x86_64']],
  'language/10-ffi.md': [[/x86-64/g, 'x86_64']],
  // an invented function name in the description of --list-module
  'tools/contract-4.md': [['`grow(p &point, by i64)`', '`shift(p &point, by i64)`']],
};

let n = 0;
const walk = (dir) => {
  for (const f of readdirSync(path.join(from, dir)).sort()) {
    if (dir === '' && SKIP.has(f)) continue;
    const rel = path.join(dir, f);
    if (statSync(path.join(from, rel)).isDirectory()) {
      walk(rel);
      continue;
    }
    let text = readFileSync(path.join(from, rel), 'utf8');
    for (const [a, b] of CORRECTIONS[rel] ?? []) {
      const next = text.replace(a, () => b);
      if (next === text) throw new Error(`${rel}: the correction found nothing: ${a}`);
      text = next;
    }
    if (f.endsWith('.md') && /[\u0600-\u06FF]/.test(text)) throw new Error(`${rel}: Arabic text in the English handbook`);
    mkdirSync(path.join(to, dir), { recursive: true });
    writeFileSync(path.join(to, rel), text);
    n++;
  }
};
walk('');
console.log(`[sync-handbook-en] ${n} files from handbook/.`);
