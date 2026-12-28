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
| `char` | one code point | `'m'`, and an item of a text `n[0]` |
| `bool` | `true` or `false` | |
| `nil` | the absence of a value | assigned only to an optional type `T?` and to `pointer[...]`, `raw_pointer` and `c_str` |
| `T?` | a `T` or `nil` (since 0.11.0) | `i64?`, `str?`, `list[str]?`... checked before it is used as a `T`: below |
| `list[T]` | items of one type; it grows | **one owner**: `b = q` gives the list away, or is a name for reading; `copy(q)` makes another ([08-memory.md](08-memory.md)) |
| `map[K, V]` | keys that are `str`, a sized integer, `char`, `bool`, or a struct or enum whose hash is derived | one owner, as a list; iteration follows insertion order |
| `array[T, length]` | a fixed size | **by value**: copied on assignment |
| a struct | named fields ([06-structs.md](06-structs.md)) | by value |
| `pointer[T]`, `raw_pointer` and `slice[T]` | the low-level layer ([09-low-level.md](09-low-level.md)) | |
| `allocator` | a memory allocator ([08-memory.md](08-memory.md)) | |
| `func(types) type` | a function pointer ([05-functions.md](05-functions.md)) | since 0.7.0 |

The names `count` and `float` **were removed** (0.12.0, `E0456`): write the width (`i64` and `f64` in most cases). Every width
is a full value type: a variable, a parameter, a return type, a field, an item of a list, a map or an array, and (the
integers) a map key. A text is read as a number with `value, err = parse(n, i64)` and then a check of `err`.

```meem
func main():
    x i64 = 7
    k = f64(x) / 2       // an integer and a fraction do not mix without a conversion (since 0.12.0)
    names list[str] = []
    append(names, "meem")
    b = copy(names)
    append(b, "noon")
    m array[i64, 2] = [1, 2]
    n = m
    n[0] = 9
    print(k, " ", names, " ", m, " ", n)
```

```output
3.5 [meem] [1, 2] [9, 2]
```


**The optional type** (since 0.11.0). `T?` is a `T` or `nil`, and it is not used as a `T` before a check:
- inside `if x != nil:` the type of `x` is `T`; so it is after `if x == nil:` with `return`, `stop`, `skip` or `panic`, and
  inside `loop x != nil:`. The narrowing is for a variable or a parameter, and assigning a value that may be nil ends it.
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
    print(first_even([1]), " ", none_here, " ", find("meem", "y"))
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
    free(points)
```

```output
4
nil
```


**Tuples and several return values** (since 0.14.0, [../../design-types-survey.md](../../design-types-survey.md) section 3). A tuple is a struct with no name, written with its fields and their types: `(outside i64, rest i64)`, two fields or more. It is written wherever a type is (a return type, a variable `zz (x i64, y i64) = (3, 4)`, a parameter, an item of a list or a map), and its value `(a, b)` takes its type from its place. It is taken apart with `e, b = f()` (`_` for a field you do not want) and in `loop (x, y) in ...`, a field is read as `n.outside`, and it prints as `(outside: 3, rest: 1)`. Two tuples with the same names and types in the same order are one type. With an error (0.19.0): `func f() (a i64, b i64, error?)`, then `e, b, err = f()` and a check of `err`.

```meem
func section(a i64, b i64) (outside i64, rest i64):
    return (a / b, a % b)

func main():
    e, b = section(17, 5)
    n = section(9, 4)
    print(e, " ", b, " ", n, " ", n.outside)
    places list[(x f64, y f64)] = [(1.0, 2.0), (3.5, 0.5)]
    loop (x, y) in places:
        print(x + y)
    free(places)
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
between the quotes is **full UTF-8** (Arabic, Chinese or emoji). `len` counts characters, not bytes:

```meem
func main():
    greeting = "Hello"
    arabic = "مرحبا بالعالم"
    chinese = "你好世界"
    emoji = "🌍🚀"
    print(greeting, " | ", arabic, " | ", chinese, " | ", emoji)
    print(len(arabic), " ", byte_len(arabic), " ", len(chinese), " ", byte_len(chinese))
    mixed = greeting + " / " + arabic
    print(mixed, " ", len(mixed))
    free(mixed)
```

```output
Hello | مرحبا بالعالم | 你好世界 | 🌍🚀
13 25 4 12
Hello / مرحبا بالعالم 21
```

**Text by bytes** (since 0.14.0): `len`, `sub`, `find` and `n[i]` go by character, for text as a value; `byte_len`, `byte_at`, `byte_slice` (a view whose ends fall on UTF-8 character boundaries) and `find_byte` go by byte, for text as data; `bytes` and `str_from_bytes` go between a text and a `slice[byte]`. Numbers are also written in hexadecimal, `0xFF`, and in binary, `0b1010`.

```meem
func main():
    danger:
        n = "meem: 3"
        print(len(n), " ", byte_len(n), " ", byte_at(n, 0), " ", find_byte(n, ":"), " [", byte_slice(n, 0, 6), "]")
        sh = bytes(n)
        value, err = str_from_bytes(sh)
        if err != nil:
            value = "?"
        print(len(sh), " ", value)
        free(sh)
        print(0xFF, " ", 0b1010, " ", 0x10 | 0b1)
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

