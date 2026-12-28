# The low-level layer: `danger`, slices and pointers

**The rule.** Pointers, slices, allocators and raw memory go inside `danger:` (a block) or a `danger func`, and `--no-unsafe` forbids them
(since 0.21.0 this includes `new`, `alloc` and an `extern` call that takes a text or a pointer: `E0604`).
The details and the design decisions are in [../../low-level.md](../../low-level.md).

| Form | Where | What it does |
|---|---|---|
| `alloc(type, count[, m])` | `danger` | a zeroed block as **a slice** `slice[type]` with bounds checks; `free(sh[, m])` |
| `try_alloc(...)` | `danger` | the same, but it returns `(slice[type], error?)`: `error.OutOfMemory` when it fails (since 0.7.0) |
| `alloc_raw(type, count[, m])` | `danger` | the block as a pointer `pointer[type]`, whose indexing `m[i]` is not checked (`--debug-mem` checks it) |
| `slice(m, len)` and `raw_slice(e, type, len)` | `danger` | a slice over a pointer, or over memory from C |
| `chunk(sh, from, to)` | `danger` | a part of a slice, checked |
| `convert(value, type)` | `danger` | a pointer to another pointer, a pointer to `raw_pointer` and back, and a slice to another slice |
| `size_of(type)` | anywhere | the bytes of one item |
| `unchecked expression` | `danger` | indexing with no bounds check, and a number conversion that cuts with no range check (`unchecked u8(x)`) |
| `new(value[, m])`, `deref(m)` and `free(m)` | `danger` | one slot on the heap; `free` gives back what is in it too |

Numbers with their widths (`i8` to `u64`, `byte`, `f32`, `f64`) are full value types since 0.12.0 ([02-types.md](02-types.md)): an
item of a block has the block's type, and is written with a value of that type or of one that widens to it safely. Narrowing is
explicit (`i32(x)`) and its range is checked (the runtime error `E0328`), except inside `unchecked`, where it cuts. A literal
outside the type's range is a compile error (`E0457`).

```meem
func main():
    danger:
        sh = alloc(byte, 4)
        sh[0] = 200
        print(sh, " ", len(sh), " ", size_of(i32))
        m = alloc_raw(i32, 2)
        m[1] = -5
        print(m[0] + m[1], " ", unchecked u8(300))
        free(m)
        free(sh)
```

```output
[200, 0, 0, 0] 4 4
-5 44
```


**Known limits.** There is no address arithmetic on a pointer (`m + 1`). A pointer carries no length: indexing it outside the block
is undefined behaviour in an ordinary run. The tracker does not check the bounds of memory that came from C.

**Likely errors.**

```meem
func main():
    m = alloc_raw(i64, 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0414] line 2:9 - 'alloc_raw' is only written inside a 'danger' region
   2 |     m = alloc_raw(i64, 2)
     |         ^~~~~~~~~
  hint: put it in a  danger:  block, or in a function defined with  danger func ...
```


```meem
func main():
    sh = alloc(byte, 2)
    sh[0] = 256
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0457] line 3:13 - the literal 256 is outside the range of 'u8' (0 to 255)
   3 |     sh[0] = 256
     |             ^
  hint: pick a wider type, or write a value inside the range.
```

