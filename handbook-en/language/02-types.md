# Types

**The rule.** Every value has a type known when the program is compiled. A variable's type is fixed by its first assignment,
or written after its name: `x i64 = 3`. Numbers come with their widths (since 0.12.0,
[../../design-numerics.md](../../design-numerics.md)): **safe widening is implicit** (`i32` to `i64`, `byte` to `i32`,
`f32` to `f64`), **narrowing names the type and its range is checked** (`i8(n)`), and **mixing two types that no one type
holds is a compile error** (an integer and a fraction: `f64(x) / 2`). A literal takes the type that is wanted, and whether it
fits is checked when the program is compiled
([../../semantics.md](../../semantics.md)).

| Type | Value | Notes |
|---|---|---|
| `i64` (and `i8` `i16` `i32`) | a signed integer of its width | the type of an integer literal, of lengths and of indexes; overflowing the width is a runtime error (it wraps in `--fast`, and with `wrapping_add` and its siblings) |
| `u8` .. `u64`, and `byte` (= `u8`) | an unsigned integer | `-` on it is a compile error |
| `f64` (and `f32`) | an IEEE-754 fraction of its width | the type of a fraction literal (`2.5`, `1e10`); `1 / 2` is an integer, `1 / 2.0` a fraction; a fraction becomes an integer with a named rounding: `math.trunc/floor/ceil/round` |
| `str` | UTF-8 bytes that do not change | length and indexing count code points; `+` only between two texts; never `nil` (since 0.11.0) |
| `char` | one code point | `'m'`, and an item of a text `n[0]`; `i64(c)` is its number, and `char(code)` goes back: a `char?`, nil when the number is no character |
| `bool` | `true` or `false` | |
| `nil` | the absence of a value | assigned only to an optional type `T?` and to `pointer[...]`, `raw_pointer` and `c_str` |
| `T?` | a `T` or `nil` (since 0.11.0) | `i64?`, `str?`, `list[str]?`... checked before it is used as a `T`: below |
| `list[T]` | `[1, 2]`: items of one type | never changes, so any number of names may hold it ([08-memory.md](08-memory.md)) |
| `dynlist[T]` | `dynlist(1, 2)`, and empty `dynlist[str]()` | changes and grows; **one owner**, and `b = q` moves it (since 0.22.0) |
| `map[K, V]` | `{"a": 1}`: keys that are `str`, a sized integer, `char`, `bool`, or a tuple, a struct or an enum whose hash is derived | never changes; iteration follows insertion order |
| `dynmap[K, V]` | `dynmap("a": 1)`, and empty `dynmap[str, i64]()` | the map that changes; one owner, like `dynlist` |
| `(A, B)` | `(1, "a")`: a tuple | never changes; `t[0]`, and `a, b = t`; below |
| `array[T, length]` | a fixed size | **by value**: copied on assignment. Of numbers it starts at zero with no value: below |
| a struct | named fields ([06-structs.md](06-structs.md)) | by value |
| `pointer[T]`, `raw_pointer` and `slice[T]` | the low-level layer ([09-low-level.md](09-low-level.md)) | |
| `allocator` | a memory allocator ([08-memory.md](08-memory.md)) | |
| `func(types) type` | a function pointer ([05-functions.md](05-functions.md)) | since 0.7.0 |

The names `count` and `float` **were removed** (0.12.0, `E0456`): write the width (`i64` and `f64` in most cases). Every width
is a full value type: a variable, a parameter, a return type, a field, an item of a list, a map or an array, and (the
integers) a map key. A text is read as a number with `value = try parse(n, i64)`, or `value = parse(n, i64) iferr:` ([13-errors.md](13-errors.md)).

```meem
func main():
    x i64 = 7
    k = f64(x) / 2       // an integer and a fraction do not mix without a conversion (since 0.12.0)
    names = dynlist[str]()
    append(names, "meem")
    b = copy(names)
    append(b, "noon")
    m array[i64, 2] = [1, 2]
    n = m
    n[0] = 9
    print(k, names, m, n)
```

```output
3.5 [meem] [1, 2] [9, 2]
```


## A part of a list

`q[from:to]` (since 0.24.0) is a part of a `list`, a `dynlist` or an `array`, read in its place with no copy. `q[from:]` goes to the end, and `q[:to]` starts at the beginning. It is written in
three places: an argument for a parameter of type `list[T]`, what a `loop` goes over, and inside `copy(...)`.

```meem
func total(q list[i64]) i64:
    sum = 0
    loop z in q:
        sum += z
    return sum

func main():
    q = dynlist(5, 1, 4, 2)
    print(total(q[1:3]), total(q[2:]), total(q[:1]), total(q[len(q):]))
    loop z in q[2:]:
        print(z)
    last_two = copy(q[2:])
    append(last_two, 9)
    print(last_two, q)
```

```output
5 6 5 0
4
2
[4, 2, 9] [5, 1, 4, 2]
```

