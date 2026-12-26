# Structs

**The rule.** `struct name:` and then one field per line: `name type` or `name type = default_value` (the fields with default
values come last). It is built with `name(values in order)` or by name, `name(field = value)`. A struct is **by value**:
assigning and passing copy it. A field `x.field` is read and assigned. `cstruct` is a struct with C's layout ([10-ffi.md](10-ffi.md)).

```meem
struct point:
    x i64
    y i64 = 0

func main():
    a = point(3, 4)
    b = a
    b.x = 10
    c = point(y = 7, x = 1)
    print(a, " ", b.x, " ", c, " ", point(5))
```

```output
point { x: 3, y: 4 } 10 point { x: 1, y: 7 } point { x: 5, y: 0 }
```


**Generic structs** (`struct pair[a, b]:`) and **the derivation of `==` and `<`** for structs (since 0.20.0, with no declaration) are in
[14-generics.md](14-generics.md).

**Known limits.** A struct holds no functions (write functions that take it as a parameter). A struct that holds itself by value
is an error; through `pointer[...]` or `list[...]` it is fine. A field with no type is a compile error (since 0.8.0; `--fix` writes its type).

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

