# The standard library

- **The builtins** (no import): [builtins.md](builtins.md), generated from `builtin_funcs.BUILTINS`, with a tested example for each.
- **The modules** (`import name`), each page generated from the doc comments in the module's file:

| Module | Page | Status |
|---|---|---|
| `math` | [math.md](math.md) | experimental |
| `os` | [os.md](os.md) | experimental |
| `fs` | [fs.md](fs.md) | experimental; a function that may fail returns its value and an `error?` |
| `random` | [random.md](random.md) | experimental |
| `path` | [path.md](path.md) | experimental (since 0.8.0): joining paths, and a path's name, directory and extension; texts only |
| `collections` | [collections.md](collections.md) | experimental (since 0.17.0): a stack, a queue and a set, generic structs written in Meem |

A longer explanation with examples is in [../../stdlib.md](../../stdlib.md). What is missing for 1.0 is in
[../../v1-readiness.md](../../v1-readiness.md), section 2. There is no JSON, no network and no running of commands before 1.0.

**Functions that allocate** take the allocator as an optional last argument. **What may fail** (turning a text into a
number, files) returns `(type, error?)` or `error?` alone, and its error is checked ([../language/13-errors.md](../language/13-errors.md)).

**An open file: the reader and the writer** (since 0.14.0, in `fs`). `open_read`, `open_write` and `open_append` return a handle by reference (`Reader` or `Writer`) that is closed with `fs.close`. `next_line` returns the line without its ending, or `nil` at the end of the file (it was `read_line` until 0.19.0). `write` and `write_line` put a space between their values as `print` does (no lists, no structs). Bytes are a `dynlist[byte]` (since 0.22.1): `block, err = fs.read_bytes(r, 65536)` gives the next ones and an empty list at the end, and `fs.write_bytes(w, block)`, `fs.read_file_bytes(path)` and `fs.write_file_bytes(path, bytes)` need no `danger` either. Using a file after closing it, under any name, is the runtime error `E0494`. In `os`, `last_error()` serves C functions called through `extern`.

```meem
import fs
func write_then_read(path str) (i64, error?):
    k, err = fs.open_write(path)
    if err != nil:
        return err
    err = fs.write_line(k, "line", 1)
    if err != nil:
        return err
    err = fs.write_line(k, "line", 2)
    if err != nil:
        return err
    err = fs.close(k)
    if err != nil:
        return err
    q, err = fs.open_read(path)
    if err != nil:
        return err
    closure fs.close(q)
    count_ = 0
    loop:
        line, err = fs.next_line(q)
        if err != nil:
            return err
        if line == nil:
            stop
        count_ += 1
    err = fs.remove_file(path)
    if err != nil:
        return err
    return count_, nil

func main():
    value, err = write_then_read("handbook_example.txt")
    if err != nil:
        value = -1
    print(value)
```

```output
2
```

**A stack, a queue and a set, and freeing them** (since 0.17.0, in `collections`). The three are generic structs that hold
a list or a map. They are made with `stack_of`, `queue_of` and `set_of`, and **their memory goes back with `free_stack`,
`free_queue` and `free_set`**: each frees its field (the list or the table), and the container is not used afterwards (the
tracker sees a use after free). What was allocated with `new` needs its slot freed as well: `free_stack(&deref(k))` and then
`free(k)`. A list from an allocator other than the default is freed by hand: `free(k.items, m)`.

```meem
import collections

func main():
    k = collections.stack_of([1, 2, 3])
    value = collections.top(k)
    if value == nil:
        value = -1
    print(value, collections.stack_len(k))
    free(k)
    c = collections.set_of(["alef", "bah", "alef"])
    print(collections.set_len(c), collections.set_has(c, "bah"))
    free(c)
```

```output
3 3
2 true
```
