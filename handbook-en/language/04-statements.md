# Statements

**The rule.** One statement per line. A block starts after `:` with indentation. **Scope is function scope**: `if` and `loop` do not create
a scope (`semantics.md` in the compiler repository).

| Statement | Form |
|---|---|
| Assignment | `x = value`, with a type `x i64 = value`, and compound `+=` `-=` `*=` `/=` `%=` |
| Dropping a value | `_ = value` (since 0.20.0: any value, not only errors) |
| Constant | `const limit = 10` (never assigned again) |
| Condition | `if ...:` then `elif ...:` then `else:` |
| Loop | `loop ...:` with a condition, and `loop:` with no end |
| Loop over items | `loop i in range(from, to)`, or a list, an array, a string (its characters), a map (its keys) or a slice |
| Leaving and skipping | `stop`, `skip` |
| Matching | `match value:` then `case a:` or `case a or b:` or `case _:` |
| Deferring | `closure statement`: runs on leaving the block, in reverse order |
| Where the program starts | `func main():`; outside the functions there are declarations only (since 0.20.0) |

```meem
func count():
    closure print("second")
    print("first")

func main():
    total = 0
    loop z in range(1, 6):
        if z == 3:
            skip
        total += z
    match total:
        case 0:
            print("zero")
        case 12 or 13:
            print("sum = ", total)
        case _:
            print("else")
    loop key in {"b": 2, "a": 1}:
        print(key)
    count()
```

```output
sum = 12
b
a
first
second
```


**A variable is read** (since 0.20.0). A variable that is assigned and never read is a **compile error** (`E0577`), which suggests
the nearest name (`total` for `totl`). To drop a value, write `_ = value`: the value is computed (so the call runs) and gets no
name. The rule does not apply to function parameters, the loop variable, struct fields, constants, the name `_`, or a variable that
another module reads. `:=` is not part of the language: assignment is `=` alone.

```meem
func cost(x i64) i64:
    _ = x * 2                  // a value dropped on purpose
    return x + 1

func main():
    print(cost(1))
```

```output
2
```

**Known limits.** `range(end)`, `range(start, end)` and `range(start, end, step)` do not include the end, and they are
for the head of a `loop` only. No loop with an index and an element together.

**Possible errors.**

```meem
    print(1)

func main():
    if true
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0019] line 4:12 - the line ended abruptly: expected ':'
   4 |     if true
     |            ^
  hint: did you forget the ':' at the end of the condition line?
```

