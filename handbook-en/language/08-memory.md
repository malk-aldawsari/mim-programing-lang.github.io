# Memory: lists, owners, and when memory is freed

**The rule (since 0.22.0).**

- **`[1, 2]` is a list and `{"a": 1}` is a map, and they never change.** Any number of names may hold one.
- **`dynlist(1, 2)` and `dynmap("a": 1)` change and grow.** Such a value has **one owner**: a variable, a field or an item. `b = a` moves
  it to `b`, and so do storing it and returning it. Nothing is copied unless you write `copy`.
- **A text never changes in place.** `s += "x"` gives `s` a new text, and other names keep what they had.
- **You never have to free anything.** Memory goes back when its owner ends.

```meem
struct person:
    name str
    marks dynlist[i64]

func main():
    marks = dynlist(17, 19)
    first = person("Ali", copy(marks))   // a copy: 'marks' is used again below
    append(marks, 20)
    second = person("Mona", marks)       // 'marks' moves into 'second', and nothing is copied
    people = dynlist(first, second)
    append(people[0].marks, 5)           // change an item in its place
    loop p in people:
        print(p.name, p.marks)
```

```output
Ali [17, 19, 5]
Mona [17, 19, 20]
```

## Which one to write

| You want to | Write |
|---|---|
| write a list down and read it | `[1, 2]`, of type `list[i64]` |
| build a list step by step | `q = dynlist[i64]()` and then `append(q, 1)`; its type is `dynlist[i64]` |
| build it here and give it out finished | `return q` in a function that returns `list[i64]`: it stops changing, and nothing is copied |
| take a list, whichever kind it is | a parameter `q list[i64]`: it accepts both, and only reads |
| give it to a function that keeps it | a parameter `q take dynlist[i64]`, and the call `keep(q)`: nothing is copied |
| let a function change it | a parameter `q &dynlist[i64]`, and the call `fill(&q)`; an item too: `fill(&grid[0])` |
| change something that never changes | `d = copy(q)`: the copy is always a `dynlist` or a `dynmap` |
| sort without changing it | `sorted(q)`; and `sort(q)` changes a `dynlist` in place |
| exchange two items | `swap(q, i, j)`, with no copy |

## What a move does

After a move the old name is empty, and using it is a compile error that says where it went:

```meem
func main():
    q = dynlist(1, 2)
    b = q
    print(q, b)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0627] line 4:11 - 'q' is used after it moved to 'b' on line 3. write copy(q) on that line
   4 |     print(q, b)
     |           ^
```

Giving the name a new value makes it good again. A move on **one** path counts too: after `if full: append(all, q)` nobody may use `q`,
because on some path it is gone. The same in a loop, when the next round would find it empty:

```meem
func main():
    all = dynlist[dynlist[i64]]()
    q = dynlist(1)
    loop z in range(3):
        append(all, q)
    print(all)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0636] line 5:21 - 'q' is moved to 'all' on line 5, so the next round of this loop may find it empty. write copy(q) there
   5 |         append(all, q)
     |                     ^
```

## What is lent, and what stays

- A parameter is lent to the function: it reads it, or changes it when it is written `&`. It cannot keep it or give it away, unless it is written `take` (below).
- The item of a loop and the names of a `case` are for reading when they hold something dynamic. Change it in its place:
  `append(grid[0], 5)`. A text they give you is your own for that round: `w += "!"` does not change the list.
