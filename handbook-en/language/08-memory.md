# Memory: one owner, and automatic freeing

**The rule (since 0.21.0).** Every list and every map has **one owner**: one variable, one field or one item. When its owner ends,
or is given another value, it is freed, with everything inside it. There is no garbage collector, and nothing to write. What
follows from the rule:

- **`b = a` gives the list away** when `a` is not used after it: nothing is copied.
- **`b = a` is a second name for reading** when `a` is still used and neither changes while the other is in use.
- **Anything else is a compile error**, and the message says what to write: `copy(a)`, a change in its place, or `&`.
- A struct or a tagged union that holds a list or a map follows the same rule. Numbers, texts and values that hold only these are
  free to share: a text never changes, so two names for one text cannot be told apart.

```meem
struct person:
    name str
    marks list[i64]

func main():
    marks = [17, 19]
    first = person("Ali", copy(marks))   // 'marks' is used again below, so this one is a copy
    append(marks, 20)
    second = person("Mona", marks)       // the last use of 'marks': the list moves
    people = [first, second]
    append(people[0].marks, 5)           // change an item in its place
    loop p in people:
        print(p.name, " ", p.marks)
```

```output
Ali [17, 19, 5]
Mona [17, 19, 20]
```

## What you write, and when

| You want to | Write |
|---|---|
| keep a list and also store it | `box.items = copy(q)` |
| change an item of a list | `append(grid[0], 5)`, `people[z].name = "x"`: by its place, not through a second name |
| let a function change a value | `fill(&q)`; an item too: `fill(&grid[0])`, `fill(&index[key])` |
| change a list while going over it | `loop z in copy(q):`, or collect the changes and make them after the loop |
| return a parameter | `return copy(q)`: the parameter belongs to the caller |
| change a text that a loop or a `match` gives you | write to its name: `w += "!"`. It is a copy of your own for that round; the list or the value it came from does not change |
| the last item seen by a loop | keep it in a name of your own; the loop's name ends with the loop |

The errors are `E0588` to `E0603`, each with its fix ([../errors/catalog.md](../errors/catalog.md)):

```meem
func main():
    a = [1, 2]
    b = a
    append(b, 3)
    print(a, b)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0588] line 3:5 - 'b' and 'a' would be two names for one list, and 'b' changes while the other is in use
   3 |     b = a
     |     ^
  hint: take a copy:  b = copy(a)   or change it in its place, or lend it to a function with '&'. a name that is only read needs nothing, as long as its owner does not change.
```

## When memory goes back

| What | When it is freed |
|---|---|
| a variable | when it is given a new value, and when its function is left (by `return` or an error too) |
| a field, an item, a value of a map | when it is replaced or removed, and with the value that holds it |
| what an expression builds and nobody keeps: `print(a + b)` | at the end of the statement |
| a constant of the file | at the end of the program |

`free(x)` is **optional**: it gives the memory back now, for a big value in a long function. It takes a whole name that owns its
value; using the name after it is a compile error (`E0599`), and so is freeing twice (`E0600`).

**What it costs.** Freeing is a call at the end of the owner's life. A list or a map is never copied unless you write `copy`. A text
is shared through a hidden count beside its bytes, for texts only; a part of a text (`sub`, `trim`) is a view inside its own
statement, and a copy when you give it a name.

## A linked list with no pointers

The cells live in one list, and a link is an index: `-1` is "none".

```meem
struct cell:
    value str
    next i64

struct chain:
    cells list[cell]
    head i64

func push(c &chain, value str):
    append(c.cells, cell(value, c.head))
    c.head = len(c.cells) - 1

func main():
    c = chain([], -1)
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
    children list[node] = []

func count(n node) i64:
    total = 1
    loop child in n.children:
        total += count(child)
    return total

func add_child(n &node, name str):
    append(n.children, node(name))

func main():
    root = node("root")
    add_child(&root, "left")
    add_child(&root, "right")
    add_child(&root.children[0], "leaf")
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
allocate there with an allocator of its own is yours to free, as before 0.21.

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

What the language guarantees and what it does not is one page: [15-safety.md](15-safety.md). Coming from 0.20:
[../migration/0.20-to-0.21.md](../migration/0.20-to-0.21.md).
