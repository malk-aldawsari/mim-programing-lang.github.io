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
| loop over a map | `loop key, value in m` (since 0.24.0): the value is read in its place, with no second search and no copy |
| loop with the place | `loop i, item in q` (since 0.25.0): the place of the item from 0, and the item, for a list, an array and a part of them |
| loop over a part | `loop z in q[from:to]` (since 0.24.0): [a part of a list](02-types.md#a-part-of-a-list) |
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
            print("sum =", total)
        case _:
            print("else")
    loop key, value in {"b": 2, "a": 1}:
        print(key, value)
    count()
```

```output
sum = 12
b 2
a 1
first
second
```


**What a loop goes over does not change under it.** The map of `loop key, value in m` and the list of `loop z in q[1:]` are read until the loop ends: adding to them, removing from them, writing an
item, freeing them or assigning to them inside the loop is a compile error. The value belongs to the map: it is for reading, and `copy(value)` takes one that stays. To change the map go over a
copy of its keys:

```meem
func main():
    stock = dynmap("nail": 4, "screw": 0, "nut": 7)
    loop name in keys(stock):
        if stock[name] == 0:
            remove(stock, name)
        else:
            stock[name] *= 2
    loop name, count in stock:
        print(name, count)
```

```output
nail 8
nut 14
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
the head of a `loop`. Two names after `loop` are not for a text, a `range` or an enum.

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

