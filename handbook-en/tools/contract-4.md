# Tools contract 4

What editors and other tools can rely on in the output of `meem`. The contract's number is `contract` in
`meem --version --json`, and in the output of `--list-keywords`, `--list-types`, `--list-options`, `--list-modules`,
`--list-module` and `--symbols`. It rises when a structured output, the meaning of a field or an exit code changes in a way
that can break a reader. **Adding a field does not raise it**, so ignore the fields you do not know.

Contract 4 comes with 0.20.3. The record of the earlier contracts is in [../../tools-contract.md](../../tools-contract.md)
(in Arabic).

| Output | Its `version` | Before |
|---|---|---|
| `--check --json` (`check_json` in `--version --json`) | 4 | 3 |
| `--list-keywords --json` and `--list-types --json` (`language_info`) | 3 | 2 |
| `--list-module --json` | 2 | 1 |
| `--symbols --json` | 1 | new |

Lines and columns start at 1. A column counts characters, not bytes, and a length is in characters.

## What breaks a reader of contract 3

- `--list-module`: `returns` is `null` for a function that returns nothing. It was the string `"void"`.
- `--check --json`: `imports` and `files` are filled even when there are errors, and an import whose file was not found is
  listed, with `resolved` false and its `module`, `file` and `path` null.
- `--list-keywords --json`: `returns` of a builtin is a type in the language's syntax, or `null`. It used to be a description
  ("the map's value type"), the old `!str`, or "unknown".

## What 0.22.0 adds

The number stays 4: nothing a reader relies on changed its meaning. New values to expect:

- `--list-keywords`: the words `not`, `dynlist` and `dynmap` (the last two have the new `kind` `value`, and are ordinary names outside their
  form), and the operator `!` is gone. The builtins `sorted`, `swap` and `char`.
- Types in any output: `dynlist[T]`, `dynmap[K, V]`, and a tuple with no names, `(i64, str)`. The fields of such a tuple are named `0`, `1`
  and so on.
- A name written without its module is `E0634`, with the module's definition in `related` as `candidate`.

## What 0.23.0 adds

The number stays 4, and these are new:

- `--check --library --json`: `definitions`, the names at the top of the file in order, each with `name`, `kind`, `line` and `pub`. It is empty when there are errors.
- `--list-module --json`: `private`, the names with no `pub`, each with `name`, `kind` and `line`. The other lists hold the `pub` names alone.
- `--symbols --json`: `pub` on every symbol: `true` or `false` for a definition at the top of a file and for the fields and members in it, and `null` for the rest.
  The `err` of an `iferr:` block is a `variable` with no `definition`. Two files with the same error name have a symbol each.
- `--list-keywords`: `try` and `iferr`, and `pub` in the place of `private`. `with` and `from` are gone, and so is the builtin `cause`.

## What 0.25.0 adds

The number stays 4, and these are new:

- `features`: `take-parameter`, `list-loop-place` (`loop i, x in q`), `payload-shared-type` (`units(name, unit str)`) and `struct-array-zero`.
- `--list-keywords`: the contextual word `take`, with the role `take_modifier`.
- `--list-module`: `take` beside `ref` in each parameter: `true` when it takes the value over. `type` has neither mark.
- `--check`: an error inside a module of the program is reported at its own line in its own file. When the types of the function come from the call, `related` has the call as `call_site`. An error inside the
  standard library is reported at the call, with its place as `origin`, as before.

## What 0.24.0 adds

The number stays 4, and these are new:

