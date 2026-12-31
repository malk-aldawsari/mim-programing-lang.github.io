# Generics: functions, structs and enums

**The feature (functions since 0.15.0, structs and enums since 0.16.0).** `func name[T](...)` declares a generic function, and
`struct name[T]:` and `enum name[T]:` a generic type, with one type parameter or more. The compiler copies each of them for every
combination of types it is used with, at no cost while the program runs: a copy is what you would have written with the concrete types.

## The form

```
func name[T](param T, ...) T:
    ...
```

- The type parameters go between `[` and `]`, separated by commas; their names are capital letters or short words (by custom `T`, `U` and `K`).
- They are written in the types of parameters and in the return type like any other type.
- **No new reserved words:** `[` and `]` are punctuation that was already there.

## Example: a function with one type parameter

```meem
func max[n](a n, b n) n:
    if a > b:
        return a
    return b

func main():
    print(max(10, 20))
    print(max(1.5, 0.5))
```

```output
20
1.5
```

The call `max(10, 20)` makes a copy for integers, and `max(1.5, 0.5)` a copy for fractions (`fn_max_1` and `fn_max_2` in the generated code); each copy is independent and worked out with its own types.

## Example: two independent type parameters

```meem
func swap[n, m](a n, b m) m:
    return b

func main():
    print(swap(100, "text"))
    print(swap("text", 3.14))
```

```output
text
3.14
```

## Checking the types

Types are checked inside each copy, not in the function's definition. If you call it with types that do not support the operation it needs (`>` between two lists, for example), the compiler reports the error at the call.

---

# Generic structs (0.16.0)

`struct name[T]:` declares a struct whose type parameters are written in the types of its fields:

```meem
struct pair[a, b]:
    first a
    second b

func main():
    zz = pair("Oscar", 31)
    print(zz.first, zz.second)
```

```output
Oscar 31
```

**Building one infers the type parameters from the values of the fields**, as a function infers its types from its arguments.
`pair[str, i64]` and `pair[f64, bool]` are **two different types**, each with its own copy and layout in memory.

## Explicit type parameters

When the values do not settle the parameters (an empty list, for example), they are written in square brackets before the round ones:

```meem
struct box[n]:
    items dynlist[n]

func main():
    y = box[i64](dynlist[i64]())
    append(y.items, 7)
    print(len(y.items), y.items[0])
```

```output
1 7
```

A comma inside `[` after the name of a generic type is not an index, so there is no ambiguity: `pair[str, f64]("length", 2.5)`.

## A generic type in signatures and fields

It is written with its concrete parameters like any other type:

```
func first_pair(w pair[str, i64]) str:
    return w.first
```

## Recursion

A generic struct names itself **through a pointer or a list** with the same parameters, not with a type built from them:

```
struct node[n]:
    value n
    next pointer[node[n]]
```

In `struct x[n]: inside pointer[x[list[n]]]` every copy asks for a copy with a bigger type, so the copying never ends: the
compiler refuses it with the message `E0508` at depth 10.

---

# Generic enums (0.16.0)

`enum name[T]:` declares a tagged union whose type parameters are in the fields of its members:

```meem
enum result[n]:
    done(value n)
    fail(line i64)

func show(r result[i64]):
    match r:
        case result.done(q):
            print("done:", q)
        case result.fail(x):
            print("failed on line", x)

const r = result.done(2.5)          // T = f64, from the field

func main():
    show(result[i64].done(5))
```

```output
done: 5
```

- The explicit form is `result[i64].done(5)`; `result.done(5)` infers the parameter from the field's type.
- **In a `match` the template's name is written with no parameters** (`case result.done(q)`), as in the definition, and the type of
  the name `q` is the field's type in that copy.
- Completeness is checked for each copy as for an ordinary tagged union (see [12-enums.md](12-enums.md)).

## A member with no fields

It is written with no brackets, and **takes its type from where it is put** (since 0.22.1): a declared type, a parameter, a return, a field,
an item, a value of a map, the other side of `==`, and a `case`.

```meem
enum Slot[T]:
    empty
    full(value T)

struct locker:
    left Slot[str] = Slot.empty
    right Slot[str] = Slot.empty

func first(q list[i64]) Slot[i64]:
    if len(q) == 0:
        return Slot.empty
    return Slot.full(q[0])

func main():
    match first([]):
        case Slot.empty:
            print("nothing there")
        case Slot.full(n):
            print(n)
    a = locker(Slot.full("coat"))
    print(a.left == Slot.empty, a.right == Slot.empty)
```

```output
nothing there
false true
```

Where nothing says which type it is, write it:

