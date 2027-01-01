# The Meem reference handbook

**The single source of truth for the language.** It describes **0.25.0** (the tag `v0.25.0`): a list never changes and a `dynlist`
does, what changes has one owner, all memory is freed by itself, and pointers and allocators are written inside `danger`
([language/08-memory.md](language/08-memory.md)). What a module holds is written with the module's name.
Coming from an older version: [migration/0.21-to-0.22.md](migration/0.21-to-0.22.md), then [migration/0.22-to-0.23.md](migration/0.22-to-0.23.md).
A program written for 0.23 or 0.24 keeps its syntax; what means something else now is in [migration/0.24-to-0.25.md](migration/0.24-to-0.25.md).

**The rules.** Every code example (a `meem` block followed by an `output` or an `error` block) is run by
`tests/test_docs.py` and its output is compared. What is generated from the code (marked "generated") comes from
`scripts/gen_handbook.py`, and the test fails when it is out of date. There are no performance numbers here; the
measurements, their tables and their method are in [../performance.md](../performance.md). A note such as "since 0.14.0"
says when something was added; what is not implemented yet is marked "planned" and kept apart from what is.

**Commit hashes.** The author of every commit was rewritten on 2026-11-14, so the hashes changed. The table from old to
new is in [../history-hashes.md](../history-hashes.md).

## Map

| Section | What is in it |
|---|---|
| [language/](language/) | The language: [vocabulary](language/01-lexicon.md) (generated), [types](language/02-types.md), [expressions](language/03-expressions.md), [statements](language/04-statements.md), [functions](language/05-functions.md), [structs](language/06-structs.md), [modules](language/07-modules.md), [memory](language/08-memory.md), [the low-level layer](language/09-low-level.md), [FFI](language/10-ffi.md), [what a program can do](language/11-security.md), [enums](language/12-enums.md), [error handling](language/13-errors.md), [generics](language/14-generics.md), [what is guaranteed about memory](language/15-safety.md). Each part gives the rule, examples, known limits and likely errors |
| [stdlib/](stdlib/README.md) | The [builtins](stdlib/builtins.md) and the standard modules (generated): signature, meaning, errors and an example |
| [errors/](errors/) | [An index of every message](errors/catalog.md) (generated), and [common errors with their cause and fix](errors/common.md) |
| [tools/](tools/) | [Command-line options](tools/options.md) (generated), [the tools contract](tools/contract-4.md), and [the schema of `--check --json`](tools/check-json.md) |
| [learn/](learn/README.md) | A suggested path for beginners |
| [migration/](migration/0.24-to-0.25.md) | From [0.24 to 0.25](migration/0.24-to-0.25.md), [0.22 to 0.23](migration/0.22-to-0.23.md), [0.22.0 to 0.22.1](migration/0.22-to-0.22.1.md), [0.21 to 0.22](migration/0.21-to-0.22.md), [0.20 to 0.21](migration/0.20-to-0.21.md), [0.19 to 0.20](migration/0.19-to-0.20.md) and [0.18 to 0.19](migration/0.18-to-0.19.md). The older guides are in Arabic: [0.6 to 0.7](migration/0.6-to-0.7.md), [error handling](migration/errors.md), [0.7 to 0.8](migration/0.7-to-0.8.md), [0.9 to 0.10](migration/0.9-to-0.10.md), [0.10 to 0.11](migration/0.10-to-0.11.md), [0.11 to 0.12](migration/0.11-to-0.12.md), [0.12 to 0.13](migration/0.12-to-0.13.md), [0.13 to 0.14](migration/0.13-to-0.14.md), [0.14 to 0.15](migration/0.14-to-0.15.md), [0.15 to 0.16](migration/0.15-to-0.16.md), [0.16 to 0.17](migration/0.16-to-0.17.md), [0.17 to 0.18](migration/0.17-to-0.18.md) |
| [glossary.md](glossary.md) | The terms the compiler and this book use |
| [examples/manifest.json](examples/manifest.json) | Every example: path, title, topic, tags, output, exit code and version |

## Versions

