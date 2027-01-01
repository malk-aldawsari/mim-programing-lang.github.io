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
const ENGLISH_GUIDES = new Set(['0.20-to-0.21.md', '0.21-to-0.22.md', '0.22-to-0.22.1.md', '0.22-to-0.23.md', '0.24-to-0.25.md']);

// file -> [[text or regular expression, replacement], ...]. A correction that finds nothing stops the script.
const CORRECTIONS = {
  'README.md': [
    // the site does not announce a freeze of the syntax
    ['and the syntax settled before the freeze: qualified imports', 'and a settled syntax: qualified imports'],
    ['https://github.com/mim-programing-lang/meem-feedback', 'https://github.com/Malk-Aldawsari/meem-feedback'],
    // the site has every guide in English
    [' The older guides are in Arabic: ', ' The older guides: '],
    [' [error handling](migration/errors.md),', ''],
    [' [0.10 to 0.11](migration/0.10-to-0.11.md),', ''],
  ],
  'glossary.md': [
    ['| free | returning memory to its allocator |', '| owner | the one variable, field or item that a dynlist or a dynmap belongs to; when it ends, the value is freed (since 0.21.0) |\n| free | returning memory to its allocator; for lists, maps and texts it happens by itself |'],
    ['| view | a text over the bytes of another text, with no copy (`sub`, `trim`) |', '| view | a text over the bytes of another text, with no copy (`sub`, `trim`), inside one statement; given a name, it is a copy (since 0.21.0) |'],
  ],
  'stdlib/README.md': [
    [/\*\*A stack, a queue and a set, and freeing them\*\*[\s\S]*?`free\(k\.items, m\)`\./, `**A stack, a queue and a set** (since 0.17.0, in \`collections\`). The three are generic structs that hold a list or a map. They are
made with \`stack_of\`, \`queue_of\` and \`set_of\`, hold a copy of the items they are given, and are freed when their variable ends.`],
    ['    free(k)\n', ''],
    ['    free(c)\n', ''],
  ],
  'stdlib/builtins.md': [
    // a character that the fonts of the site have
    ['char(0x1F600)', 'char(0x3BC)'],
    ['strings go by code point (not Arabic dictionary order)', 'strings go by code point (not dictionary order)'],
  ],
  // The site shows meem migrate alone: the scripts of the repository need more set-up than these paragraphs say.
  'migration/0.21-to-0.22.md': [['the syntax are settled before it is frozen.', 'the syntax are settled.'], [/\nIn the compiler's repository, `python scripts[\s\S]*?no backup\.\n/, '']],
  'migration/0.22-to-0.22.1.md': [
    [/\nIn the compiler's repository, `python scripts[\s\S]*?no backup\.\n/, ''],
    ['(../../release-0.22.1.md)', '(https://github.com/Malk-Aldawsari/meem-compiler/releases/tag/v0.22.1)'],
    // an empty line that cuts the table in two
    ['| `E0437` |\n\n| `b, err', '| `E0437` |\n| `b, err'],
  ],
  // Slots: a fault of 0.25.0 that the handbook does not mention (owner, 2027-01-01)
  'stdlib/collections.md': [
    ['units.items[place].health -= 1  (since 0.25.0)', `units.items[place].health -= 1  (since 0.25.0)\n\n**In 0.25.0, do not change the order of \`items\`** (with \`sort_by\`, \`swap\` or \`reverse\`): the handles then lead to the wrong thing, with no message. To show the things in order, sort a copy: \`copy(units.items)\`. \`Slots\` is new, and the way it is written may still change.`],
  ],
  'language/08-memory.md': [
    // the lessons of the site are not numbered like the handbook's
    ['[Lesson 14](../learn/README.md#14-links-to-things-that-go-away) shows the mistake and the cure.', '[Memory safety](/memory-safety/#a-link-to-something-that-may-be-gone) has an example. In 0.25.0, do not change the order of `items` in a `Slots`: its handles then lead to the wrong thing, with no message.'],
  ],
  // named like the other guides
  'migration/0.24-to-0.25.md': [['# From 0.24 to 0.25', '# Migrating from 0.24 to 0.25']],
  'migration/0.22-to-0.23.md': [
    // the one change that no error shows, where nobody misses it
    ['\n## Errors\n', '\n:::caution[Look at each parse: it is strict now]\nThis changes what a program accepts, and **no compile error shows it**. A number is digits 0-9 with an optional `-` before them. Text with spaces around it, with `+`, or with other digits is `error.InvalidFormat` now. Where a program reads text that a person typed, write `parse(trim(text), i64)`. `meem migrate` names the lines that call `parse`.\n:::\n\n## Errors\n'],
    ['0.23.0 makes the last changes to the syntax before it is frozen: how an error is written, and what a file shows to the others.', '0.23.0 changes how an error is written, and what a file shows to the others.'],
    [/\nIn the compiler's repository, `python scripts[\s\S]*?no backup\.\n/, ''],
  ],
  // the example on the site shows other languages than Arabic (a rule of the site)
  'language/02-types.md': [
    ['(Arabic, Chinese or emoji)', '(Greek, Russian or any other script)'],
    [/ {4}arabic = "[\s\S]*?\n```\n\n```output\n[\s\S]*?\n```/, `    french = "déjà vu"
    greek = "Καλημέρα"
    russian = "Привет"
    print(greeting, "|", french, "|", greek, "|", russian)
    print(len(french), byte_len(french), len(greek), byte_len(greek))
    mixed = greeting + " / " + greek
    print(mixed, len(mixed))
\`\`\`

\`\`\`output
Hello | déjà vu | Καλημέρα | Привет
7 9 8 16
Hello / Καλημέρα 16
\`\`\``],
  ],
  // the site writes x86_64
  'language/01-lexicon.md': [[/x86-64/g, 'x86_64']],
  'language/06-structs.md': [[/This is a decision and not a gap \(the owner, 0\.25\.0\): there is no private field, and none[\s\S]*?visible today\./, 'This is a decision and not a gap (since 0.25.0): there is no private field.']],
  'language/10-ffi.md': [[/x86-64/g, 'x86_64']],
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
