# Generics: functions, structs and enums

**The feature (functions since 0.15.0, structs and enums since 0.16.0).** `func name[T](...)` declares a generic function, and `struct Name[T]:`
and `enum Name[T]:` a generic type, with one type parameter or more; the compiler copies each of them for every combination of types it is used with,
with no run-time cost: the copy is as if you had written it with the concrete types.

## The form

```
func name[T](param T, ...) T:
    ...
```

- Type parameters go between `[` and `]`, separated by commas; their names are capital letters or short words (by convention `T`, `U` and `K`).
- They are written in the parameter types and the return type like any other type.
- **No new reserved words:** `[` and `]` are existing punctuation.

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

The call `max(10, 20)` creates a copy for integers internally, and the call `max(1.5, 0.5)` a copy for floats (`fn_max_1` and `fn_max_2` in the generated code); each copy is separate and computed with its own types.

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

## Type checking

Types are checked inside each copy, not in the function's definition. If you call it with types that do not support the operation it needs (`>` between two structs, for example), the compiler reports the error at the call.

---

# Generic structs (0.16.0)

`struct Name[T]:` declares a struct with type parameters written in the types of its fields:

```meem
struct pair[a, b]:
    first a
    second b

func main():
    zz = pair("Oscar", 31)
    print(zz.first, " ", zz.second)
```

```output
Oscar 31
```

**Construction infers the type parameters from the field values**, just as a function infers its types from its arguments. `Pair[str, i64]`
and `Pair[f64, bool]` are **two different types**, each with its own copy and its own layout in memory.

## Explicit type arguments

When the values do not settle the parameters (an empty list, for example), they are written in square brackets before the parentheses:

```meem
struct box[n]:
    items list[n]

func main():
    y = box[i64]([])
    append(y.items, 7)
    print(len(y.items), " ", y.items[0])
```

```output
1 7
```

A comma inside `[` after the name of a generic type is not indexing, so there is no ambiguity: `Pair[str, f64]("length", 2.5)`.

## A generic type in signatures and fields

It is written with its concrete arguments like any other type:

```
func first_of(w Pair[str, i64]) str:
    return w.first
```

## Recursion

A generic struct refers to itself **through a pointer or a list**, with the same parameters, not with a type built from them:

```
struct Node[T]:
    value T
    next pointer[Node[T]]
```

A `struct X[T]: inside pointer[X[list[T]]]`, on the other hand, makes each copy ask for a copy with a bigger type, so the copying never ends: the compiler refuses it
with message `E0508` at depth 10.

---

# Generic enums (0.16.0)

`enum Name[T]:` declares a tagged union with type parameters in its members' payloads:

```meem
enum result[n]:
    done(value n)
    fail(line i64)

func show(r result[i64]):
    match r:
        case result.done(q):
            print("done: ", q)
        case result.fail(x):
            print("failed on line ", x)

const r = result.done(2.5)          // n = f64, from the payload

func main():
    show(result[i64].done(5))
```

```output
done: 5
```

- Explicit construction `Result[i64].done(5)`, and inferred `Result.done(5)` from the payload's type.
- **In `match`, the template's name is written without arguments** (`case Result.done(q)`), as in the definition; the type of the binding `q`
  is the field's type in that copy.
- Completeness is checked for each copy, as for an ordinary tagged union (see [12-enums.md](12-enums.md)).

There is no `Option[T]` and no `Result[T, E]` in the library: the language already has `T?` and `(T, error?)`.

---

# Instance names and how many there are

- **Instance names are stable**, derived from the types and not from a counter: `Pair[str,i64]`, so the IR and the trace read well and the names stay
  the same between two builds.
- **One copy for each combination** in the whole program; what is not used is not generated.
- Above **256 copies** of one name, it is reported with `--warn-unproven` (`E0514`): each copy is separate code in the built file.

---

# Derived comparison: `==` and `<` for every struct (0.20.0)

Comparison is derived from the structure of a type, with no declaration, and a generic function takes its type parameter
**with no constraint** and is checked **when it is copied**: if it is called with a type that does not support an operation, the error appears
on the line inside the function that performs it.

## Derivation

```meem
struct point:
    x i64
    y i64

func main():
    a = point(1, 2)
    print(a == point(1, 2), " ", a < point(1, 3), " ", a != point(3, 4), " ", a >= point(1, 2))
```

```output
true true true true
```

- `==` is **automatic for every struct**: all the fields are equal.
- `<` is **automatic too, lexicographic in the order the fields are defined**: the first field that differs decides.
- `>`, `<=` and `>=` are built from `<`, and `!=` from `==`.
- **A field that is a struct is compared by the same derivation** (nested, field by field).
- **A function you write comes first**: `func ==(a T, b T) bool` or `func <(a T, b T) bool` in the module takes the place of the
  derived one, for the struct itself and for a field whose type is that struct.

## A field that cannot be compared: a compile error

A struct with a field that cannot be compared (a list, an array, a map, a pointer, a slice or an optional value) gets no derived
comparison, and the first comparison of it is a **compile error that names the field** (`E0580`):

```
[semantic error E0580] 7:9 - 'struct holder' cannot be compared with '==': the field 'items' of type 'list[i64]' cannot be
  hint: the comparison of a struct is derived field by field, and 'holder.items' has no comparison. ...
```

The fix: compare the comparable fields one by one, or write `func ==` for the type.

## Enums

- An enum **with no payload** is an integer: it is compared, ordered and hashed as one.
- **A tagged union** (a member with a payload): `==` and `!=` are derived, the tag first and then the payload, **with no order** between its members
  (`<` is compile error `E0581`, and the fix is `match` or a function you write).

## A generic function with no constraint

```meem
func min[n](a n, b n) n:
    if a < b:
        return a
    return b

func main():
    print(min(7, 3), " ", min("b", "a"))
```

```output
3 a
```

If it is called with a type that has no order, the error appears on `a < b` inside `min`, not on its signature.

## A map key of the programmer's type

Every struct **whose fields can all be hashed** (an integer, a string, a character, a boolean, an enum, or a struct like it) can be a key with no
declaration: its fields are hashed and compared, and a string field **by its bytes, not by its pointer**.

```meem
struct key:
    number i64
    name str

func main():
    d map[key, i64] = {}
    d[key(1, "A")] = 10
    print(len(d), " ", d[key(1, "A")])
```

```output
1 10
```

A float field (`f32`/`f64`) is not hashed, so a struct that has one is not a key (`E0248`), although it can be compared.

---

# Limits

- **No dynamic polymorphism**: a generic is a template copied for each combination of types; for values of different types, use an enum with a payload.
- **No constraints on type parameters** since 0.20.0: the check is made when the function is copied, so the error message names the line that performs the operation.
- **No generics in `cstruct` or `extern`** (`E0511` and `E0515`): a C layout and a C function's signature are one fixed type.
- A pointer to a generic function (taking it as a value without calling it) is not supported.
- **Explicit type arguments on a qualified name** (`module.fn[i64](...)`) are not supported; inference is enough, and the
  `collections` library is built on it.
- **A qualified generic type can be written as a type since 0.17.3**: `collections.Stack[i64]` in a declaration, a parameter, a return type,
  a field and inside `pointer[...]`, and with a type parameter too (`collections.Stack[T]` in a generic function). It was a syntax error until 0.17.2.