- `row = grid[0]` would take an item out of its list. Write `row = copy(grid[0])`, or use `grid[0]` where it is.
- The value of `loop key, value in m` belongs to the map, and a part `q[a:b]` to its list ([02-types.md](02-types.md#a-part-of-a-list)): both are read in their place, and `copy` takes one that stays.
- A list or a map does not change while a loop goes over it. Go over `copy(q)`, or change it after the loop. In a struct the lock is on the field and not on the whole (since 0.25.0): inside
  `loop shot in world.shots:` you may write `world.lost += 1`, and not change `world.shots`, give `world` another value, or lend `&world`.
- The name of a loop ends with it. To keep the last item, give it a name of your own inside the loop.

A struct or a tagged union that holds something dynamic follows the same rules, and so does a tuple.

**A parameter that takes** (since 0.25.0). `unit take Unit` takes the value over from the caller, as `append` takes its item. The function owns it: it changes it, stores it or returns it, and when it
does none of these the value is freed at its end, on every path.

```meem
struct Unit:
    name str
    marks dynlist[i64]

func add(units &dynlist[Unit], unit take Unit):
    unit.name += "!"
    append(units, unit)

func main():
    units = dynlist[Unit]()
    ann = Unit("Ann", dynlist(1))
    add(&units, copy(ann))               // a copy goes in: 'ann' is used again
    add(&units, ann)                     // 'ann' goes in, and nothing is copied
    add(&units, Unit("Bilal", dynlist(2)))
    print(units)
```

```output
[Unit { name: Ann!, marks: [1] }, Unit { name: Ann!, marks: [1] }, Unit { name: Bilal!, marks: [2] }]
```

The call has no mark. Using the name after it is the same error as after `append`:

```meem
func keep(all &dynlist[dynlist[i64]], row take dynlist[i64]):
    append(all, row)

func main():
    all = dynlist[dynlist[i64]]()
    row = dynlist(1)
    keep(&all, row)
    print(row, all)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0627] line 8:11 - 'row' is used after it moved to 'keep' on line 7. write copy(row) on that line
   8 |     print(row, all)
     |           ^~~
```

A new value is given as it is, and what you were lent yourself (a parameter, the item of a loop, a field) is given with `copy`. `take` is an ordinary name everywhere else, so a function or a variable may have it.
A function with a `take` or a `&` parameter is called by its name: it is not taken as a value.

**Taking an item out.** `remove(q, i)` takes the item out of a `dynlist` and gives it to you, with no copy, as `remove(m, key)` does for a
`dynmap` (since 0.22.1). You may leave the result unused; then it is freed. The builtins that change what they are given take it with no `&`: `append(q, x)`, `sort(q)`, `swap(q, i, j)`.

```meem
func main():
    rows = dynlist(dynlist(1, 2), dynlist(3))
    row = remove(rows, 0)
    append(row, 9)
    remove(rows, 0)
    print(row, rows)
```

```output
[1, 2, 9] []
```

## When is memory freed?

| What | When |
|---|---|
| a variable | when its function is left, by any path: the end, `return`, or an error. And when it is given a new value |
| a field, an item, a value of a map | when it is replaced or removed, and with the value that holds it |
| what an expression builds and nobody keeps: `print(a + b)` | at the end of the statement |
| texts, and lists and maps that never change | when the last name that holds them is gone |
| a constant of the file | at the end of the program |

So there is nothing to write. `free(x)` is there for one thing: to give a large value back **sooner**, when much work is left before its
owner ends.

```meem
func summary(n i64) i64:
    numbers = dynlist[i64]()
    loop z in range(n):
        append(numbers, z * z)
    total = 0
    loop number in numbers:
        total += number
    free(numbers)                // the big list goes back here, and not after the long work below
    return total + long_work()

func long_work() i64:
    return 1

func main():
    print(summary(1000))
```

```output
332833501
```

`free` takes a whole name that owns a dynamic value. Using the name after it, freeing twice, and freeing what is not yours are compile
errors. A text, a `list` and a `map` are freed by themselves, so `free` on one of them is an error too.

**What it costs.** Moving is free of charge. A text, and a list or a map that never changes, are shared through a hidden count.

## A link to something that may be gone

A link is a number: the place of the thing in a list. **The compiler does not know that the number is a link**, so when the thing is removed and another comes into its place the number leads to the wrong one,
with no message. Three ways are safe: nothing is ever removed; the things live in a `dynmap` under a number that is never given twice (a dead one stops the program: `the key 7 is not in the map`); or
`collections.Slots[T]` (since 0.25.0), whose handle gives `nil` for ever once its thing is taken out. [Memory safety](/memory-safety/#a-link-to-something-that-may-be-gone) has an example. In 0.25.0, do not change the order of `items` in a `Slots`: its handles then lead to the wrong thing, with no message.

## A linked list with no pointers

The cells live in one list, and a link is an index: `-1` is "none".

```meem
struct cell:
    value str
    next i64

struct chain:
    cells dynlist[cell]
    head i64

func push(c &chain, value str):
    append(c.cells, cell(value, c.head))
    c.head = len(c.cells) - 1

func main():
    c = chain(dynlist[cell](), -1)
    loop word in ["one", "two", "three"]:
        push(&c, word)
    at = c.head
    loop at != -1:
        print(c.cells[at].value)
        at = c.cells[at].next
```

```output
three
two
one
```

## A tree with no pointers

A node holds the list of its children, so the whole tree goes with its root.

```meem
struct node:
    name str
    children dynlist[node] = dynlist[node]()

func count(n node) i64:
    total = 1
    loop child in n.children:
        total += count(child)
    return total

func grow(n &node, name str):
    append(n.children, node(name))

func main():
    root = node("root")
    grow(&root, "left")
    grow(&root, "right")
    grow(&root.children[0], "leaf")
    print(count(root))
    print(root.children[0].children[0].name)
```

```output
4
leaf
```

## Pointers, allocators and arenas are inside `danger`

`new`, `deref`, `alloc`, a slice, an allocator (`system`, `arena(...)`, `tracker(...)`, `fixed_buffer(...)`) and an `extern` call that
takes a text or a pointer are written inside `danger:` (`E0604`), because the compiler does not follow what they point at. What you
allocate there with an allocator of its own is yours to free.

| Tool | What it does |
|---|---|
| `new(value[, m])` and `free(p[, m])` | one slot, and giving it back **with what is in it** |
| `closure statement` | puts the statement off until the block is left (by `return`, `stop` and `skip` too), in reverse order |
| `arena(parent)` | an allocator that gathers what is taken from it, and `reset(arena)` returns it all |
| `tracker(parent)` | an allocator that reports what was not freed from it, at `reset` or at the end |
| `fixed_buffer(slice)` | an allocator over fixed memory; filling it is a runtime error |
| `list_of([...], m)` and `copy(x, m)` | build the value in an allocator. Giving it to an ordinary owner outside takes a copy from the default |
| a last `allocator` argument, in builtins and functions | optional: what they build is taken from it |
| the tracker | on by default in a direct run (`--release` turns it off, `build --debug` builds it in): a double free and a use after free are runtime errors. `--debug-mem` adds a report of what was left, and `--debug-mem=fail` makes the run fail with exit code 4 when anything is |
| `no_default` (a header) and `--no-default-allocator` | every allocation names its allocator |

```meem
func main():
    danger:
        total = 0
        loop round in range(0, 3):
            arena = arena(default)
            closure reset(arena)
            words = split(concat("a b c ", round, arena), " ", arena)
            total += len(words)
        print(total)
```

```output
12
```

**Likely errors.**

```meem
func main():
    danger:
        m = new(1)
        free(m)
        free(m)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0349] line 5:9 - freeing a pointer whose value is nil (was it freed before?)
          free(m)
```

What the language guarantees and what it does not is one page: [15-safety.md](15-safety.md). Coming from 0.21:
[../migration/0.21-to-0.22.md](../migration/0.21-to-0.22.md).
