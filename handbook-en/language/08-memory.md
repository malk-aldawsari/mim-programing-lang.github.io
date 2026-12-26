# Memory: allocators and `closure`

**The rule (since 0.7.0).** There is no reference counting and no garbage collector. Every text that is built and every list and
map comes from **an allocator**: the default one unless another is named. What is not freed goes back to the system when the
program ends. The details are in [../../memory.md](../../memory.md) and [../../allocators.md](../../allocators.md).

**The promise (since 0.13.0).** Meem frees what it builds in the middle of an expression by itself. It refuses a program that
loses a local allocation that was never freed and never left its function (since 0.14.0), and can show you what it cannot prove
is freed. The rest is yours, and the tracker points you to it. The promise has six limits
([../../memory-safety.md](../../memory-safety.md), section 0): the language does not judge what left the function (returned,
stored, or passed to something that may keep it, or to `extern`); it does not analyse pointers, `danger` or C; containers do not
own their items; "the middle of an expression" is what has no name and is consumed by something that does not keep it; what stays
visible until the program ends, or what a runtime error leaves behind, is not a leak; and the tracker sees only what runs.

| Message | When |
|---|---|
| `E0472` (**a compile error** since 0.14.0) | an allocation is assigned to a local in a function, does not leave it, and is not named in any `free`: it is lost on every call |
| `E0471` (behind `--warn-unproven`, and an error with `--strict-memory`, since 0.17.0) | there is no evidence it is freed: it is freed on some paths, or not before an early exit, or it is assigned again in a loop without freeing the one before |
| `E0473` (behind `--warn-unproven`, and an error with `--strict-memory`, since 0.17.0) | `free` on a list from `split` returns the list, and its parts remain |

The fix is most often one line after the allocation: `closure free(x)`.

| Tool | What it does |
|---|---|
| `free(x[, m])` | returns a text, a list, a map, a slot or a slice now, and makes `x` nil. It does not follow what is inside a container |
| `closure statement` | puts the statement off until the block is left (by `return`, `stop` and `skip` too), in reverse order |
| `arena(parent)` | an allocator that gathers what is taken from it, and `reset(arena)` returns it all |
| `tracker(parent)` | an allocator that reports what was not freed from it, at `reset` or at the end |
| `fixed_buffer(slice)` | an allocator over fixed memory; filling it is a runtime error |
| `list_of([...], m)` and `copy(x, m)` | build the container in an allocator; `copy(n[, m])` is an independent text with its own buffer (since 0.13.0) |
| `q = remove(map, key)` | removes and returns the value (since 0.13.0), which is then yours to free |
| a last `allocator` argument, in builtins and functions | optional: what they build is taken from it |
| the tracker | on by default in a direct run (0.10.0; `--release` turns it off, `build --debug` builds it in): a double free and a use after free are runtime errors. `--debug-mem` adds a report at the end with the line of the allocation and of the call, and `--debug-mem=fail` makes the run fail with exit code 4 when anything is left (0.13.0) |
| `no_default` (a header) and `--no-default-allocator` | every allocation names its allocator |

```meem
func main():
    total = 0
    loop round in range(0, 3):
        arena = arena(default)
        closure reset(arena)
        words = split(concat("a b c ", round, arena), " ", arena)
        total += len(words)
    n = "hello " + str(1)
    closure free(n)
    print(total, " ", n)
```

```output
12 hello 1
```


**Known limits.** A named text built in a long loop stays until the program ends if it is not freed; a temporary with no name is
returned since 0.13.0. A use after free through another name, or after `reset` of its arena, is caught by the tracker (on by
default in a direct run since 0.10.0); in a file built without the tracker it is undefined behaviour. What the language guarantees and what it does not is in
[../../memory-safety.md](../../memory-safety.md).

**Likely errors.**

```meem
func main():
    m = new(1)
    free(m)
    free(m)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0349] line 4:5 - freeing a pointer whose value is nil (was it freed before?)
      free(m)
```

