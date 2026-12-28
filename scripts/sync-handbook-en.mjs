// Builds handbook-en/ (what the site shows) from handbook/ (the compiler's handbook, imported by import-handbook.mjs).
// The compiler's handbook is in English since 0.20.3, so its text is taken as it is, with the CORRECTIONS below.
// handbook-en/migration/: the guides in ENGLISH_GUIDES are taken like the rest; the
// older ones are still Arabic there, so their English translation is kept here and not touched. After this: scripts/record-handbook.mjs, then scripts/gen-handbook-pages.mjs.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { root } from './lib/meem.mjs';

const from = path.join(root, 'handbook');
const to = path.join(root, 'handbook-en');
const SKIP = new Set(['_related', 'examples', 'SOURCE.json']);
const ENGLISH_GUIDES = new Set(['0.20-to-0.21.md']);

// file -> [[text or regular expression, replacement], ...]. A correction that finds nothing stops the script.
const CORRECTIONS = {
  'README.md': [
    ['https://github.com/mim-programing-lang/meem-feedback', 'https://github.com/Malk-Aldawsari/meem-feedback'],
    // the site has every guide in English
    [' The older guides are in Arabic: ', ' The older guides: '],
    [' [error handling](migration/errors.md),', ''],
    [' [0.10 to 0.11](migration/0.10-to-0.11.md),', ''],
  ],
  // Lists, maps and texts are freed by their owners since 0.21: the examples do not free them by hand.
  'language/05-functions.md': [['    free(handlers)\n', '']],
  'language/13-errors.md': [['    free(q)\n', '']],
  'glossary.md': [
    ['| free | returning memory to its allocator |', '| owner | the one variable, field or item that a list or a map belongs to; when it ends, the value is freed (since 0.21.0) |\n| free | returning memory to its allocator; for lists, maps and texts it happens by itself |'],
    ['| view | a text over the bytes of another text, with no copy (`sub`, `trim`) |', '| view | a text over the bytes of another text, with no copy (`sub`, `trim`), inside one statement; given a name, it is a copy (since 0.21.0) |'],
  ],
  'stdlib/README.md': [
    ['        closure free(line)\n', ''],
    [/\*\*A stack, a queue and a set, and freeing them\*\*[\s\S]*?`free\(k\.items, m\)`\./, `**A stack, a queue and a set** (since 0.17.0, in \`collections\`). The three are generic structs that hold a list or a map. They are
made with \`stack_of\`, \`queue_of\` and \`set_of\`, hold a copy of the items they are given, and are freed when their variable ends.
\`free_stack\`, \`free_queue\` and \`free_set\` give the memory back earlier, and are not needed.`],
    ['    collections.free_stack(&k)\n', ''],
    ['    collections.free_set(&c)\n', ''],
  ],
  // Five examples whose pointers are outside danger, so the released compiler refuses them (E0604).
  'stdlib/builtins.md': [
    ['    sh = bytes("ab")\n    print(sh)\n    free(sh)\n', '    danger:\n        sh = bytes("ab")\n        print(sh)\n        free(sh)\n'],
    ['    e = c_str("meem")\n    danger:\n        print(from_c_str(e), " ", e[0])\n    free(e)\n', '    danger:\n        e = c_str("meem")\n        print(from_c_str(e), " ", e[0])\n        free(e)\n'],
    ['    e = c_str("C")\n    danger:\n        n = from_c_str(e)\n        if n != nil:\n            print(n, " ", len(n))\n    free(e)\n', '    danger:\n        e = c_str("C")\n        n = from_c_str(e)\n        if n != nil:\n            print(n, " ", len(n))\n        free(e)\n'],
    ['    sh = bytes("meem")\n    value, err = str_from_bytes(sh)\n    if err != nil:\n        value = "?"\n    print(value)\n    free(sh)\n', '    danger:\n        sh = bytes("meem")\n        value, err = str_from_bytes(sh)\n        if err != nil:\n            value = "?"\n        print(value)\n        free(sh)\n'],
    ['    sh, e = try_alloc(i64, 4)\n    if e != nil:\n        panic("out of memory")\n    print(len(sh))\n    free(sh)\n', '    danger:\n        sh, e = try_alloc(i64, 4)\n        if e != nil:\n            panic("out of memory")\n        print(len(sh))\n        free(sh)\n'],
    ['with no allocation and no copy (0.7.0); it lives as long as the original text does, and is never freed', 'with no allocation and no copy inside one statement; given a name, it is a copy of its own (since 0.21.0)'],
  ],
  // the example on the site shows other languages than Arabic (a rule of the site)
  'language/02-types.md': [
    ['    free(points)\n', ''],
    ['    free(places)\n', ''],
    ['(Arabic, Chinese or emoji)', '(Greek, Russian or any other script)'],
    [/ {4}arabic = "[\s\S]*?\n```\n\n```output\n[\s\S]*?\n```/, `    french = "déjà vu"
    greek = "Καλημέρα"
    russian = "Привет"
    print(greeting, " | ", french, " | ", greek, " | ", russian)
    print(len(french), " ", byte_len(french), " ", len(greek), " ", byte_len(greek))
    mixed = greeting + " / " + greek
    print(mixed, " ", len(mixed))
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
  'language/08-memory.md': [[/\bgrow\(/g, 'add_child(']],
  // an invented function name in the description of --list-module
  'tools/contract-4.md': [['`grow(p &point, by i64)`', '`shift(p &point, by i64)`']],
};

let n = 0;
const walk = (dir) => {
  for (const f of readdirSync(path.join(from, dir)).sort()) {
    if (dir === '' && SKIP.has(f)) continue;
    const rel = path.join(dir, f);
    if (dir === 'migration' && !ENGLISH_GUIDES.has(f)) continue;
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