- **It is not kept.** A part has no name, is not stored or returned, and is not lent with `&`: `copy(q[1:])` makes a list of your own.
- **The list does not change while its part is read**: not inside the loop that goes over it, and not in the same call: `f(q[1:], remove(q, 0))` is a compile error.
- **The ends are checked** when the program runs: `0 <= from <= to <= len(q)`. `q[len(q):]` is an empty part. There are no negative places: all but the last is `q[:len(q) - 1]`.
- A part of a text is `sub` and `byte_slice`, below.

## An array starts at zero

An array of numbers, `byte` or `bool`, or of a struct whose fields are all of these, may be written with no value (since 0.24.0). It starts at zero, and at `false`, every time the line runs:

```meem
struct Cell:
    count i64
    seen bool

func main():
    counts array[i64, 10]
    loop digit in [3, 1, 3]:
        counts[digit] += 1
    grid array[array[i64, 3], 2]
    cells array[Cell, 2]
    cells[1].seen = true
    print(counts, grid, cells)
```

```output
[0, 1, 0, 2, 0, 0, 0, 0, 0, 0] [[0, 0, 0], [0, 0, 0]] [Cell { count: 0, seen: false }, Cell { count: 0, seen: true }]
```

A field of a struct that is such an array may be left out when the struct is built, and it starts at zero too (since 0.25.0).

Every other type has no zero of its own, so its value is written: `names array[str, 2] = ["", ""]`. A variable that is not an array always takes a value: `n i64 = 0`.

**Room before the items.** `reserve(q, n)` (since 0.24.0) makes room for `n` items in all in a `dynlist` or a `dynmap`, so that adding them does not move the list again and again. The length does not
change, a smaller `n` does nothing, and a negative one is a runtime error.

**The optional type** (since 0.11.0). `T?` is a `T` or `nil`, and it is not used as a `T` before a check:
- inside `if x != nil:` the type of `x` is `T`; so it is after `if x == nil:` with `return`, `stop`, `skip` or `panic`, and
  inside `loop x != nil:`. The check counts at once in the same condition, `if x != nil and len(x) > 1:`, and after `or`:
  `if x == nil or len(x) == 0:` (since 0.22.0).
- It works on a variable, a parameter, and a field: after `if t.due != nil:` the type of `t.due` is `T`. Assigning to it or to what
  holds it, or lending that with `&`, ends it.
- A fallback is written out: `if x == nil:` and then `x = fallback` (`x iferr fallback` was removed in 0.19.0).
- `print(x)` prints the value or `nil`. A `T?` field of a struct with no value starts as `nil`.
- **`==` between two optional values is a compile error** (`E0537` since 0.17.3): narrow first (`if x != nil:`), or give
  each its value before comparing. Comparing with `nil` itself is supported.
- What returns an absence in the library: `find` (`i64?`), `read_line()` (`str?`: nil at the end of the input), and `os.env` and `from_c_str` (`str?`).
- A struct and a tuple may be optional since 0.14.0 (`point?`); an array and a slice may not. Pointers take `nil` without `?` (as C pointers do).

```meem
func first_even(q list[i64]) i64?:
    loop n in q:
        if n % 2 == 0:
            return n
    return nil

func main():
    x = first_even([1, 6, 3])
    if x != nil:
        print(x * 10)
    none_here = first_even([1])
    if none_here == nil:
        none_here = -1
    print(first_even([1]), none_here, find("meem", "y"))
```

```output
60
nil -1 nil
```

**The optional struct** (since 0.14.0): a function returns a struct or nil, and the check is that of any `T?`.

```meem
struct point:
    x i64
    y i64
func first_positive(q list[point]) point?:
    loop n in q:
        if n.x > 0:
            return n
    return nil

func main():
    points list[point] = [point(-1, 2), point(3, 4)]
    m = first_positive(points)
    if m != nil:
        print(m.y)
    print(first_positive([point(-5, 0)]))
```

```output
4
nil
```


**Tuples and several return values.** `(1, "a")` is a tuple of type `(i64, str)`, with two items or more. An item is read by a number written
in the program, `t[0]`, and that number is checked when the program is compiled; or all are taken at once, `a, b = t`, with `_` for one you
do not want. Names are optional: `(outside i64, rest i64)` gives `n.outside`, and either every item has a name or none has. A tuple is
written wherever a type is: a return type, a parameter, a field, an item of a list, a key of a map. It never changes. `==` and `<` compare
item by item. It is also taken apart in `loop (x, y) in points:`, and prints as `(1, a)`. `(5)` is only a number in brackets. A tuple that holds a `dynlist` moves like one ([08-memory.md](08-memory.md)).

```meem
func bounds(q list[i64]) (i64, i64):
    low, high = (q[0], q[0])
    loop z in q:
        if z < low:
            low = z
        if z > high:
            high = z
    return low, high

func main():
    t = bounds([4, 1, 7])
    print(t, t[1], t == (1, 7), t < (2, 0))
    seen = {(1, 2): "a"}
    print(seen[(1, 2)])
```

