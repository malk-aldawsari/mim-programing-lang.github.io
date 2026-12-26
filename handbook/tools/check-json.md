# The output of `meem --check --json`

`meem --check --json file.me` prints one line of JSON and does not run the program. The exit code is 0 with no errors and 2
with them. Its JSON Schema is [check-json.schema.json](check-json.schema.json), **and `tests/test_docs.py` checks it against
the compiler's real output** for programs with errors, warnings, imports and a danger block. The contract that covers this
output is [contract-4.md](contract-4.md): the meaning of its number does not change unless the number rises.

| Top-level field | Meaning |
|---|---|
| `version` | 4 (since 0.20.3; 3 since 0.8.0) |
| `ok` | there are no errors |
| `file`, `path` | the main file as shown, and its full path |
| `summary` | how many errors and warnings |
| `diagnostics` | every diagnostic: `id` (the message's fixed id), `severity`, `phase`, `message`, `line`, `column`, `length`, `hint`, `notes`, `related`, `source_line`, `advisory`, and `unsafe` where there is one |
| `imports` | what the main file imports directly, filled even when the file has errors. An import whose file was not found has `resolved` false, and its `file`, `path` and `module` are null |
| `files` | every file of the program in load order, filled even when the file has errors |

`--library` checks a file that has no `func main` ([contract-4.md](contract-4.md)). Every command-line option is in [options.md](options.md).
