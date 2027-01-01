# Modules

**The rule.** `import name` at the top of the file brings in a standard module or `name.me` beside the file, `import "path/file"`
a file by a relative path, and `as` gives it another name. **What a module holds is always written with its name** (since 0.22.0):
`module.fn(...)`, `module.Struct`, `module.Enum.member`, `module.constant`, and `case module.Enum.member(field)` in a `match`. So a
function added to a library never changes a program that is already written, and your own names never clash with it: every name inside a module means what that
module, or a builtin, means by it, and never something of the file that imports it (since 0.22.1 with no exception). A function of a module is a
value too: `sort_by(q, lib.bigger)`. A call after a dot
on a value needs no module: `text.slug()` finds `slug` in what the file imports. The standard modules: [../stdlib/README.md](../stdlib/README.md);
the search and initialization rules are in [../../stdlib-design.md](../../stdlib-design.md).

**Your file comes first** (since 0.24.0). `import json` takes `json.me` beside the file, then the one in `libraries/` beside the main file, then the one in a folder of `MEEM_PATH`, and the
standard module when there is none of these. So a module added to the standard library never changes a program that has a file with its name. The standard modules import each other and nothing
else: a `path.me` of yours is not what `fs` uses. A file does not import itself: `import fs` inside `fs.me` takes the standard one.

**What a file shows.** Every definition at the top of a file belongs to that file alone, and `pub` before it shows it to the files that import it (since 0.23.0):

| You write | The importer sees |
|---|---|
| `pub func f(...)` | the function |
| `pub struct P:` | the struct and all its fields |
| `pub enum E:` | the enum and all its members |
| `pub const n = 3` | the constant |
| `pub errors:` | the names in the block, written `error.Name` as in the file itself |
| the same with no `pub` | nothing. using it is an error that says `write 'pub' before it in lib.me` |

The main file needs no `pub`. A `pub` definition does not name a type the importer cannot see: `pub func open() Store:` with a `Store` that is not `pub`
is an error at the definition. Two files may use the same private name for two different things. Two `pub errors:` with one name, both imported by
a file that writes `error.Name`, are an error there.

`meem --check --library file.me` checks a file that has no `main`. `meem --list-module file.me` prints what it shows, and the names it keeps.

```meem
import math
import random as z

func main():
    z.seed(7)
    print(math.sqrt(16.0), math.gcd(12, 18), z.randint(1, 1))
```

```output
4.0 6 1
```


**Known limits.** A module is initialized once, in the order of dependencies. There are no circular imports. The examples in this
book are single files; importing between files is tested in `tests/programs/modules/` and `tests/programs/multi/`.

**Likely errors.**

```meem
import math

func main():
    print(sqrt(16.0))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0634] example.me:4:11 - 'sqrt' belongs to the module 'math'. write math.sqrt
   4 |     print(sqrt(16.0))
     |           ^~~~
```

```meem
import no_such_module
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0167] line 1:1 - the module 'no_such_module' does not exist
   1 | import no_such_module
     | ^~~~~~
  note: it was looked for in: no_such_module.me, libraries/no_such_module.me, the standard library
  hint: check the file's name and that it sits beside this file.
```

