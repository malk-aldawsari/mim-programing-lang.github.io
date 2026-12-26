# Functions

**The rule.** `func name(param type, ...) return_type:` then the body. A function that returns no value is written with no return type: `func log(m str):`
(since 0.20.1), and so is a function type: `func(str)`. Writing `void` is a compile error (`E0587`, since 0.20.2). A function lives at the
top level only (no nested functions), and any function in the file can call it, whatever their order. Every path of a function with a return type ends with `return`,
or it is a **compile error** (`E0266`; it was a warning until 0.17.0).

- **The implicit generic function** (a formal rule since 0.11.0): a parameter whose type is a container kind with no element type (`q list`, `d map`) makes
  the function copied for each argument type it is called with, and the type it returns is inferred for each copy. It is a shorthand for the generic types that came into the language in 0.15.0 (`func
  f[T](q list[T])`, [14-generics.md](14-generics.md)), not a second way. It cannot be taken as a value (a function pointer has fixed types).
- **A parameter is read-only, and `&` lets a function change it** (since 0.20.0). A function does not assign to its parameter, does not change a field or an item
  of it, and does not change it with a builtin (`append`, `insert`, `sort`, `reverse`, `remove`, `free`); otherwise it is a **compile error** (`E0565`).
  To let the caller see a change, write `&T` in the signature and `&` at the call:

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

- `&` goes in both places: the signature says the function changes it, and the call says that this very value is changed. Leaving it out of
  one of them is a compile error (`E0568` and `E0569`). To use a parameter as a working variable, make a local copy: `m = n` (and for a container `m = copy(q)`).
- An ordinary parameter is passed like an assignment: a list and a map are handles that share their items, and a struct and an array are copied. `&`
  makes the caller's own slot the parameter's slot, so every change shows in it (even a list growing).
- A reference is a loan and is not stored: `&` is written on an argument only, not in the type of a variable or a field or in a return type (`E0572`); its place is a variable
  or a field of one (`E0571`), and its type is exactly the parameter's type, with no widening (`E0570`). Manual memory stays with `pointer[T]`
  ([08-memory.md](08-memory.md)).
- A last parameter of type `allocator` may be left out: the default is passed ([08-memory.md](08-memory.md)).
- Recursion is allowed; a full stack is a runtime error, not a crash.
- **Function pointers** (since 0.7.0): the type `func(i64) i64`, and the value is the name of a defined function with no parentheses; it is called through the name of a variable or parameter, or through an expression (since 0.8.0): `q[0](x)`, `z.f(x)`, `pick(1)(9)`.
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
    print(akbr_item([3, 9, 2]), " ", apply(double, 21), " ", factorial(10))
```

```output
9 42 3628800
```

Calling an expression (since 0.8.0): an element of a list of functions, a field of type `func`, and the result of a function that returns a function:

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
    print(q[0](5), " ", z.f(7), " ", pick(1)(9))
```

```output
10 49 81
```



**Pointers to functions that may fail** (since 0.14.0, and in the 0.19.0 form): `func(i64) (i64, error?)` as the type of a variable, a field, a parameter or a map value, and a call through it is unpacked and checked like any call (`value, err = f(5)`). Matching is exact about failing (an `i64` function cannot be assigned to `func(i64) (i64, error?)`), and an external function cannot be taken as a value.

```meem
errors:
    negative
func double_positive(x i64) (i64, error?):
    if x < 0:
        return error.negative with x
    return x * 2, nil

func main():
    handlers map[str, func(i64) (i64, error?)] = {"double": double_positive}
    f = handlers["double"]
    value, err = f(5)
    if err != nil:
        value = -1
    value2, err = f(-3)
    if err != nil:
        value2 = -1
    print(value, " ", value2)
    free(handlers)
```

```output
10 -1
```


**Known limits.** No default parameter values (except the last allocator), and no named arguments (except to build structs). No closures over variables.
A generic function pointer (one whose parameter type is itself a type parameter) comes after 1.0.

**Possible errors.**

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