- `features`: `map-loop-value` (`loop k, v in m`), `list-part` (`q[a:b]`), `zero-array` (an array with no value), `reserve`, and `own-file-first` (`import json` takes the program's `json.me`).
- `--list-keywords`: the builtin `reserve`.
- `--symbols`: the second name of a `loop` is a `variable` like the first.
- `--list-modules`: the modules come in the order they are searched for, so the `standard` ones are last: a `standard` module is `shadowed` by a file of the program with its name, and not the other way round.

## Checking a file: `--check --json`

The fields are in [check-json.md](check-json.md) and their schema in [check-json.schema.json](check-json.schema.json).

`meem --check --library file.me` checks **a library**, a file that has no `func main`:

- the missing `main` is not an error (`E0583`);
- every function whose parameter types are written in full is checked as if another file called it, so an error inside it is an
  error. A generic function, or one that takes `q list` with no item type, is checked when an importer calls it with types;
- everything else is as usual: a statement outside the functions is an error in a library too.

It works with `--json`, `--stdin` and `--overlay`. A file that has a `main` passes it as well.

`imports` lists what the file imports, one entry for each statement:

```
{"target": "lib", "quoted": false, "alias": "lib", "module": "lib", "line": 1, "column": 1,
 "file": "lib.me", "path": "/project/lib.me", "standard": false, "resolved": true}
```

In a file with a lexical error, only the imports before that error are seen.

## Symbols: `meem --symbols file.me --json`

Every name in the file: where it is defined, every use of it, and its type. The exit code is 0, or 2 when the program has
errors, and the output is printed in both cases. `--stdin` and `--overlay` work as with `--check`.

```
{"version": 1, "contract": 4, "ok": true, "file": "main.me", "path": "/project/main.me", "symbols": [
  {"id": 0, "name": "total", "kind": "variable", "type": "i64", "signature": null, "container": "main", "doc": [],
   "definition": {"file": "main.me", "path": "/project/main.me", "standard": false, "line": 4, "column": 5, "length": 5},
   "references": [{"file": "main.me", "path": "/project/main.me", "line": 5, "column": 9, "length": 5, "role": "write"}]}
]}
```

| Field | Meaning |
|---|---|
| `id` | a number for this output only |
| `kind` | `function`, `extern`, `struct`, `field`, `enum`, `enum_member`, `constant`, `variable`, `parameter`, `type_parameter`, `error`, `module` or `builtin` |
| `type` | the type in the language's syntax, with `&` for a parameter that is a reference. `null` when it is not known: an error stopped the analysis, or a generic function gives the variable several types |
| `signature` | for a function, an extern function, a builtin, and an enum member with fields |
| `container` | the function, struct or enum the name is in; for a field of an enum member, `Enum.member` |
| `doc` | the lines of its doc comment |
| `definition` | where it is defined, which may be another file. `null` for a builtin and for a standard error |
| `references` | every use, without the definition, sorted by file, line and column |
| `role` | `read`; `write` for an assignment, an assignment to an item, or an argument written with `&`; `call`; `type` where a type is written |

- The list holds what the file defines and what it uses from elsewhere. The uses of a name are gathered from every file of the
  program that is not in the standard library. A file that imports this one is not part of the program, so its uses are not seen:
  ask for the main file of the project to see them all.
- The name a module is imported as is a symbol of kind `module`. For `import "path/file"` its definition is the word `import`.
- The fields of a tuple are symbols of kind `field`; the first place the tuple type is written is their definition.
- **In a file with errors** the positions and the written types stay. A syntax error inside a function leaves that whole function
  out, and inferred types are then missing. Keep the last good answer for it.

## A module: `meem --list-module name|path --json`

`functions`, `structs`, `enums`, `errors` and `constants` hold the `pub` names, and `private` the others. Each entry has `name`, `summary` (the first line of
its doc comment), `doc` (all of them) and `line`, and:

| Entry | Its other fields |
|---|---|
| function | `usage` (`shift(p &point, by i64)`), `type_params`, `params` (`name`, `type`, and `ref`: true for `&type`), `returns` (a type, or `null`), `extern` |
| struct | `type_params`, `fields`: each has `type`, `has_default`, and its own `summary`, `doc` and `line` |
| enum | `type_params`, `tagged` (some member carries fields), `width` (`"i32"`, or `null` when tagged), `members`: each has `value` (`null` when tagged), `fields` (`name`, `type`), and its own `summary`, `doc` and `line` |
| error | the names declared in `errors:` blocks |
| constant | `type` |

When the module cannot be loaded (it does not exist, or it has a syntax error), the exit code is 2 and the output has the form of
`--check --json`; tell the two apart by the field `diagnostics`.

A field or a member is documented by `///` lines above it, or by `///` at the end of its line. A plain `//` comment is not
documentation.

## The language: `meem --list-keywords --json`

**Builtins.** `signatures` holds one entry for each form:

```
{"label": "find(items list[T], value T) i64?", "returns": "i64?",
 "type_params": [{"name": "T", "constraint": "comparable"}],
 "params": [{"name": "items", "type": "list[T]", "kind": "value", "optional": false, "variadic": false, "ref": false},
            {"name": "value", "type": "T", "kind": "value", "optional": false, "variadic": false, "ref": false}]}
```

- `type` and `returns` are in the language's syntax. `returns` is `null` for a builtin that returns nothing, and one that may fail
  returns `(type, error?)`.
- `kind` is `"type"` where the program writes a type and not a value (`parse(text, i64)`); `type` is then the type parameter it fills.
- `variadic`: the argument repeats, and each may have its own type (`print`).
- `constraint` says what a type parameter accepts: `integer`, `number`, `scalar` (a number, text, character or boolean),
  `printable`, `ordered`, `comparable`, `pointer` (a pointer or a slice), `size` (an array's length), or `null` for any type.
- `label` is for display: `[...]` for what may be left out and `...` for what repeats.
- `returns` beside `signatures` is that of the first form. `usage` and `type_args` stay as they were.

**Standard errors.** `standard_errors` lists the error names every program has without an `errors:` block (`NotFound`,
`PermissionDenied` and the rest), each with a `name` and a `description`.

**Features.** `symbols`, `check-library`, `builtin-signatures` and `standard-errors` in `features` mark what this contract added.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | success |
| 1 | a command-line error, or an internal error |
| 2 | compile errors; nothing ran |
| 3 | a runtime error from the program itself |
| 4 | `--debug-mem=fail` and something was not freed |
