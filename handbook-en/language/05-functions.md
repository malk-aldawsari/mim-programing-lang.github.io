# Functions

**The rule.** `func name(param type, ...) return_type:` and then the body. A function that returns nothing is written with no
return type, `func log(m str):` (since 0.20.1), and so is a function type: `func(str)`. Writing `void` is a compile error
(`E0587` since 0.20.2). A function is defined at the top level only (none inside another). Every path in a function with a
return type ends with `return`, or it is **a compile error** (`E0266`; a warning until 0.17.0).

- **The implicit generic function** (the rule is official since 0.11.0): a parameter whose type is a container kind with no item
  type (`q list`, `d map`) makes the function copied for every argument type it is called with, and what it returns is
  inferred for each copy. It is a short form of a generic function (`func f[T](q list[T])`,
  [14-generics.md](14-generics.md)), not a second way. It is not taken as a value (a function pointer has fixed types).
- **A parameter is read-only, and `&` lets a function change it** (since 0.20.0): a function does not assign to its parameter,
  does not change a field or an item of it, and does not change it with a builtin (`append`, `insert`, `sort`, `reverse`,
  `remove`, `free`), or it is **a compile error** (`E0565`). To let the caller see a change, write `&type` in the signature
  and `&` at the call:

```meem
struct point:
    x i64
    y i64

func move(p &point, dx i64):
    p.x = p.x + dx

func main():
    pt = point(1, 2)
    move(&pt, 5)
    print(pt.x)
```

```output
6
```

- `&` is written in both places: the signature says the function changes it, and the call says this very value is changed.
  Leaving it out of either is a compile error (`E0568` and `E0569`). For a working variable take a local copy: `m = n` (and
  for a container `m = copy(q)`).
- **Parameters in a row with one type write it once** (since 0.23.0): `func f(index &Index, folder, prefix str)`. A name with no type takes the whole type of the next one,
  `&` included. It is for parameters alone, not for fields.
- An ordinary parameter is read, and stays the caller's: returning it or storing it takes `copy(q)` ([08-memory.md](08-memory.md)).
  `&` makes the caller's own slot the parameter's slot, so every change shows in it (even a list growing).
- **`take type`** (since 0.25.0): the function takes the value over from the caller, with no copy: `func add(units &dynlist[Unit], unit take Unit)`. The caller's name is empty after the call
  ([08-memory.md](08-memory.md#what-is-lent-and-what-stays)).
- A reference is a loan that is not stored: `&` is written on an argument only, not in the type of a variable, a field or a
  return value (`E0572`). What it takes is a variable, a field or an item: `&q`, `&p.marks`, `&grid[0]`, `&index[key]` (`E0571`), and its type is exactly the parameter's
  with no widening (`E0570`). Manual memory stays with `pointer[T]`
  ([08-memory.md](08-memory.md)).
- A last parameter of type `allocator` may be left out: the default is passed ([08-memory.md](08-memory.md)).
- Recursion is allowed; a full stack is a runtime error, not a crash.
- **A function pointer** (since 0.7.0): its type is `func(i64) i64`, its value is the name of a defined function with no brackets, and it is called through the name of a variable or a parameter, or through an expression (since 0.8.0): `q[0](x)`, `z.f(x)`, `pick(1)(9)`.
- `danger func` is a function whose body is a danger region ([09-low-level.md](09-low-level.md)).

```meem
func akbr_item(q list) i64:
    max = q[0]
    loop z in q:
        if z > max:
            max = z
    return max

func double(x i64) i64:
    return x * 2

func apply(f func(i64) i64, x i64) i64:
    return f(x)

func factorial(n i64) i64:
    if n <= 1:
        return 1
    return n * factorial(n - 1)

func main():
    print(akbr_item([3, 9, 2]), apply(double, 21), factorial(10))
```

```output
9 42 3628800
```

Calling an expression (since 0.8.0): an item of a list of functions, a field of a `func` type, and the result of a function that returns a function:

```meem
func twice(x i64) i64:
    return x * 2

func square(x i64) i64:
    return x * x

struct op:
    name str
    f func(i64) i64

func pick(i i64) func(i64) i64:
    if i == 0:
        return twice
    return square

func main():
    q list[func(i64) i64] = [twice, square]
    z = op("square", square)
    print(q[0](5), z.f(7), pick(1)(9))
```

```output
10 49 81
```



**A pointer to a function that may fail** (since 0.14.0, in the form of 0.19.0): `func(i64) (i64, error?)` is the type of a variable, a field, a parameter or a map value, and a call through it is a call that may fail like any other (`value = try f(5)`). Whether it may fail must match exactly (a function returning `i64` is not assigned to `func(i64) (i64, error?)`), and an extern function is not taken as a value.

```meem
errors:
    negative
func double_positive(x i64) (i64, error?):
    if x < 0:
        return error.negative(str(x))
    return x * 2

func main():
    handlers map[str, func(i64) (i64, error?)] = {"double": double_positive}
    f = handlers["double"]
    value = f(5) iferr:
        value = -1
    value2 = f(-3) iferr:
        value2 = -1
    print(value, value2)
```

```output
10 -1
```


**Known limits.** Parameters have no default values (except the last allocator), and arguments are not named (except when
building a struct). There are no closures over variables. A generic function pointer comes after 1.0.

**Likely errors.**

A parameter is read-only (since 0.20.0): a function that changes it takes it with `&`, and the caller passes `&n`.

```meem
func bump(x i64):
    x += 1

func main():
    n = 1
    bump(n)
    print(n)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0565] line 2:5 - the parameter 'x' is read-only and '+=' changes it
   2 |     x += 1
     |     ^
  hint: if the change is meant for the caller write it a reference: x &i64 in the signature and &value at the call site. And if it is a working variable take a local copy: m = x.
```


