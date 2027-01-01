# Enums

**The rule (since 0.7.0).** `enum name:` at the top level, and then one member per line. The name is a type, a member is
`name.member`, and its number is its position from 0. The decision and its details are in [../../enums.md](../../enums.md).

| Operation | What it does |
|---|---|
| `==` and `!=` | between two values of the same enum |
| `print(l)` and `str(l)` | the member's name |
| `i64(l)` | the member's number |
| `color(n)` | the member by its number: `(color, error?)`, with `error.OutOfRange` for a number that is no member |
| `match l:` | without `case _` every member must be named (a compile error names the missing ones); a function whose `match` is complete and returns in every branch needs no other `return` |
| `loop l in color:` | the members in the order they are defined (since 0.8.0) |
| a payload | `circle(radius f64)`, and names of one type share it: `units(name, unit str)` (since 0.25.0). Its types may be defined below the enum |
| a map key | `map[color, i64]` and `{color.red: 1}` (since 0.8.0) |
| in an imported module | `color` alone if no two modules have it, and `module.color.red` always, in `case` as well; an enum with no `pub` is not exported |

```meem
enum Signal:
    red
    yellow
    green

func next(a Signal) Signal:
    match a:
        case Signal.red:
            return Signal.green
        case Signal.green:
            return Signal.yellow
        case Signal.yellow:
            return Signal.red

func main():
    a = Signal.red
    loop step in range(0, 4):
        print(str(step) + ":", a, "(" + str(i64(a)) + ")")
        a = next(a)
    value = Signal(1) iferr:
        value = Signal.red
    value2 = Signal(9) iferr:
        value2 = Signal.red
    print(value, value2)
```

```output
0: red (0)
1: green (2)
2: yellow (1)
3: red (0)
yellow red
```

A `loop` over the enum, and a map keyed by it (since 0.8.0):

```meem
enum day:
    seven
    one
    two

func main():
    hours = dynmap[day, i64]()
    loop i in day:
        hours[i] = 8 - i64(i)
    print(hours, hours[day.one])
```

```output
{seven: 8, one: 7, two: 6} 7
```



**Member values and the enum's width** (since 0.14.0). `enum name: u8` sets the width (a sized integer; `i32` when it is left out), and `member = 5` a value (an integer literal, which may be negative or hexadecimal). A member with no value has its position, or the one before it plus 1 after a member with a value (as in C). An enum is stored as its member's value: `i64(l)` is the value, `color(n)` goes by value, `loop` by the order of definition, and it is a field of a `cstruct` (binary files, and C).

```meem
enum state: u16
    done = 200
    NotFound = 404
    server_error = 500
enum dir: i8
    left = -1
    middle
    right

func main():
    hh = state.NotFound
    value = state(500) iferr:
        value = state.done
    print(hh, i64(hh), size_of(state), value)
    loop a in dir:
        print(a, "=", i64(a))
```

```output
NotFound 404 2 server_error
left = -1
middle = 0
right = 1
```


```meem
enum color: u8
    red = 300

func main():
    print("not reached")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0481] line 2:5 - the value of the member 'red' (300) is outside the range of 'u8' (0 to 255)
   2 |     red = 300
     |     ^~~
  hint: widen the enum (enum Name: i64) or make the value smaller.
```


**The tagged union** (since 0.15.0). Fields after a member's name, `member(name type, ...)`, make the enum a tagged one: each member carries different data. It is built with `Enum.member(value, ...)` and taken apart with `case Enum.member(name, ...):`; for an imported one `case module.Enum.member(name, ...):` works too (since 0.20.3). The tag is always an i64 (a tagged enum's width is not set). A member with no fields is written in `case` with no brackets. A tagged enum does not hold itself by value (use `pointer[...]`).

```meem
enum shape:
    circle(radius f64)
    rect(z f64, t f64)
    point_only

func area(sh shape) f64:
    match sh:
        case shape.circle(radius):
            return 3.14159 * radius * radius
        case shape.rect(z, t):
            return z * t
        case shape.point_only:
            return 0.0
    return 0.0

func main():
    print(area(shape.circle(1.0)))
    print(area(shape.rect(3.0, 4.0)))
    print(area(shape.point_only))
```

```output
3.14159
12.0
0.0
```

The name `_` skips a field without making a variable:

```meem
enum result:
    passed(value i64)
    fail(cause str, code i64)

func show(n result):
    match n:
        case result.passed(q):
            print("passed:" + str(q))
        case result.fail(_, code):
            print("failed:" + str(code))

func main():
    show(result.passed(42))
    show(result.fail("error", 404))
```

```output
passed:42
failed:404
```

**Known limits.** Since 0.20.0 `==` and `!=` between two values of a **tagged union** are derived, by the tag and then the
fields, with no declaration, when every field has a comparison (`E0580` names the one that does not). `x == Shape.empty`, with a member
that has no fields, always works. (Before 0.22.1 a text in a field was compared by its address, so two equal values could be unequal.) Its members have **no order**: `<` is a compile error (`E0581`), and the way out is `match` or a
`func <` of your own ([14-generics.md](14-generics.md)). An enum with no fields is an integer and is ordered as one.
Errors are not an enum: their set is open and shared by the whole program ([13-errors.md](13-errors.md)).

**Likely errors.**

```meem
enum Signal:
    red
    green

func main():
    a = Signal.red
    match a:
        case Signal.red:
            print("stop")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0388] line 7:5 - the 'match' on the enum 'Signal' does not name: green
   7 |     match a:
     |     ^~~~~
  hint: name every member in a 'case', or add  case _:  for the rest.
```