```meem
enum Slot[T]:
    empty
    full(value T)

func main():
    s = Slot.empty
    print(s == Slot[i64].empty)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0506] line 6:13 - could not infer the type parameter 'T' in 'Slot'
   6 |     s = Slot.empty
     |             ^~~~~
  hint: 'empty' has no fields, and nothing here says which Slot it is. write the type: Slot[i64].empty   or   x Slot[i64] = Slot.empty
```

The library has no `choice[n]` and no `result[n, e]`: the language already has `T?` and `(T, error?)`.

---

# The names and the number of copies

- **The names of copies are fixed**, made from the types and not from a counter: `pair[str,i64]`. The IR and the traces can be
  read, and the names stay the same from one build to the next.
- **One copy for each combination** in the whole program, and what is not used is not generated.
- Above **256 copies** for one name it is reported with `--warn-unproven` (`E0514`): each copy is separate code in the built file.

---

# The derived comparison: `==` and `<` for structs (0.20.0)

Since 0.20.0 there is **no `trait` and no `impl`**: the comparison is derived from the shape of the type with no declaration. A
generic function takes its type parameter **with no constraint** and is checked **when it is copied**: called with a type that
does not support the operation, the error shows on the line inside the function that uses it.

## The derivation

```meem
struct point:
    x i64
    y i64

func main():
    a = point(1, 2)
    print(a == point(1, 2), a < point(1, 3), a != point(3, 4), a >= point(1, 2))
```

```output
true true true true
```

- `==` is **automatic for a struct**: every field is equal.
- `<` is **automatic too, by the fields in the order they are defined**: the first field that differs decides.
- `>`, `<=` and `>=` are built from `<`, and `!=` from `==`.
- **A field that is a struct is compared by the same derivation** (nested, field by field).
- **Your own function comes first**: `func ==(a T, b T) bool` or `func <(a T, b T) bool` in the module takes the place of the
  derivation, for the struct itself and for a field whose type is that struct.

## A field that is not compared: a compile error

A struct with a field that is not compared (a list, an array, a map, a pointer, a slice or an optional value) gets no comparison,
and the first comparison on it is **a compile error that names the field** (`E0580`):

```
[semantic error E0580] 7:9 - 'struct holder' cannot be compared with '==': the field 'items' of type 'list[i64]' cannot be
  hint: the comparison of a struct is derived field by field, and 'holder.items' has no comparison. ...
```

The way out: compare the fields that can be compared one by one, or write a `func ==` for the type.

## Enums

- An enum **with no fields** is an integer: it is equal, ordered and hashed as one.
- **A tagged union** (a member with fields): `==` and `!=` are derived by the tag and then the fields, and its members have **no
  order** (`<` is the compile error `E0581`; the way out is `match` or a function you write).

## A generic function with no constraint

```meem
func min[n](a n, b n) n:
    if a < b:
        return a
    return b

func main():
    print(min(7, 3), min("b", "a"))
```

```output
3 a
```

Called with a type that has no order, the error shows on `a < b` inside `min`, not on its signature.

## Your own type as a map key

A struct **whose every field is hashed** (an integer, a text, a character, a boolean, an enum, or a struct like it) is a map key
with no declaration: its fields are hashed and compared, a text field **by its bytes and not by its pointer**. A tuple and an enum with
fields are keys in the same way. The map keeps its own copy of the texts in the key (since 0.22.1).

```meem
struct key:
    number i64
    name str

func main():
    d = dynmap[key, i64]()
    d[key(1, "A")] = 10
    print(len(d), d[key(1, "A")])
```

```output
1 10
```

A fraction field (`f32`/`f64`) is not hashed, so a struct with one is not a key (`E0248`), although it is compared.

---

# Limits

- **No dynamic polymorphism**: a generic is a template copied for each combination of types; for values of different types use an enum with fields.
- **No constraints on type parameters** since 0.20.0: the check is made on copying, so the error names the line that does the operation.
- **No generics in a `cstruct` or an `extern`** (`E0511` and `E0515`): C's layout and a C function's signature are one fixed type.
- A pointer to a generic function (taking it as a value without a call) is not supported.
- **Explicit type parameters** are written on a struct and on an enum's member, qualified or not, since 0.21.0: `lib.Box[i64](4)`,
  `lib.Result[i64].done(5)`, `lib.Pair[str, i64].both("a", 1)`. On a call of a function (`fn[i64](4)`) they are not supported:
  inference is enough, and the `collections` library is built on it.
- **A qualified generic type is written as a type since 0.17.3**: `collections.Stack[i64]` in a declaration, a parameter, a return
  type, a field and inside `pointer[...]`, and with a type parameter too (`collections.Stack[T]` in a generic function).
