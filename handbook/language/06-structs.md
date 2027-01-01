# Structs

**The rule.** `struct name:` and then one field per line: `name type` or `name type = default_value` (the fields with default
values come last). It is built with `name(values in order)` or by name, `name(field = value)`. A struct is **by value**:
assigning and passing copy it. A field `x.field` is read and assigned. An array of numbers, `byte` or `bool` may be left out, and then it starts at zero (since 0.25.0). `cstruct` is a struct with C's layout ([10-ffi.md](10-ffi.md)).

```meem
struct point:
    x i64
    y i64 = 0

func main():
    a = point(3, 4)
    b = a
    b.x = 10
    c = point(y = 7, x = 1)
    print(a, b.x, c, point(5))
```

```output
point { x: 3, y: 4 } 10 point { x: 1, y: 7 } point { x: 5, y: 0 }
```


**Generic structs** (`struct pair[a, b]:`) and **the derivation of `==` and `<`** for structs (since 0.20.0, with no declaration) are in
[14-generics.md](14-generics.md).

**Every field of a `pub struct` is visible** to the files that import it, for reading and for writing. This is a decision and not a gap (the owner, 0.25.0): there is no private field, and none will be added with a
meaning that hides what is visible today. What only its own file may touch is said in a comment above it, or kept in a struct that is not `pub`.

**A struct that holds itself** has no size, so it is an error: in a field of its own type, in an optional one (`parent Node?`), in a tuple or an array, and through another struct or an enum. To hold several,
`children dynlist[Node]` is fine. For a link to one, such as the parent, keep all the nodes in one list and keep the number of its place:

```meem
struct Node:
    name str
    parent Node? = nil

func main():
    print(Node("root").name)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0702] line 3:5 - 'Node' holds itself in the field 'parent', so it has no size
   3 |     parent Node? = nil
     |     ^~~~~~
  hint: to hold several use dynlist[Node]. for a link to one (a parent, the next one) keep all of them in one dynlist[Node] and keep the number of its place:  parent i64 = -1
```

**Known limits.** A struct holds no functions (write functions that take it as a parameter). A field with no type is a compile error (since 0.8.0; `--fix` writes its type).

**Likely errors.**

```meem
struct point:
    x i64

func main():
    a = point(1, 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0425] line 5:9 - the struct 'point' has only 1 field, got 2 values
   5 |     a = point(1, 2)
     |         ^~~~~
  hint: the fields: x
```

