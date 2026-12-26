# Modules

**The rule.** `import name` at the top of the file brings in a standard module or `name.me` beside the file, `import "path/file"`
a file by a relative path, and `as` gives it another name. What a module holds is used qualified, `module.fn(...)`, or by its
name alone when nothing else has that name. The qualified form works for everything: `module.Struct`, `module.Enum.member`,
and `case module.Enum.member(field)` in a `match` (since 0.20.3). `private` before a function, a struct, an enum or a constant
hides it from the importer. The standard modules: [../stdlib/README.md](../stdlib/README.md);
the search and initialization rules are in [../../stdlib-design.md](../../stdlib-design.md).

```meem
import math
import random as z

func main():
    z.seed(7)
    print(math.sqrt(16.0), " ", math.gcd(12, 18), " ", z.randint(1, 1))
```

```output
4.0 6 1
```


**Known limits.** A module is initialized once, in the order of dependencies. There are no circular imports. The examples in this
book are single files; importing between files is tested in `tests/programs/modules/` and `tests/programs/multi/`.

**Likely errors.**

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

