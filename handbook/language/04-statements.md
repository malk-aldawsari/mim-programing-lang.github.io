# Statements

**The rule.** One statement per line. A block starts after `:` and is indented. **Scope is the function**: `if` and `loop` do not
make a scope ([../../semantics.md](../../semantics.md)).

| Statement | Form |
|---|---|
| assignment | `x = value`, with a type `x i64 = value`, and combined `+=` `-=` `*=` `/=` `%=` |
| dropping a value | `_ = value` (since 0.20.0: for any value, not errors alone) |
| constant | `const limit = 10` (never assigned again) |
| condition | `if ...:`, then `elif ...:`, then `else:` |
| loop | `loop condition:`, and `loop:` with no end (0.20.0 removed `while` and `for`) |
| loop over items | `loop z in range(from, to)`, or a list, an array, a text (its characters), a map (its keys) or a slice |
| leaving and skipping | `stop`, `skip` |
| matching | `match value:`, then `case a:`, `case a or b:` or `case _:` |
| putting off | `closure statement`: it runs when the block is left, in reverse order |
| the start of the program | `func main():`. Outside the functions there are definitions only (0.20.0 removed `global`) |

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


**A variable is read** (since 0.20.0): a variable that is assigned and never read is **a compile error** (`E0577`), which
suggests the closest name (`totl` for `total`). To drop a value on purpose write `_ = value`: the value is computed (so the
call happens) and has no name. The rule leaves out function parameters, the loop variable, struct fields, constants, the
name `_`, and a name another module reads. `:=` is not in the language: assignment is `=` alone.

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

**Known limits.** `range(end)`, `range(start, end)` and `range(start, end, step)` leave the end out, and they are written only in
the head of a `loop`. There is no loop that gives an index and an item together.

**Likely errors.**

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

