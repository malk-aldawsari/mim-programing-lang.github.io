# Modules

**The rule.** `import name` at the top of the file brings in a standard module or `name.me` beside the file, `import "path/file"`
a file by a relative path, and `as` gives it another name. **What a module holds is always written with its name** (since 0.22.0):
`module.fn(...)`, `module.Struct`, `module.Enum.member`, `module.constant`, and `case module.Enum.member(field)` in a `match`. So a
function added to a library never changes a program that is already written, and your own names never clash with it: every name inside a module means what that
module, or a builtin, means by it, and never something of the file that imports it (since 0.22.1 with no exception). A function of a module is a
value too: `sort_by(q, lib.bigger)`. A call after a dot
on a value needs no module: `text.slug()` finds `slug` in what the file imports. `private` before a function, a struct, an enum or a constant
hides it from the importer. The standard modules: [../stdlib/README.md](../stdlib/README.md);
the search and initialization rules are in [../../stdlib-design.md](../../stdlib-design.md).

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
  note: it was looked for in: the standard library, no_such_module.me, libraries/no_such_module.me
  hint: check the file's name and that it sits beside this file.
```

