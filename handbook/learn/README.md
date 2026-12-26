# A suggested path for beginners

Each lesson has a goal, an example program with its output (run by `tests/test_docs.py`), its common errors (explained with their
fixes in [../errors/common.md](../errors/common.md)) and a reference. The order is a suggestion: each lesson uses only what came
before it. The examples run with no input, so `read_line` returns nil.

| Lesson | Goal |
|---|---|
| 1. Printing and texts | print a text and numbers, and see that `print` takes many values |
| 2. Variables and arithmetic | keep a value under a name and calculate with it, and tell integer division from fraction division |
| 3. Input | read a line from the user and turn it into a number |
| 4. Conditions | choose between two ways with `if` and `else` |
| 5. Loops | repeat with `loop` and `range`, and end the repetition with `stop` |
| 6. Lists | add to a list, sort it and search it |
| 7. Maps | tie a key to a value, and go over the keys in the order they were added |
| 8. Functions | write a function with parameters and a return type, and call it |
| 9. Structs | gather the data of one thing in a struct |
| 10. More about texts | split a text, search it and trim its spaces |
| 11. Modules | import a standard module and use its functions |
| 12. Files | write a file and read its lines |
| 13. Memory for beginners | see that what is allocated goes back when the program ends, and when to write `closure free` in long loops |

## 1. Printing and texts

**Goal:** print a text and numbers, and see that `print` takes many values.

**Before anything else:** a program starts at `func main():`, and its statements are indented under it by four spaces. Outside the
functions there are definitions only (`import`, `const`, `struct`, `enum`, `errors`, `extern` and `func`).
The file is run with `meem run file.me`.

```meem
func main():
    print("hello world")
    print("my age ", 12, " years")
```

```output
hello world
my age 12 years
```


**Common errors:** a text with no quotes; `+` between a text and a number.

**Reference:** [03-expressions.md](../language/03-expressions.md)

## 2. Variables and arithmetic

**Goal:** keep a value under a name and calculate with it, and tell integer division from fraction division.

```meem
func main():
    length = 7
    width = 2
    print(length * width, " ", length / width, " ", f64(length) / 2)
```

```output
14 3 3.5
```

**Integers and fractions are two types.** `7` is an integer, and its type is called `i64`: the number is its size in bits. `2.5` is a
fraction, of type `f64`. You need not write the names now: Meem knows them from the value. **Dividing two integers gives an
integer** (`7 / 2` is `3`); for `3.5` convert one of them: `f64(length) / 2`. Meem does not add an integer to a fraction without a
conversion, so it never hides from you which one you meant (since 0.12.0).

**Common errors:** `length / 2.0` (an integer and a fraction with no conversion); changing a variable's type after its first assignment; naming a variable after a builtin (`len = 7`).

**Reference:** [02-types.md](../language/02-types.md)

## 3. Input

**Goal:** read a line from the user and turn it into a number.

```meem
func main():
    name = read_line("what is your name? ")
    if name == nil:
        name = ""
    print("welcome ", name)
```

```output
what is your name? welcome 
```


**Common errors:** `read_line()` gives a `str?` (nil at the end of the input), so check it with `if text == nil:`; and
`parse(...)` returns a value and an error: `value, err = parse(text, i64)`, then `if err != nil:`.

**Reference:** [builtins.md](../stdlib/builtins.md)

## 4. Conditions

**Goal:** choose between two ways with `if` and `else`.

```meem
func main():
    grade = 75
    if grade >= 90:
        print("excellent")
    elif grade >= 60:
        print("passing")
    else:
        print("failing")
```

```output
passing
```


**Common errors:** forgetting the `:`, or uneven indentation.

**Reference:** [04-statements.md](../language/04-statements.md)

## 5. Loops

**Goal:** repeat with `loop` and `range`, and end the repetition with `stop`.

```meem
func main():
    total = 0
    loop z in range(1, 11):
        total += z
    print(total)
    n = 1
    loop n < 100:
        n *= 2
    print(n)
```

```output
55
128
```


**Common errors:** `range(1, 10)` does not include 10.

**Reference:** [04-statements.md](../language/04-statements.md)

## 6. Lists

**Goal:** add to a list, sort it and search it.

```meem
func main():
    grades = [70, 95, 82]
    append(grades, 60)
    sort(grades)
    print(grades, " ", len(grades), " ", find(grades, 95))
```

```output
[60, 70, 82, 95] 4 3
```


**Common errors:** an index outside the list; and a list goes by reference (`b = q` does not copy it).

**Reference:** [builtins.md](../stdlib/builtins.md)