What each release brought, with the details in its notes:

| Version | What it brought |
|---|---|
| 0.22.0 | Lists that change are written `dynlist`; tuples; and the syntax settled before the freeze: qualified imports, `not`, `print` with spaces ([notes](../release-0.22.0.md)) |
| 0.21.2 | A safety release: writing to a loop variable or a `match` binding never touches the original, and `--fast` keeps the bounds check ([notes](../release-0.21.2.md)) |
| 0.21.1 | Three complete example programs, and what they found; files leave nothing in memory after closing ([notes](../release-0.21.1.md)) |
| 0.21.0 | One owner and automatic freeing; pointers and allocators inside `danger` ([notes](../release-0.21.0.md)) |
| 0.20.3 | Tools contract 4: symbols, `--check --library`, builtin signatures; qualified names in `case` ([notes](../release-0.20.3.md)) |
| 0.20.2 | `void` left the language ([notes](../release-0.20.2.md)) |
| 0.20.1 | The return type is optional ([notes](../release-0.20.1.md)) |
| 0.20.0 | The second syntax: one way for each thing ([notes](../release-0.20.0.md)) |
| 0.19.1 | Reading a container before its error is checked is a compile error; example texts in English ([notes](../release-0.19.1.md)) |
| 0.19.0 | Go-style errors: `(T, error?)`, checked by the compiler ([notes](../release-0.19.0.md)) |
| 0.18.1 | The `.me` extension; `//` and `/* */` comments ([notes](../release-0.18.1.md)) |
| 0.18.0 | The English syntax ([notes](../release-0.18.0.md)) |
| 0.17.0 | The `collections` library and the warning policy; user types as map keys ([notes](../release-0.17.0.md)) |
| 0.16.0 | Generic structs and enums ([notes](../release-0.16.0.md)) |
| 0.15.0 | Tagged unions and generic functions ([notes](../release-0.15.0.md)) |
| 0.14.0 | Tuples, optional structs, enum values, readers and writers, text by bytes ([notes](../release-0.14.0.md)) |
| 0.13.0 | Visible allocation: temporaries are freed by the compiler, and a proven leak is reported ([notes](../release-0.13.0.md)) |
| 0.12.0 | Integers and fractions with their widths; `parse` ([notes](../release-0.12.0.md)) |
| 0.11.0 | Optional types `T?`, error context and traces ([notes](../release-0.11.0.md)) |
| 0.10.0 | The memory tracker by default in a direct run ([notes](../release-0.10.0.md)) |
| 0.9.0, 0.9.1 | The beta before 1.0 ([notes](../release-0.9.0.md)) |
| 0.8.0 | Fixed message ids; old forms removed ([notes](../release-0.8.0.md)) |
| 0.7.0 | Allocators, `closure`, enums, function pointers, C layout structs ([notes](../release-0.7.0.md)) |

**Planned:** what is left before 1.0 is in [../v1-readiness.md](../v1-readiness.md). Windows comes after 1.0
([../design-windows.md](../design-windows.md)). The playground service is finished and tested but not deployed; its limits
are in [language/11-security.md](language/11-security.md) and [../playground.md](../playground.md).

## The examples and the generated pages

- The manifest `examples/manifest.json` is enough to show every example with its output without running it. Its `version`
  field says whether an example runs with the released bundle or only in the development tree.
- The generated pages change with the code, so they change with every release.

## License

Meem (the compiler, its tools and standard library, the Meem editor, the language, its specification, documentation and
examples, this book among them) is **open source under the Apache License 2.0** since 2026-12-12: the file `LICENSE` at
the root of the compiler's repository and of the bundle, with `NOTICE` ("Copyright 2026 Malk Aldawsari"). The programs
you write in Meem and the files built from them are yours. The name and the logo are trademarks that the license does not
cover (`TRADEMARKS.md`). The licenses of the third-party parts in the bundle are in `THIRD_PARTY.md` and
[../third-party.md](../third-party.md).
Report a problem: https://github.com/mim-programing-lang/meem-feedback/issues. Contact and permission requests:
meemlang@outlook.sa.