```output
(1, 7) 7 true true
a
```

With names:

```meem
func section(a, b i64) (outside i64, rest i64):
    return a / b, a % b

func main():
    e, b = section(17, 5)
    n = section(9, 4)
    print(e, b, n, n.outside)
    places list[(x f64, y f64)] = [(1.0, 2.0), (3.5, 0.5)]
    loop (x, y) in places:
        print(x + y)
```

```output
3 2 (outside: 2, rest: 1) 2
3.0
4.0
```


**A strong new type, as a pattern** (no new feature): a struct with one field makes metres and seconds two types that do not mix, and the code generated for it is that of `f64` itself ([../../design-types-survey.md](../../design-types-survey.md), experiment 7).

```meem
struct Metre:
    q f64
struct Second:
    q f64
func speed(m Metre, duration Second) f64:
    return m.q / duration.q

func main():
    print(speed(Metre(100.0), Second(8.0)))
```

```output
12.5
```


```meem
struct Metre:
    q f64
struct Second:
    q f64
func speed(m Metre, duration Second) f64:
    return m.q / duration.q

func main():
    print(speed(Second(8.0), Metre(100.0)))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0179] line 9:17 - the argument for the parameter 'm' in the function 'speed' must be of type 'struct Metre' but 'struct Second' was passed
   9 |     print(speed(Second(8.0), Metre(100.0)))
     |                 ^
  hint: 'Metre' and 'Second' are two different structs even when their fields match: a struct's type is its name, not the shape of its fields. Build the value with Metre(...).
```


**A text is in any language** (0.19.1). Meem is a general-purpose language: its keywords and library are English, and what is
between the quotes is **full UTF-8** (Greek, Russian or any other script). `len` counts characters, not bytes:

```meem
func main():
    greeting = "Hello"
    french = "déjà vu"
    greek = "Καλημέρα"
    russian = "Привет"
    print(greeting, "|", french, "|", greek, "|", russian)
    print(len(french), byte_len(french), len(greek), byte_len(greek))
    mixed = greeting + " / " + greek
    print(mixed, len(mixed))
```

```output
Hello | déjà vu | Καλημέρα | Привет
7 9 8 16
Hello / Καλημέρα 16
```

**Text by bytes** (since 0.14.0): `len`, `sub`, `find` and `n[i]` go by character, for text as a value; `byte_len`, `byte_at`, `byte_slice` (a view whose ends fall on UTF-8 character boundaries) and `find_byte` go by byte, for text as data; `bytes` and `str_from_bytes` go between a text and a `slice[byte]`. Numbers are also written in hexadecimal, `0xFF`, and in binary, `0b1010`.

```meem
func main():
    danger:
        n = "meem: 3"
        print(len(n), byte_len(n), byte_at(n, 0), find_byte(n, ":"), "[" + byte_slice(n, 0, 6) + "]")
        sh = bytes(n)
        value = str_from_bytes(sh) iferr:
            value = "?"
        print(len(sh), value)
        free(sh)
        print(0xFF, 0b1010, 0x10 | 0b1)
```

```output
7 7 109 4 [meem: ]
7 meem: 3
255 10 17
```


**Generic types** (since 0.15.0 for functions, 0.16.0 for structs and enums) and **the derived comparison** (since 0.20.0) are in
[14-generics.md](14-generics.md): `struct pair[a, b]:`, `enum result[n]:` and `func max[n](...)`.
**Tagged unions** (an enum whose members carry fields, since 0.15.0) and plain enums are in [12-enums.md](12-enums.md).

**Known limits.** A parameter of a container kind with no item type (`q list`) stays a short form of a generic, not a second way
([05-functions.md](05-functions.md)).
comparing an integer with a fraction above 2^53 is approximate. Indexing a text by character (`n[i]`) costs time in
proportion to its length: the text is UTF-8, and reaching character number i counts from the start. To go over a whole text
use `loop ch in n` ([../../strings-and-print.md](../../strings-and-print.md)).

**Likely errors.**

```meem
func main():
    q = dynlist(1, 2, 3)
    rest = q[1:]
    print(rest)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0699] line 3:13 - q[1:] is read in its place, and is not kept: it is an argument for a list[T], what a 'loop' goes over, or inside copy(...)
   3 |     rest = q[1:]
     |             ^
  hint: to keep it take a copy:  copy(q[1:])
```

```meem
func main():
    names array[str, 4]
    print(names)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0700] line 2:5 - 'names' has no value, and 'str' has no zero to start at
   2 |     names array[str, 4]
     |     ^~~~~
  hint: write the 4 items:  names array[str, 4] = [...]  . or use a list:  dynlist[str]()  and append to it.
```

```meem
func main():
    x = 1
    x = "text"
    print(x)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0408] line 3:5 - cannot assign a value of type 'str' to the variable 'x' of type 'i64'
   3 |     x = "text"
     |     ^
  hint: strings are not turned into numbers on their own.
```