## 7. Maps

**Goal:** tie a key to a value, and go over the keys in the order they were added.

```meem
func main():
    ages = {"Sarah": 30, "Alice": 25}
    ages["Mona"] = 28
    loop name in ages:
        print(name, ": ", ages[name])
    print(keys(ages))
```

```output
Sarah: 30
Alice: 25
Mona: 28
[Sarah, Alice, Mona]
```


**Common errors:** reading a missing key (check with `contains`).

**Reference:** [builtins.md](../stdlib/builtins.md)

## 8. Functions

**Goal:** write a function with parameters and a return type, and call it.

```meem
func area(t f64, z f64) f64:
    return t * z

func main():
    print(area(2.5, 4.0))
```

```output
10.0
```


**Common errors:** a path with no `return`; changing a parameter that is not written with `&`.

**Reference:** [05-functions.md](../language/05-functions.md)

## 9. Structs

**Goal:** gather the data of one thing in a struct.

```meem
struct talb:
    name str
    grade i64

func main():
    t = talb("Lily", 91)
    print(t.name, " ", t.grade)
    print(t)
```

```output
Lily 91
talb { name: Lily, grade: 91 }
```


**Common errors:** the number of values does not match the number of fields.

**Reference:** [06-structs.md](../language/06-structs.md)

## 10. More about texts

**Goal:** split a text, search it and trim its spaces.

```meem
func main():
    line = "  apple, banana, grapes  "
    qta = split(trim(line), ", ")
    print(qta, " ", contains(line, "banana"), " ", starts_with(qta[0], "ap"))
```

```output
[apple, banana, grapes] true true
```


**Common errors:** a length counts code points, not bytes, and a combining mark counts as one.

**Reference:** [builtins.md](../stdlib/builtins.md)

## 11. Modules

**Goal:** import a standard module and use its functions.

```meem
import math

func main():
    print(math.sqrt(81.0), " ", math.format_float(math.pi, 2))
```

```output
9.0 3.14
```


**Common errors:** the name of a module that does not exist.

**Reference:** [07-modules.md](../language/07-modules.md)

## 12. Files

**Goal:** write a file and read its lines.

```meem
import fs

func main() error?:
    err = fs.write_file("list.txt", "bread\nmilk\n")
    if err != nil:
        return err
    value, err = fs.read_lines("list.txt")
    if err != nil:
        panic("unhandled error: " + error_name(err))
    loop purpose in value:
        print("- ", purpose)
```

```output
- bread
- milk
```



**Common errors:** forgetting to check the error (the compile error `E0540` says what to write); and `return err` from `func main() error?:` ends the program with exit code 3.

**Reference:** [fs.md](../stdlib/fs.md)

## 13. Memory for beginners

**Goal:** see that what is allocated goes back when the program ends, and when to write `closure free` in long loops.

```meem
func main():
    loop z in range(0, 3):
        n = "line " + str(z)
        closure free(n)
        print(n)
```

```output
line 0
line 1
line 2
```


Three rules are enough for a beginner:

1. What you build (a text with `+` or `str(...)`, a list, a map) stays until the program ends if you do not free it, and then all of
   it goes back. In a short program there is no harm in that.
2. A text you build **and assign to a variable inside a long loop**: free it with `closure free(name)` right after making it. It goes
   back at the end of every round.
3. A text you build **and do not assign**, passing it straight to `print`, `len` or a comparison, goes back by itself after it is used
   (since 0.8.0): `print("line " + str(z))` needs no `free`.

To see what is left, run the program with `--debug-mem`: at the end it prints every line that allocated something that was not freed,
with the number of blocks and their size, the biggest first. This program builds a thousand texts in a loop with no `free`:

```
func main():
    total = 0
    loop z in range(0, 1000):
        n = "line " + str(z)
        total += len(n)
    print(total)
```

This is what `meem run program.me --debug-mem` prints at its end:

```
[memory] note: blocks not freed from default: 1000 (24890 bytes), returned to the system at exit
  line 4: 1000 blocks, 24890 bytes
  hint: a repeated allocation on one line (a loop, most likely) is returned with  closure free(...)  right after it is made, or with an arena for the stage
```

**Common errors:** forgetting to free inside a long loop raises the memory peak (`--debug-mem` shows the line). Freeing a text and then
using it is a runtime error that the tracker catches.

**Reference:** [08-memory.md](../language/08-memory.md)

## After the lessons

The low-level layer (`danger`, slices, `extern`) is not for beginners: [../language/09-low-level.md](../language/09-low-level.md)
and [../language/10-ffi.md](../language/10-ffi.md).
