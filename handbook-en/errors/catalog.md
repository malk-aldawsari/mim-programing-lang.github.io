# Index of error and warning messages

**Generated** from the sources of the compiler and the standard library by `scripts/gen_handbook.py` (every call that
reports a message with a fixed text; `…` stands for a part that varies). It is not edited by hand.

- **The id** is fixed (since 0.8.0): the compiler prints it in the message's tag (`[semantic error E0123]`) and in
  `--check --json` (the field `id`), and its one register is `message_ids.py`. It does not change when a message's text is
  improved, and the id of a removed message is never used again. A message your program writes itself (`panic`) has no id.
- **The exit code** is 2 for compile errors (nothing ran), 3 for runtime errors, 1 for the command line, and 0 for a
  warning (2 with `--strict`, except advisory ones). ([cli.md](../../cli.md))
- **A message in the section "warning" with exit code 2** is a warning that became **a compile error** under the warning
  policy (since 0.17.0, `my_compiler/warning_policy.py`): its phase in the register stays "warning" because its id does not
  change. One with exit code 0 is either behind `--warn-unproven`, and not shown by default, or a default warning.
- **An example that causes it** is the first reference program in `tests/programs/` that prints its id; "—" when no program
  prints it yet. Common errors, with their cause and fix as tested examples, are in [common.md](common.md).
- The messages of the phase `codegen`, except a missing external symbol, are a safety net: no program that passes the
  semantic check reaches them.

## The most frequent messages, with an example

Counted in the outputs of the reference programs. Those in [common.md](common.md) are not repeated here:

### A builtin's argument of another type

```meem
func main():
    print(len(5))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0193] line 2:11 - 'len' only works with lists, arrays, maps and strings but the type 'i64' was found
   2 |     print(len(5))
     |           ^
```

### A function's argument of another type

```meem
func twice(x i64) i64:
    return x * 2

func main():
    print(twice("two"))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0179] line 5:17 - the argument for the parameter 'x' in the function 'twice' must be of type 'i64' but 'str' was passed
   5 |     print(twice("two"))
     |                 ^
```

### A struct that is not defined

```meem
func main():
    n = point(1, 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0125] line 2:9 - the function or struct 'point' is not defined
   2 |     n = point(1, 2)
     |         ^~~~~
  hint: did you mean 'print'?
```

### Something else was expected (syntax)

```meem
func main():
    print(1 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0035] line 2:13 - expected ')' but found '2'
   2 |     print(1 2)
     |             ^
  hint: did you forget to close the call bracket of 'print', or a comma ',' between the arguments?
```

### An operation the types do not support

```meem
func main():
    print(true * 2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0130] line 2:16 - the operation '*' is not supported for the types 'bool' and 'i64'
   2 |     print(true * 2)
     |                ^
  hint: boolean values do not take part in arithmetic.
```

### An error main does not handle

```meem
func main() error?:
    n = try parse("not a number", i64)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0577] line 2:5 - the variable 'n' is assigned and never read
   2 |     n = try parse("not a number", i64)
     |     ^
  hint: read it, or drop the value with '_ = ...', or remove the line.
```

### no_default mode

```meem
no_default

func main():
    q = [1, 2]
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0258] line 4:9 - a literal value that allocates from the default allocator: the unit is in no_default mode (nothing allocates from the default allocator)
   4 |     q = [1, 2]
     |         ^
  hint: write it as list_of([...], a) with an explicit allocator, so it is built there directly.
```

### A missing key (runtime)

```meem
func main():
    q = {"a": 1}
    print(q["b"])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0337] line 3:12 - the key 'b' is not in the map
      print(q["b"])
```

### A builtin's argument must be a str

```meem
func main():
    print(upper(5))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0177] line 2:17 - argument number 1 to 'upper' must be a str but the type 'i64' was found
   2 |     print(upper(5))
     |                 ^
```

### A name the module does not show

```meem
import math

func main():
    print(math.root_c(4.0))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0168] example.me:4:16 - the module 'math' does not hold 'root_c'
   4 |     print(math.root_c(4.0))
     |                ^~~~~~
  hint: what it holds: sqrt, pow, abs, abs_int, floor, ceil, round, trunc, round_to, min, max, min_int, max_int, sin, cos, tan, asin, acos, atan, atan2, to_radians, to_degrees, log, log10, log2, exp, gcd, lcm, is_nan, is_inf, format_float, format_int, pi, e
```

### A field with no type (a removed form)

```meem
struct point:
    x
    y i64

func main():
    n = point(1, 2)
    print(n.y)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0391] line 2:5 - the field 'x' in the struct 'point' has no type
   2 |     x
     |     ^
  hint: write the field's type, like: x i64 (or run --fix and it writes them for you)
```

### An expression that does no work (error)

```meem
func main():
    x = 1
    x + 1
    print(x)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0274] line 3:7 - this expression does no work as a statement of its own
   3 |     x + 1
     |       ^
  hint: use print(...) to show the value, or assign it to a variable.
```

### A type not allowed in an extern signature

```meem
extern "c" func length_c(n list[i64]) i64 as "strlen"
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0583] line 1:1 - the program has no  func main()
   1 | extern "c" func length_c(n list[i64]) i64 as "strlen"
     | ^
  hint: the program starts at 'main': write  func main():  and put the statements in it. scripts/migrate_0_20.py converts a program written for 0.19.

[semantic error E0155] line 1:28 - the type 'list[i64]' in the parameter 'n' of the extern function 'length_c': is not passed to C
   1 | extern "c" func length_c(n list[i64]) i64 as "strlen"
     |                            ^~~~~~~~~
  hint: the types of an extern function's signature: bool, char, str, str?, owned_str, raw_pointer, c_str, i8, i16, i32, i64, u8, u16, u32, u64, f32, f64, byte, and pointer[a C type] (cstruct, i32...)

could not finish: 2 errors found.
```

### An imported name without its module

```meem
import math

func main():
    print(sqrt(4.0))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0634] example.me:4:11 - 'sqrt' belongs to the module 'math'. write math.sqrt
   4 |     print(sqrt(4.0))
     |           ^~~~
```

### A cstruct field with no layout in C

```meem
cstruct window:
    address str
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0583] line 1:1 - the program has no  func main()
   1 | cstruct window:
     | ^
  hint: the program starts at 'main': write  func main():  and put the statements in it. scripts/migrate_0_20.py converts a program written for 0.19.

[semantic error E0108] line 2:13 - the field 'address' in the cstruct 'window' is of type 'str': it has no layout in C
   2 |     address str
     |             ^~~
  hint: a cstruct's fields are C types: i8..i32, u8..u64, i64 (int64_t), f64 and f32, pointer[...], raw_pointer and c_str, an array of those, and another cstruct. A str, a list, a map and a bool are not put in one.

could not finish: 2 errors found.
```

### A fraction outside the integer range (runtime)

```meem
import math

func main():
    x = 1.0
    loop z in range(0, 30):
        x = x * 10000000000.0
    print(math.trunc(x))
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0370] <stdlib>/math.me:88:25 - cannot convert the fraction 9.999999999999998e+299 to an integer: outside the integer range, or not a number
      return _trunc_float(x)
  the call's place in your program: example.me:7:16
      print(math.trunc(x))
```

### Changing a list that never changes

```meem
func main():
    a = [1, 2]
    append(a, 3)
    print(a)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0610] line 3:12 - 'a' is a list, and a list never changes: 'append' needs a dynlist
   3 |     append(a, 3)
     |            ^
  hint: make it with dynlist(...), or take one from it:  d = copy(a)
```

### A list given away and used again

```meem
struct box:
    items dynlist[i64]

func main():
    q = dynlist(1)
    b = box(q)
    print(b, q)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0627] line 7:14 - 'q' is used after it moved to 'box' on line 6. write copy(q) on that line
   7 |     print(b, q)
     |              ^
```

### A list moved in a loop

```meem
func main():
    all = dynlist[dynlist[i64]]()
    q = dynlist(1)
    loop z in range(2):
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

### Changing a list while a loop goes over it

```meem
func main():
    q = dynlist(1, 2)
    loop z in q:
        append(q, z)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0608] line 4:9 - 'q' changes while a loop goes over it (line 3). change it after that, or go over copy(q)
   4 |         append(q, z)
     |         ^
```

### Using a value after freeing it

```meem
func main():
    q = dynlist(1, 2)
    free(q)
    print(len(q))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0616] line 4:15 - 'q' is used after it was freed on line 3. move the free below this line
   4 |     print(len(q))
     |               ^
```

### Overflowing 64 bits (runtime)

```meem
func main():
    x = 9223372036854775807
    print(x + 1)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0341] line 3:13 - the type 'i64' overflowed in the operation '+'
      print(x + 1)
```

### A field's value of another type

```meem
struct person:
    name str
    age i64

func main():
    sh = person("Sarah", "thirty")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0202] line 6:26 - the value of the field 'age' is of type 'str' but the field in the struct 'person' is of type 'i64'
   6 |     sh = person("Sarah", "thirty")
     |                          ^
```

### A field that does not exist

```meem
struct point:
    x i64

func main():
    n = point(1)
    print(n.z)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0162] line 6:13 - the struct 'point' has no field named 'z'
   6 |     print(n.z)
     |             ^
  hint: the available fields: x
```

### The type of the returned value

```meem
func half(x i64) i64:
    return "half"

func main():
    print(half(4))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0246] line 2:12 - the returned value's type 'str' does not match the declared return type 'i64' of the function 'half'
   2 |     return "half"
     |            ^
  hint: strings are not turned into numbers on their own.
```

### A value that cannot be printed

```meem
func log_line():
    x = 1

func main():
    print("the result:", log_line())
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0577] line 2:5 - the variable 'x' is assigned and never read
   2 |     x = 1
     |     ^
  hint: read it, or drop the value with '_ = ...', or remove the line.

[semantic error E0173] line 5:26 - argument number 2 to 'print' cannot be printed: the function 'log_line' returns nothing
   5 |     print("the result:", log_line())
     |                          ^~~~~~~~
  hint: call it on a line of its own before this line, or change its return type if you want to print its result.

could not finish: 2 errors found.
```

### Changing a constant

```meem
const limit = 10

func main():
    limit = 20
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0225] line 4:5 - the value of the constant 'limit' cannot be changed
   4 |     limit = 20
     |     ^~~~~
  hint: constants do not change after they are defined; use an ordinary variable if you want to change the value.
```

### An allocator of another type

```meem
func main():
    m = new(1, 5)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0256] line 2:16 - the second argument to 'new' is an allocator (of type 'allocator'), not 'i64'
   2 |     m = new(1, 5)
     |                ^
  hint: the allocators: system, default, arena(parent), tracker(parent), fixed_buffer(slice).
```

### Dereferencing a nil pointer (runtime)

```meem
func main():
    danger:
        m pointer[i64] = nil
        print(deref(m))
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0368] line 4:15 - dereferencing a pointer whose value is nil (check it first: pointer != nil)
          print(deref(m))
```

### A statement that is not simple after closure

```meem
func main():
    closure if true:
        print(1)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0022] line 2:5 - after 'closure' comes one simple statement: a function call or an assignment
   2 |     closure if true:
     |     ^~~~~~~
  hint: the form is:  closure x = 0   or   closure cleanup(...)   or, for a cleanup that may fail, closure _ = fs.close(w)  (its error is dropped on purpose). inside danger also  closure free(p)
```

### Changing a read-only parameter

```meem
func inc(x i64):
    x += 1

func main():
    n = 0
    inc(n)
    print(n)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0565] line 2:5 - the parameter 'x' is read-only and '+=' changes it
   2 |     x += 1
     |     ^
  hint: if the change is meant for the caller write it a reference: x &i64 in the signature and &value at the call site. And if it is a working variable take a local copy: m = x.
```

### An unknown type

```meem
func main():
    x Numeric = 1
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0249] line 2:7 - unknown type 'Numeric'
   2 |     x Numeric = 1
     |       ^~~~~~~
  hint: the available types: i64, f64 (and the other widths), str, char, bool, map, list, array, or the name of a defined struct.
```

### A type written in the wrong form

```meem
func main():
    q list[i64, str] = []
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0195] line 2:7 - the form of the type 'list[i64, str]' is not correct
   2 |     q list[i64, str] = []
     |       ^~~~
  hint: the form is: list[item_type]
```

### A required field left out

```meem
struct point:
    x i64
    y i64

func main():
    n = point(x = 1)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0110] line 6:9 - the field 'y' of the struct 'point' has no default value and its value must be passed
   6 |     n = point(x = 1)
     |         ^~~~~
  hint: pass its value in order or by name (point(y = ...)), or give it a default value in the definition: y i64 = ...
```

### Named values for something that is not a struct

```meem
func add(a, b i64) i64:
    return a + b

func main():
    print(add(a = 1, b = 2))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0135] line 5:15 - named values (name = value) are only for building structs, and 'add' is not a struct
   5 |     print(add(a = 1, b = 2))
     |               ^
  hint: pass the arguments in order, or use '==' if you meant a comparison.
```

### The result of new dropped (error)

```meem
func main():
    new(5)
    print("done")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0272] line 2:5 - the result of 'new' is dropped: the slot cannot be reached or freed after this line
   2 |     new(5)
     |     ^~~
  hint: assign the pointer to a variable: p = new(...)
```

### A bitwise operation on something that is not an integer

```meem
func main():
    print(1.5 & 1)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0198] line 2:15 - the bitwise operation '&' is only for integers but the type 'f64' was found
   2 |     print(1.5 & 1)
     |               ^
  hint: the bitwise operations are on integers (in two's complement).
```

### A builtin that allocates with no allocator in no_default

```meem
no_default

func main():
    n = str(5)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0258] line 4:9 - 'str' with no allocator allocates from the default one (or frees to it): the unit is in no_default mode (nothing allocates from the default allocator)
   4 |     n = str(5)
     |         ^~~
  hint: pass the allocator last: str(..., a).
```

### copy on something that is not a container

```meem
func main():
    print(copy(5))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0063] line 2:16 - 'copy' works with lists, maps, structs, arrays and strings but the type 'i64' was found
   2 |     print(copy(5))
     |                ^
  hint: single values are copied on assignment on their own.
```

### The module does not hold the name

```meem
import math

func main():
    print(math.square_root(4.0))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0168] example.me:4:16 - the module 'math' does not hold 'square_root'
   4 |     print(math.square_root(4.0))
     |                ^~~~~~~~~~~
  hint: what it holds: sqrt, pow, abs, abs_int, floor, ceil, round, trunc, round_to, min, max, min_int, max_int, sin, cos, tan, asin, acos, atan, atan2, to_radians, to_degrees, log, log10, log2, exp, gcd, lcm, is_nan, is_inf, format_float, format_int, pi, e
```

### The removed operator ..

```meem
func main():
    print("a" .. "b")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[lexical error E0005] line 2:15 - the '..' operator was removed from the language: use "+" between two strings, or a comma inside print
   2 |     print("a" .. "b")
     |               ^~
  hint: "the number " + str(5) or print("the number", 5)
```

### A text that is not closed

```meem
func main():
    print("mrhba)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[lexical error E0007] line 2:11 - an unclosed double quote
   2 |     print("mrhba)
     |           ^~~~~~~
  hint: add a " at the end of the text.
```

### An incomplete expression

```meem
func main():
    x = 1 +
    print(x)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0024] line 2:12 - an incomplete expression: expected a value but found the end of the line
   2 |     x = 1 +
     |            ^
  hint: complete the expression with a value or a variable (after '=' or '+', say).
```

### A module where a value is needed

```meem
import math

func main():
    x = math
    print(x)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0090] example.me:4:9 - 'math' is an imported module, not a value
   4 |     x = math
     |         ^~~~
  hint: write what you want from it after the dot: math.name or math.function(...)
```

### A type that takes no item types

```meem
func main():
    x i64[str] = 1
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0156] line 2:7 - the type 'i64' does not take item types in brackets
   2 |     x i64[str] = 1
     |       ^~~
  hint: the brackets are for containers and pointers only: list[i64] map[str, i64] array[i64, 3] pointer[i64]
```

### A comparison that is not supported

```meem
func main():
    a = [1]
    b = [2]
    print(a < b)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0146] line 4:13 - the comparison '<' is not supported for the type 'list[i64]'
   4 |     print(a < b)
     |             ^
  hint: lists, arrays, maps and optional values have no order: compare their items one by one.
```

### A struct defined twice

```meem
struct point:
    x i64
struct point:
    y i64
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0583] line 1:1 - the program has no  func main()
   1 | struct point:
     | ^
  hint: the program starts at 'main': write  func main():  and put the statements in it. scripts/migrate_0_20.py converts a program written for 0.19.

[semantic error E0165] line 3:1 - the struct 'point' is already defined (line 1)
   3 | struct point:
     | ^
  hint: struct names are unique in the whole program even when they are defined inside different functions; pick another name.

could not finish: 2 errors found.
```

### Comparing two different types

```meem
func main():
    print(1 == "1")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0229] line 2:13 - cannot compare the different types 'i64' and 'str'
   2 |     print(1 == "1")
     |             ^~
```

### Items of different types

```meem
func main():
    q = [1, "two", 3]
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0187] line 2:9 - every item of the list must be of the same type (expected 'i64' and found 'str')
   2 |     q = [1, "two", 3]
     |         ^
```

### An array of another size

```meem
func main():
    m array[i64, 3] = [1, 2]
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0143] line 2:23 - the array is declared with size 3 but the value holds 2 items
   2 |     m array[i64, 3] = [1, 2]
     |                       ^
  hint: how many items are in the brackets must equal the size written in the type.
```

### A loop variable of another type

```meem
func main():
    z = "text"
    loop z in range(0, 3):
        print(z)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0232] line 3:10 - the loop variable 'z' was defined earlier with the type 'str' and cannot take items of type 'i64'
   3 |     loop z in range(0, 3):
     |          ^
  hint: pick another name for the loop variable.
```

### A struct that holds itself

```meem
struct node:
    value i64
    next node
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0583] line 1:1 - the program has no  func main()
   1 | struct node:
     | ^
  hint: the program starts at 'main': write  func main():  and put the statements in it. scripts/migrate_0_20.py converts a program written for 0.19.

[semantic error E0166] line 3:10 - the struct 'node' holds itself by value in the field 'next' (its size would be infinite)
   3 |     next node
     |          ^~~~
  hint: to hold several use dynlist[node]. for a link to one (a parent, the next one) keep all of them in one dynlist[node] and keep the number of its place:  next i64 = -1

could not finish: 2 errors found.
```

### join on something that is not a list of strings

```meem
func main():
    print(join([1, 2], ","))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0171] line 2:16 - argument number 1 to 'join' must be a list of strings but the type 'list[i64]' was found
   2 |     print(join([1, 2], ","))
     |                ^
  hint: convert the items into strings first with str() and add them to a list of strings.
```

### append on something that is not a list

```meem
func main():
    n = "text"
    append(n, "s")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0042] line 3:5 - 'append' only works with lists but 'n' is of type 'str'
   3 |     append(n, "s")
     |     ^
```

### A range step of zero

```meem
func main():
    loop z in range(0, 10, 0):
        print(z)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0192] line 2:28 - the step of 'range' cannot be zero
   2 |     loop z in range(0, 10, 0):
     |                            ^
  hint: use a positive step to count up, or a negative one to count down.
```

### A command where a value is needed

```meem
func main():
    x = print("a")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0068] line 2:9 - 'print' is a command, not a function that returns a value
   2 |     x = print("a")
     |         ^~~~~
  hint: use it as a statement of its own only.
```


## lexical

| Id | Message | Exit code | Source | An example that causes it |
|---|---|---|---|---|
| `E0001` | '\u…' is half a surrogate pair, not a character | 2 | `lexer.py (unescape)` | — |
| `E0002` | the character '…' is not supported | 2 | `lexer.py (tokenize)` | `tests/programs/errors/comment_hash_removed.me` |
| `E0003` | a single-quoted character must hold exactly one character | 2 | `lexer.py (tokenize)` | — |
| `E0004` | the form '\…' needs … hex digits after it | 2 | `lexer.py (unescape)` | `tests/programs/errors/lexical_form_numeric.me` |
| `E0005` | the '..' operator was removed from the language: use "+" between two strings, or a comma inside print | 2 | `lexer.py (tokenize)` | `tests/programs/errors/colon_cancelled.me` |
| `E0006` | the indentation (…) does not match any earlier level | 2 | `lexer.py (tokenize)` | `tests/programs/errors/lexical_indent_leading.me` |
| `E0007` | an unclosed double quote | 2 | `lexer.py (tokenize)` | `tests/programs/errors/lexical_str_not_closed.me` |
| `E0008` | an unclosed single quote | 2 | `lexer.py (tokenize)` | — |
| `E0384` | the file … is not UTF-8 (an invalid byte 0x… at position …) | 2 | `main.py (decode_source)` | `tests/programs/safety/encoding_not_valid.me` |
| `E0432` | '...' (a variable number of arguments) is not supported: Meem has no variadic functions, and neither does an "extern" declaration | 2 | `lexer.py (tokenize)` | `tests/programs/errors/lexical_three_dots.me` |
| `E0434` | the bracket '…' was opened on line … and never closed | 2 | `lexer.py (tokenize)` | `tests/programs/errors/bracket_not_closes.me` |
| `E0475` | the … literal '…' is incomplete or holds something that is not one of its digits | 2 | `lexer.py (tokenize)` | `tests/programs/errors/literal_hex_missing.me` |
| `E0538` | the character '…' is not supported in a name | 2 | `lexer.py (tokenize)` | — |
| `E0539` | an unclosed '/*' comment | 2 | `lexer.py (tokenize)` | `tests/programs/errors/comment_not_closed.me` |

## syntax

| Id | Message | Exit code | Source | An example that causes it |
|---|---|---|---|---|
| `E0009` | 'errors:' needs at least one error name on a following line | 2 | `parser.py (_parse_statement)` | — |
| `E0011` | one error name per line | 2 | `parser.py (_parse_statement)` | — |
| `E0012` | the expression is deeper than the compiler supports (more than … levels of brackets or chained operations) | 2 | `parser.py (too_complex)` | `tests/programs/safety/brackets_deeper_from_limit.me` |
| `E0013` | the enum '…' needs at least one member on a following line | 2 | `parser.py (_parse_statement)` | — |
| `E0014` | an extern function is a declaration with no body: no ':' after it | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/syntax_extern.me` |
| `E0015` | nested functions are not supported: a function defined inside the function '…' | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/function_inside_function.me` |
| `E0016` | the left side of '=' cannot be assigned to | 2 | `parser.py (_parse_statement)` | — |
| `E0017` | the left side of '…' cannot be modified | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/syntax_builtin.me` |
| `E0018` | named values (name = value) are only for building structs, not for calling a function pointer | 2 | `parser.py (parse_primary)` | — |
| `E0019` | the line ended abruptly: expected … | 2 | `parser.py (consume)` | `tests/programs/errors/syntax_builtin.me` |
| `E0020` | the file ended before the expression was complete: expected a value or an expression | 2 | `parser.py (parse_primary)` | — |
| `E0021` | the file ended before the statement was complete: expected … | 2 | `parser.py (consume)` | — |
| `E0022` | after 'closure' comes one simple statement: a function call or an assignment | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/closure_errors.me` |
| `E0023` | the blocks nest deeper than the compiler supports (more than … levels) | 2 | `parser.py (parse_block)` | `tests/programs/safety/blocks_deeper_from_limit.me` |
| `E0024` | an incomplete expression: expected a value but found … | 2 | `parser.py (parse_primary)` | `tests/programs/errors/syntax_multi.me` |
| `E0025` | an invalid field definition inside the struct | 2 | `parser.py (parse_struct_field)` | — |
| `E0026` | a token that is not valid in this place: … | 2 | `parser.py (parse_primary)` | `tests/programs/errors/syntax_errors_limit.me` |
| `E0027` | an unexpected token … after the end of the statement | 2 | `parser.py (parse_statement)` | `tests/programs/errors/take_spelling.me` |
| `E0028` | one member per line: name, or name(field type), or name = value | 2 | `parser.py (_parse_statement)` | — |
| `E0029` | expected 'case' inside a 'match' block but found … | 2 | `parser.py (_parse_statement)` | — |
| `E0030` | expected a call or an assignment after 'closure' | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/closure_errors.me` |
| `E0031` | expected the function's name in C between quotes after 'as' | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/syntax_extern3.me` |
| `E0032` | expected a module name or a file path after 'import' | 2 | `parser.py (_parse_statement)` | — |
| `E0035` | expected … but found … | 2 | `parser.py (consume)` | `tests/programs/errors/bracket_no_matches.me` |
| `E0036` | … needs a body (a block) after the colon | 2 | `parser.py (_parse_block)` | — |
| `E0385` | the program is deeper than the compiler supports (very deep nesting in the expressions or the blocks) | 2 | `main.py (too_deep_error)` | — |
| `E0386` | an extra comma in the arguments of '…': there is no value after it | 2 | `parser.py (extra_comma_error)` | `tests/programs/errors/syntax_comma_trailing.me` |
| `E0387` | an extra comma in the arguments of '…': there is no value before it | 2 | `parser.py (extra_comma_error)` | `tests/programs/errors/syntax_comma_trailing.me` |
| `E0433` | '…' is a reserved word and cannot be a name | 2 | `parser.py (check_name)` | `tests/programs/errors/word_reserved_name.me` |
| `E0442` | '?' once: an optional type is not optional again | 2 | `parser.py (parse_type)` | — |
| `E0448` | 'from' comes before 'with': error.name from e with values | 2 | `parser.py (parse_error_context)` | — |
| `E0474` | '…' is a builtin's name and cannot be the name of a variable or a parameter | 2 | `parser.py (binding)` | `tests/programs/errors/name_builtin_as_param.me` |
| `E0479` | an opaque struct with no fields cannot be packed | 2 | `parser.py (_parse_statement)` | — |
| `E0483` | the value of the enum member '…' is an integer literal | 2 | `parser.py (_parse_statement)` | — |
| `E0484` | a tuple has two fields or more | 2 | `parser.py (parse_tuple_type)` | `tests/programs/errors/tuple_with_field_one.me` |
| `E0485` | the field '…' is repeated in the tuple | 2 | `parser.py (parse_tuple_type)` | — |
| `E0505` | expected ',' or ']' after the type-parameter name | 2 | `parser.py (parse_type_params)` | `tests/programs/errors/generic_errors.me` |
| `E0511` | the cstruct '…' cannot be generic | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/struct_c_generic.me` |
| `E0515` | the extern function '…' cannot be generic | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/extern_generic.me` |
| `E0545` | 'err_closure' was removed in 0.19.0 | 2 | `parser.py (_parse_statement)` | — |
| `E0546` | the '!T' return type was removed in 0.19.0 | 2 | `parser.py (_parse_type_base)` | `tests/programs/errors/no_message_chained.me` |
| `E0547` | 'error?' comes last in the return type | 2 | `parser.py (parse_return_type)` | — |
| `E0548` | the field '…' is repeated in the return type | 2 | `parser.py (parse_return_type)` | — |
| `E0561` | '…' was removed in 0.20.0: the only loop is 'loop' | 2 | `parser.py (_parse_statement)` | — |
| `E0574` | '&T' is only written in a function parameter | 2 | `parser.py (parse_type)` | `tests/programs/errors/reference_type_outside_parameter.me` |
| `E0575` | '&' once: a reference is not a reference again | 2 | `parser.py (parse_type)` | `tests/programs/errors/reference_twice.me` |
| `E0578` | 'trait' was removed in 0.20.0: '==' and '<' are derived for every struct | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/trait_removed.me` |
| `E0579` | 'impl' was removed in 0.20.0: '==' and '<' are derived for every struct | 2 | `parser.py (reject_impl)` | `tests/programs/errors/impl_removed.me` |
| `E0586` | 'global' was removed in 0.20.0: there are no variables outside the functions | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/global_removed.me` |
| `E0587` | remove 'void': a function with no return type returns nothing | 2 | `parser.py (void_error)` | `tests/programs/errors/void_removed.me` |
| `E0624` | in a tuple either every field has a name or none has | 2 | `parser.py (tuple_names)` | — |
| `E0632` | '!' became 'not' in 0.22 | 2 | `parser.py (parse_unary)` | — |
| `E0633` | 'not' after an operator needs brackets | 2 | `parser.py (parse_unary)` | — |
| `E0642` | 'iferr' comes after a call of a function that may fail | 2 | `parser.py (parse_iferr)` | `tests/programs/errors/iferr_syntax.me` |
| `E0643` | 'iferr' gives its value to a name | 2 | `parser.py (parse_iferr)` | `tests/programs/errors/iferr_syntax.me` |
| `E0644` | 'private' was removed in 0.23.0: every definition belongs to its file alone | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/removed_0_23.me` |
| `E0645` | 'try' and 'iferr' are not written together | 2 | `parser.py (parse_value)` | `tests/programs/errors/removed_0_23.me` |
| `E0646` | 'try' comes before a call of a function that may fail | 2 | `parser.py (parse_value)` | `tests/programs/errors/iferr_syntax.me` |
| `E0647` | 'try' is only written at the start of a line, or right after '=' or 'return' | 2 | `parser.py (parse_primary)` | `tests/programs/errors/iferr_syntax.me` |
| `E0648` | 'try' takes one call, and nothing comes after it | 2 | `parser.py (parse_value)` | `tests/programs/errors/removed_0_23.me` |
| `E0649` | '…' after an error was removed in 0.23.0: an error is a name and one text | 2 | `parser.py (parse_error_context)` | `tests/programs/errors/removed_0_23.me` |
| `E0650` | an error takes one text | 2 | `parser.py (parse_primary)` | `tests/programs/errors/context_errors.me` |
| `E0651` | the brackets after an error's name hold its text | 2 | `parser.py (parse_primary)` | — |
| `E0652` | the parameter '…' has no type | 2 | `parser.py (parse_signature)` | `tests/programs/errors/removed_0_23.me` |
| `E0673` | the values of 'return' are written with no brackets | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/return_brackets.me` |
| `E0681` | a part of a list is for reading, and cannot be assigned to | 2 | `parser.py (_parse_statement)` | `tests/programs/errors/list_part_assigned.me` |
| `E0704` | '&' and 'take' are not written together | 2 | `parser.py (parse_type)` | `tests/programs/errors/take_spelling.me` |
| `E0705` | 'take T' is only written in a function parameter | 2 | `parser.py (parse_type)` | — |

## semantic

| Id | Message | Exit code | Source | An example that causes it |
|---|---|---|---|---|
| `E0037` | '+' on two non-constant strings allocates from the default allocator | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | — |
| `E0038` | '+=' on a str allocates from the default allocator | 2 | `semantic_analyzer.py (visit_AugAssignNode)` | — |
| `E0039` | 'errors:' is only at the top level of the file | 2 | `semantic_analyzer.py (visit_ErrorSetNode)` | — |
| `E0040` | 'return' cannot be used outside a function | 2 | `semantic_analyzer.py (visit_ReturnNode)` | — |
| `E0041` | 'append' only works with lists but the type '…' was found | 2 | `builtin_funcs.py (emit)` | — |
| `E0042` | 'append' only works with lists but … is of type '…' | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_builtin.me` |
| `E0043` | 'default' is named | 2 | `semantic_analyzer.py (visit_VarNode)` | — |
| `E0044` | 'no_default' is a header written at the top of the file before any statement | 2 | `semantic_analyzer.py (visit_NoDefaultNode)` | `tests/programs/errors/no_default_errors.me` |
| `E0045` | 'unchecked' comes before an assignment to an item: unchecked container[index] = value | 2 | `semantic_analyzer.py (analyze_statement)` | — |
| `E0046` | 'unchecked' comes before an indexing or a conversion to a fixed-size type: unchecked container[index], unchecked i8(x) | 2 | `semantic_analyzer.py (visit_UncheckedNode)` | `tests/programs/errors/layer_low_errors.me` |
| `E0047` | 'skip' cannot be used outside a loop | 2 | `semantic_analyzer.py (visit_ContinueNode)` | — |
| `E0048` | 'enum' is only at the top level of the file | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | — |
| `E0049` | 'stop' cannot be used outside a loop | 2 | `semantic_analyzer.py (visit_BreakNode)` | `tests/programs/errors/semantic_multi.me` |
| `E0050` | 'new' with no allocator allocates from the default one | 2 | `semantic_analyzer.py (analyze_new)` | — |
| `E0055` | 'slice' takes a pointer to a block but '…' was found | 2 | `lowlevel.py (check)` | `tests/programs/errors/layer_low_errors.me` |
| `E0056` | 'raw_slice' takes a raw_pointer but '…' was found | 2 | `lowlevel.py (check)` | — |
| `E0058` | 'list_of' takes a list, not '…' | 2 | `builtin_funcs.py (check)` | — |
| `E0059` | 'piece' takes a slice but '…' was found | 2 | `lowlevel.py (check)` | `tests/programs/errors/layer_low_errors.me` |
| `E0060` | 'fixed_buffer' takes a slice[byte], not '…' | 2 | `allocators.py (check)` | `tests/programs/errors/layer_low_errors.me` |
| `E0061` | 'range' is only used in the head of a 'loop' | 2 | `builtin_funcs.py (emit)` | `tests/programs/errors/semantic_builtin.me` |
| `E0062` | 'from_c_str' takes a c_str (pointer[u8]) but '…' was found | 2 | `lowlevel.py (check)` | `tests/programs/errors/str_c_errors.me` |
| `E0063` | 'copy' works with lists, maps, structs, arrays and strings but the type '…' was found | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/containers_with_allocator_errors.me` |
| `E0065` | 'c_str' takes a str but '…' was found | 2 | `lowlevel.py (check)` | `tests/programs/errors/str_c_errors.me` |
| `E0068` | '…' is a command, not a function that returns a value | 2 | `semantic_analyzer.py (analyze_value)` | `tests/programs/errors/semantic_builtin.me` |
| `E0069` | '…' is a function's name, not a variable | 2 | `semantic_analyzer.py (undefined_name_error)` | — |
| `E0070` | '…' is a struct's name, not a variable | 2 | `semantic_analyzer.py (undefined_name_error)` | — |
| `E0072` | '…' with no allocator allocates from the default one (or frees to it) | 2 | `semantic_analyzer.py (analyze_builtin)` | — |
| `E0073` | '…' takes … but the type '…' was found | 2 | `collection_builtins.py (_check_container_search)` | `tests/programs/errors/functions_main_errors.me` |
| `E0074` | '…' needs a pointer but the argument is of type '…' | 2 | `builtin_funcs.py (_require_pointer)` | `tests/programs/errors/semantic_extern.me` |
| `E0075` | '…' converts a number, not '…' | 2 | `lowlevel.py (check)` | `tests/programs/errors/semantic_builtin.me` |
| `E0076` | '…' works with lists but the type '…' was found | 2 | `collection_builtins.py (_require_list)` | `tests/programs/errors/semantic_sort_b.me` |
| `E0077` | '…' only works with maps but the type '…' was found | 2 | `builtin_funcs.py (_check_dict_and_key)` | — |
| `E0078` | '…' works with maps but the type '…' was found | 2 | `collection_builtins.py (check)` | `tests/programs/errors/functions_main_errors.me` |
| `E0079` | '…' is only used in the head of a 'loop' | 2 | `semantic_analyzer.py (analyze_builtin)` | — |
| `E0081` | '…' on a list whose items are '…' is not supported | 2 | `collection_builtins.py (_check_container_search)` | `tests/programs/errors/functions_main_errors.me` |
| `E0082` | '…' is not a module imported in this file | 2 | `semantic_analyzer.py (visit_CallExprNode)` | `tests/programs/errors/semantic_call_expression.me` |
| `E0086` | '…' is a variable, not a function | 2 | `semantic_analyzer.py (visit_FuncCallNode)` | — |
| `E0088` | '…' is of type '…' and is not a function to call | 2 | `semantic_analyzer.py (visit_CallExprNode)` | `tests/programs/errors/semantic_call_expression.me` |
| `E0089` | '…' of type '…' …, got … | 2 | `semantic_analyzer.py (analyze_indirect_call)` | `tests/programs/errors/pointer_func_errors.me` |
| `E0090` | '…' is an imported module, not a value | 2 | `semantic_analyzer.py (undefined_name_error)` | `tests/programs/multi/18c_module_as_value.me` |
| `E0091` | '…' …, got … | 2 | `semantic_analyzer.py (analyze_builtin)` | `tests/programs/errors/semantic_builtin.me` |
| `E0092` | '…(...)' takes the member's number only | 2 | `semantic_analyzer.py (visit_FuncCallNode)` | — |
| `E0093` | '…(...)' takes a number (the member's number from 0), not '…' | 2 | `semantic_analyzer.py (visit_FuncCallNode)` | `tests/programs/errors/enum_errors.me` |
| `E0094` | '….…' is a constant, not a function | 2 | `modules.py (qualified)` | — |
| `E0095` | '….…' is a function or a struct, not a constant | 2 | `modules.py (qualified)` | `tests/programs/multi/18b_errors_name_qualified.me` |
| `E0096` | the parameter name '…' is repeated in the function '…' | 2 | `semantic_analyzer.py (visit_FuncDefNode)` | `tests/programs/errors/semantic_extern.me` |
| `E0097` | the name '…' is already used for a struct | 2 | `semantic_analyzer.py (visit_FuncDefNode)` | — |
| `E0098` | the name '…' is used for two modules imported in this file | 2 | `modules.py (load_module)` | `tests/programs/multi/18_errors_import.me` |
| `E0099` | the name '…' is already defined | 2 | `semantic_analyzer.py (visit_ExternFuncNode)` | `tests/programs/errors/semantic_extern.me` |
| `E0101` | the name '…' is already defined as a struct | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | — |
| `E0102` | the enum '…' has no member named '…' | 2 | `semantic_analyzer.py (analyze_generic_enum_ctor)` | `tests/programs/errors/enum_errors.me` |
| `E0103` | the enum '…' is already defined (line …) | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | — |
| `E0105` | the constant '…' is not defined in its module | 2 | `semantic_analyzer.py (visit_VarNode)` | — |
| `E0106` | the field '…' has no default value and comes after the field '…', which has one | 2 | `semantic_analyzer.py (visit_StructDefNode)` | `tests/programs/errors/arrays_no_zero_in_structs.me` |
| `E0107` | the field '…' in the cstruct '…' has no type | 2 | `semantic_analyzer.py (visit_StructDefNode)` | `tests/programs/errors/struct_c_errors.me` |
| `E0108` | the field '…' in the cstruct '…' is of type '…': it has no layout in C | 2 | `semantic_analyzer.py (check_c_field)` | `tests/programs/errors/struct_c_errors.me` |
| `E0109` | the field '…' is repeated in the struct '…' | 2 | `semantic_analyzer.py (visit_StructDefNode)` | — |
| `E0110` | the field '…' of the struct '…' has no default value and its value must be passed | 2 | `semantic_analyzer.py (analyze_struct_init)` | `tests/programs/errors/arrays_no_zero_in_structs.me` |
| `E0111` | the error '…' is not defined | 2 | `semantic_analyzer.py (visit_ErrorValueNode)` | — |
| `E0112` | the error '…' is repeated in 'errors:' | 2 | `semantic_analyzer.py (visit_ErrorSetNode)` | `tests/programs/errors/errors_misuse_use.me` |
| `E0113` | the error '…' is from the standard set: it is not defined again | 2 | `semantic_analyzer.py (visit_ErrorSetNode)` | `tests/programs/errors/errors_misuse_use.me` |
| `E0117` | the function '…' returns '…' in one place and '…' in another | 2 | `semantic_analyzer.py (check_container_return)` | `tests/programs/errors/semantic_batch_a.me` |
| `E0118` | the function '…' is not defined | 2 | `semantic_analyzer.py (visit_FuncCallNode)` | — |
| `E0119` | the function '…' cannot be taken as a value: its parameter or return types are not fully specified | 2 | `semantic_analyzer.py (function_value)` | `tests/programs/errors/function_global_value.me` |
| `E0120` | the function '…' is declared with the return type '…' but it returns no value | 2 | `semantic_analyzer.py (instantiate)` | `tests/programs/errors/semantic_batch_a.me` |
| `E0121` | the function '…' returns nothing, so there is no value to use | 2 | `semantic_analyzer.py (analyze_value)` | — |
| `E0122` | the function '…' has no return type and cannot return a value | 2 | `semantic_analyzer.py (visit_ReturnNode)` | `tests/programs/errors/semantic_functions_and_structs.me` |
| `E0123` | the function '…' must return a value of type '…' | 2 | `semantic_analyzer.py (visit_ReturnNode)` | — |
| `E0124` | the function '…' …, got … | 2 | `semantic_analyzer.py (analyze_extern_call)` | `tests/programs/errors/allocator_errors_compile.me` |
| `E0125` | the function or struct '…' is not defined | 2 | `semantic_analyzer.py (visit_FuncCallNode)` | `tests/programs/errors/convert_removed.me` |
| `E0126` | the extern function '…' cannot be taken as a value | 2 | `semantic_analyzer.py (function_value)` | `tests/programs/errors/pointer_func_errors.me` |
| `E0127` | the left side of '…' cannot be assigned to: the result of calling '…' is not a place | 2 | `semantic_analyzer.py (require_deref_target)` | `tests/programs/errors/semantic_pointers.me` |
| `E0128` | the number is too large | 2 | `semantic_analyzer.py (visit_NumberNode)` | — |
| `E0129` | the member '…' is repeated in the enum '…' | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | `tests/programs/errors/enum_errors.me` |
| `E0130` | the operation '…' is not supported for the types '…' and '…' | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/follow_on_errors.me` |
| `E0131` | the default branch 'case _' is repeated | 2 | `semantic_analyzer.py (visit_SwitchNode)` | — |
| `E0132` | the index must be an integer but '…' was found | 2 | `semantic_analyzer.py (index_low_level)` | — |
| `E0133` | the index … is outside the array's bounds (the size is …) | 2 | `semantic_analyzer.py (_check_array_bounds)` | — |
| `E0134` | division by zero | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/semantic_batch_a.me` |
| `E0135` | named values (name = value) are only for building structs, and '…' is not a struct | 2 | `semantic_analyzer.py (visit_FuncCallNode)` | `tests/programs/errors/semantic_extern.me` |
| `E0136` | the value is of type '…' and the list's items are '…' | 2 | `collection_builtins.py (_check_container_search)` | — |
| `E0137` | the pointer of type '…' has no fields | 2 | `semantic_analyzer.py (_struct_field)` | `tests/programs/errors/semantic_pointers.me` |
| `E0138` | the variable '…' is not defined in this scope | 2 | `semantic_analyzer.py (undefined_name_error)` | `tests/programs/check/str_errors.me` |
| `E0139` | the variable '…' is not defined: an assignment in 'closure' does not define a new variable | 2 | `semantic_analyzer.py (visit_DeferNode)` | `tests/programs/errors/closure_variable_new.me` |
| `E0140` | the variable '…' was defined earlier with the type '…' and cannot be defined again with the type '…' | 2 | `semantic_analyzer.py (visit_AssignNode)` | — |
| `E0141` | the variable or constant '…' is already defined in this scope | 2 | `semantic_analyzer.py (visit_ConstAssignNode)` | — |
| `E0142` | an array needs at least one item | 2 | `semantic_analyzer.py (visit_ArrayNode)` | — |
| `E0143` | the array is declared with size … but the value holds … | 2 | `semantic_analyzer.py (list_literal)` | `tests/programs/errors/semantic_types.me` |
| `E0144` | the parameter '…' in the extern function '…' is a function C will call: pass the name of a defined function directly | 2 | `semantic_analyzer.py (analyze_extern_call)` | `tests/programs/errors/pointer_func_errors.me` |
| `E0145` | the logical operator '…' needs boolean values but the type '…' was found | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | — |
| `E0146` | the comparison '…' is not supported for the type '…' | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/pointer_func_errors.me` |
| `E0147` | comparing lists, arrays, maps and structs directly is not supported | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | — |
| `E0148` | the imported file '…' is not UTF-8 | 2 | `modules.py (resolve_import)` | — |
| `E0149` | the imported file does not exist: … | 2 | `modules.py (locate)` | `tests/programs/multi/18_errors_import.me` |
| `E0150` | the position in '…' is an integer, not '…' | 2 | `collection_builtins.py (_require_index)` | `tests/programs/errors/functions_main_errors.me` |
| `E0151` | the type 'slice' needs its item type | 2 | `semantic_analyzer.py (resolve_declared)` | — |
| `E0152` | the type 'pointer' needs its pointee type | 2 | `semantic_analyzer.py (resolve_declared)` | `tests/programs/errors/semantic_pointers.me` |
| `E0153` | the type '…' is not fully specified or does not fit here | 2 | `semantic_analyzer.py (type_argument)` | — |
| `E0154` | the type '…' in a function passed to C is not supported | 2 | `semantic_analyzer.py (c_type)` | `tests/programs/errors/pointer_func_errors.me` |
| `E0155` | the type '…' in … of the extern function '…': … | 2 | `semantic_analyzer.py (c_type)` | `tests/programs/errors/semantic_extern.me` |
| `E0156` | the type '…' does not take item types in brackets | 2 | `semantic_analyzer.py (resolve_container_type)` | `tests/programs/errors/semantic_did_you_mean.me` |
| `E0157` | the type '…' does not support indexing | 2 | `semantic_analyzer.py (_index_container_error)` | `tests/programs/errors/branches_errors.me` |
| `E0158` | the type '…' has no fields | 2 | `semantic_analyzer.py (_struct_field)` | `tests/programs/errors/semantic_did_you_mean.me` |
| `E0159` | the type '…' is only a function's return type | 2 | `semantic_analyzer.py (resolve_declared)` | — |
| `E0161` | the struct '…' is not defined | 2 | `semantic_analyzer.py (visit_StructInitNode)` | — |
| `E0162` | the struct '…' has no field named '…' | 2 | `semantic_analyzer.py (_struct_field)` | `tests/programs/errors/semantic_did_you_mean.me` |
| `E0163` | the struct '…' is defined after '…' and is not held by value before it is defined | 2 | `semantic_analyzer.py (check_field_references)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0165` | the struct '…' is already defined (line …) | 2 | `semantic_analyzer.py (visit_StructDefNode)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0166` | the struct '…' holds itself by value in the field '…' (its size would be infinite) | 2 | `semantic_analyzer.py (check_field_references)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0167` | the module '…' does not exist | 2 | `modules.py (locate)` | `tests/programs/multi/18_errors_import.me` |
| `E0168` | the module '…' does not hold '…' | 2 | `modules.py (qualified)` | `tests/programs/errors/semantic_math.me` |
| `E0169` | the module '…' holds no struct named '…' | 2 | `modules.py (type_expr)` | `tests/programs/multi/12b_structs_error.me` |
| `E0170` | the module '…' is refused by the --no-system option | 2 | `semantic_analyzer.py (check_system_imports)` | — |
| `E0171` | argument number 1 to 'join' must be a list of strings but the type '…' was found | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_strings_and_copy.me` |
| `E0172` | argument number … to 'concat' is of type '…' and is not joined into a str | 2 | `builtin_funcs.py (check)` | — |
| `E0173` | argument number … to '…' cannot be printed: … | 2 | `semantic_analyzer.py (analyze_joined_arg)` | `tests/programs/errors/semantic_print_args.me` |
| `E0174` | argument number … to '…' is of type '…' and cannot be put in a message | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_print_args.me` |
| `E0175` | argument number … to '…' must be '…', not '…' | 2 | `std_intrinsics.py (_expect)` | — |
| `E0176` | argument number … to '…' must be of type '…' but '…' was passed | 2 | `semantic_analyzer.py (analyze_indirect_call)` | `tests/programs/errors/pointer_func_errors.me` |
| `E0177` | argument number … to '…' must be a str but the type '…' was found | 2 | `collection_builtins.py (_require_text)` | `tests/programs/errors/functions_main_errors.me` |
| `E0178` | argument number … to '…' must be … but the type '…' was found | 2 | `builtin_funcs.py (_require)` | `tests/programs/errors/semantic_strings_and_copy.me` |
| `E0179` | the argument for the parameter '…' in the function '…' must be of type '…' but '…' was passed | 2 | `semantic_analyzer.py (analyze_call)` | `tests/programs/errors/follow_on_errors.me` |
| `E0180` | the argument for the parameter '…' in the extern function '…' must be of type '…' (…) but '…' was passed | 2 | `semantic_analyzer.py (analyze_extern_call)` | `tests/programs/errors/semantic_extern.me` |
| `E0181` | the argument here is a written type (i64, byte, a struct's name, pointer[...], slice[...]), not a value | 2 | `semantic_analyzer.py (written)` | — |
| `E0182` | an 'extern' declaration is only at the top level of the file, not inside a function | 2 | `semantic_analyzer.py (visit_ExternFuncNode)` | `tests/programs/errors/semantic_extern.me` |
| `E0183` | an 'extern' declaration is refused by the --no-ffi option | 2 | `semantic_analyzer.py (visit_ExternFuncNode)` | `tests/programs/extern/PermissionDenied.me` |
| `E0184` | could not settle what the function '…' returns at this recursive call | 2 | `semantic_analyzer.py (analyze_call)` | `tests/programs/errors/semantic_batch_a.me` |
| `E0186` | an 'import' statement after other statements | 2 | `modules.py (load_module)` | `tests/programs/multi/18_errors_import.me` |
| `E0187` | every item of … must be of the same type (expected '…' and found '…') | 2 | `semantic_analyzer.py (_unify_element_types)` | `tests/programs/errors/semantic_multi.me` |
| `E0188` | an array's size must be 1 or more | 2 | `semantic_analyzer.py (resolve_container_type)` | `tests/programs/errors/semantic_types.me` |
| `E0189` | an array's size must be an integer but '…' was found | 2 | `semantic_analyzer.py (visit_ArrayNode)` | — |
| `E0190` | the bounds of 'range' must be integers but the type '…' was found | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_builtin.me` |
| `E0191` | a piece's two bounds are integers, not '…' | 2 | `lowlevel.py (check)` | — |
| `E0192` | the step of 'range' cannot be zero | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_batch_a.me` |
| `E0193` | 'len' only works with lists, arrays, maps and strings but the type '…' was found | 2 | `builtin_funcs.py (check)` | — |
| `E0194` | 'len' does not work with the type '…' | 2 | `builtin_funcs.py (emit)` | — |
| `E0195` | the form of the type '…' is not correct | 2 | `semantic_analyzer.py (bad_form)` | `tests/programs/errors/semantic_types.me` |
| `E0196` | a slice's length is an integer, not '…' | 2 | `lowlevel.py (check)` | — |
| `E0197` | the item count in '…' is an integer, not '…' | 2 | `lowlevel.py (check)` | — |
| `E0198` | the bitwise operation '…' is only for integers but the type '…' was found | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/ops_bits_errors.me` |
| `E0199` | a list's or an array's index must be an integer but '…' was found | 2 | `semantic_analyzer.py (visit_IndexNode)` | — |
| `E0200` | a string's index must be an integer but '…' was found | 2 | `semantic_analyzer.py (visit_IndexNode)` | `tests/programs/errors/semantic_strings_and_copy.me` |
| `E0202` | the value of the field '…' is of type '…' but the field in the struct '…' is of type '…' | 2 | `semantic_analyzer.py (analyze_struct_init)` | `tests/programs/errors/semantic_pointers.me` |
| `E0203` | a literal value that allocates from the default allocator | 2 | `semantic_analyzer.py (check_literal_allocation)` | — |
| `E0205` | no cast from '…' to '…' | 2 | `lowlevel.py (check)` | `tests/programs/errors/layer_low_errors.me` |
| `E0206` | pointers are only compared with '==' and '!=' | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/semantic_pointers.me` |
| `E0207` | the items of '…' cannot be of type '…' | 2 | `semantic_analyzer.py (element)` | — |
| `E0208` | the field '…' cannot be of type '…' | 2 | `semantic_analyzer.py (struct_field_type)` | — |
| `E0209` | the type of the parameter '…' cannot be '…' | 2 | `semantic_analyzer.py (visit_FuncDefNode)` | — |
| `E0210` | an item cannot be appended to the array … because its size is fixed | 2 | `builtin_funcs.py (check)` | — |
| `E0211` | cannot make a pointer: there is no value to point to | 2 | `semantic_analyzer.py (analyze_new)` | — |
| `E0212` | cannot make a pointer to 'nil' without a type | 2 | `semantic_analyzer.py (analyze_new)` | `tests/programs/errors/semantic_pointers.me` |
| `E0213` | cannot make a pointer to '…' | 2 | `semantic_analyzer.py (resolve_container_type)` | — |
| `E0214` | cannot build … of type '…': the item type is not fully specified | 2 | `semantic_analyzer.py (empty_literal_type)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0215` | 'append' cannot be used with the map … | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_builtin.me` |
| `E0216` | the constant '…' cannot be used as the loop variable | 2 | `semantic_analyzer.py (check_loop_variable)` | `tests/programs/precision/loop_and_const.me` |
| `E0217` | the fraction type '…' cannot be used in 'match' | 2 | `semantic_analyzer.py (visit_SwitchNode)` | `tests/programs/errors/match_by_float.me` |
| `E0218` | the type '…' cannot be used in 'match' | 2 | `semantic_analyzer.py (visit_SwitchNode)` | — |
| `E0219` | cannot assign to '….…': what the module '…' exports are constants, functions and structs, and they are not changed from outside it | 2 | `modules.py (visit)` | `tests/programs/multi/13b_consts_error.me` |
| `E0220` | cannot iterate over the type '…' | 2 | `semantic_analyzer.py (visit_ForInNode)` | `tests/programs/errors/semantic_did_you_mean.me` |
| `E0221` | the constant '…' cannot be freed: 'free' makes the pointer nil, which changes the constant | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_pointers.me` |
| `E0224` | cannot convert … into a str | 2 | `builtin_funcs.py (check)` | `tests/programs/errors/semantic_add_strings.me` |
| `E0225` | the value of the constant '…' cannot be changed | 2 | `semantic_analyzer.py (visit_AssignNode)` | `tests/programs/errors/errors_misuse_use.me` |
| `E0226` | cannot add '…' and '…' with '+': the two types differ and there is no automatic conversion | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/semantic_add_strings.me` |
| `E0227` | cannot add '…' and '…' with '+=': the two types differ and there is no automatic conversion | 2 | `semantic_analyzer.py (visit_AugAssignNode)` | — |
| `E0228` | a pointer cannot be indexed | 2 | `semantic_analyzer.py (_index_container_error)` | — |
| `E0229` | cannot compare the different types '…' and '…' | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/enum_errors.me` |
| `E0231` | no … with an explicit allocator for a slot of type '…': it holds a managed value (a str, a list or a map) | 2 | `semantic_analyzer.py (check_explicit_allocator)` | — |
| `E0232` | the loop variable '…' was defined earlier with the type '…' and cannot take items of type '…' | 2 | `semantic_analyzer.py (check_loop_variable)` | `tests/programs/errors/loop_key_value.me` |
| `E0233` | the minus operator '-' only applies to numbers but the type '…' was found | 2 | `semantic_analyzer.py (visit_UnaryOpNode)` | — |
| `E0235` | the map's key is of type '…', not '…' | 2 | `collection_builtins.py (_check_container_search)` | — |
| `E0236` | the map's key should be of type '…', not '…' | 2 | `semantic_analyzer.py (visit_IndexNode)` | `tests/programs/errors/semantic_builtin.me` |
| `E0237` | the comparator of 'sort_by' is of type '…' but '…' was found | 2 | `collection_builtins.py (check)` | `tests/programs/errors/semantic_sort_b.me` |
| `E0238` | the result of '…' here is of type '…' and cannot be stored in a place of type '…' | 2 | `semantic_analyzer.py (visit_AugAssignNode)` | `tests/programs/errors/semantic_builtin.me` |
| `E0239` | the bitwise not '~' is only for integers but the type '…' was found | 2 | `semantic_analyzer.py (visit_UnaryOpNode)` | `tests/programs/errors/ops_bits_errors.me` |
| `E0240` | the return type 'nil' is not supported: a function that returns nothing is written with no return type | 2 | `semantic_analyzer.py (visit_FuncDefNode)` | — |
| `E0241` | the return type '…' is not valid | 2 | `semantic_analyzer.py (resolve_declared)` | — |
| `E0242` | the return type '…' in '…' is not valid | 2 | `semantic_analyzer.py (resolve_function_type)` | — |
| `E0243` | the case's type '…' does not match the expression's type '…' | 2 | `semantic_analyzer.py (visit_SwitchNode)` | — |
| `E0244` | the type of the field '…' is not fully specified: '…' | 2 | `semantic_analyzer.py (generic_field_type)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0246` | the returned value's type '…' does not match the declared return type '…' of the function '…' | 2 | `semantic_analyzer.py (visit_ReturnNode)` | `tests/programs/errors/semantic_batch_a.me` |
| `E0247` | the type of the parameter '…' in '…' is not valid | 2 | `semantic_analyzer.py (resolve_function_type)` | — |
| `E0248` | the key type '…' is not supported in maps | 2 | `semantic_analyzer.py (dict_literal)` | `tests/programs/errors/map_key_not_possible.me` |
| `E0249` | unknown type '…' | 2 | `semantic_analyzer.py (resolve_declared)` | `tests/programs/errors/follow_on_errors.me` |
| `E0250` | the pointee's type is not fully specified: '…' | 2 | `semantic_analyzer.py (resolve_container_type)` | `tests/programs/errors/semantic_pointers.me` |
| `E0251` | the map's key type '…' does not match the expected '…' | 2 | `semantic_analyzer.py (visit_IndexAssignNode)` | — |
| `E0252` | the type of … '…' does not match the declared type '…' | 2 | `semantic_analyzer.py (apply_declared)` | `tests/programs/errors/ints_sized_errors.me` |
| `E0253` | this file is a program, not a library: it has an executable statement at the top level | 2 | `modules.py (check_library_statements)` | `tests/programs/multi/6_library_bad.me` |
| `E0254` | the last allocator argument to '…' is left out | 2 | `semantic_analyzer.py (analyze_call)` | — |
| `E0255` | … cannot be of type '…': it holds a managed value (a str, a list or a map) | 2 | `semantic_analyzer.py (require_raw_element)` | — |
| `E0256` | … is an allocator (of type 'allocator'), not '…' | 2 | `allocators.py (require_allocator)` | `tests/programs/errors/allocator_errors_compile.me` |
| `E0257` | … must be a boolean value (true/false) but it is of type '…' | 2 | `semantic_analyzer.py (check_condition)` | `tests/programs/errors/semantic_multi.me` |
| `E0258` | …: the unit is in no_default mode (nothing allocates from the default allocator) | 2 | `semantic_analyzer.py (no_default_error)` | `tests/programs/errors/no_default_errors.me` |
| `E0388` | the 'match' on the enum '…' does not name: … | 2 | `semantic_analyzer.py (visit_SwitchNode)` | `tests/programs/errors/enum_errors.me` |
| `E0389` | the reference-counting machinery was used (…) and MEEM_FORBID_RC forbids it | 2 | `codegen.py (forbid_rc)` | — |
| `E0390` | a circular import: … | 2 | `modules.py (resolve_import)` | `tests/programs/multi/7_circular.me` |
| `E0391` | the field '…' in the struct '…' has no type | 2 | `semantic_analyzer.py (untyped_field_error)` | `tests/programs/errors/forms_removed.me` |
| `E0392` | the old form for defining an array was removed | 2 | `semantic_analyzer.py (visit_IndexAssignNode)` | `tests/programs/errors/forms_removed.me` |
| `E0393` | an internal compiler error during the check (…): … | 2 | `main.py (check_source)` | — |
| `E0394` | verification of the generated LLVM code failed: … | 2 | `codegen.py (finish_module)` | — |
| `E0395` | cannot compare '…' with '…' | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/semantic_pointers.me` |
| `E0396` | cannot compare '…' with '…': two different kinds of pointer | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/semantic_pointers.me` |
| `E0398` | … with no item type | 2 | `semantic_analyzer.py (empty_literal_type)` | `tests/programs/errors/forms_removed.me` |
| `E0406` | the default value of the field '…' is of type '…' but the field is of type '…' | 2 | `semantic_analyzer.py (struct_field_type)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0408` | cannot assign a value of type '…' to the variable '…' of type '…' | 2 | `semantic_analyzer.py (visit_AssignNode)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0409` | the value's type '…' does not match the type of the field '…', which is '…' | 2 | `semantic_analyzer.py (visit_SetFieldNode)` | `tests/programs/errors/semantic_did_you_mean.me` |
| `E0410` | the value's type '…' does not match the item type '…' | 2 | `semantic_analyzer.py (visit_IndexAssignNode)` | — |
| `E0411` | the value's type '…' does not match the list's item type '…' | 2 | `semantic_analyzer.py (visit_IndexAssignNode)` | `tests/programs/errors/functions_main_errors.me` |
| `E0412` | the value's type '…' does not match the map's value type '…' | 2 | `semantic_analyzer.py (visit_IndexAssignNode)` | `tests/programs/errors/semantic_did_you_mean.me` |
| `E0413` | the value's type '…' does not match the pointee's type '…' | 2 | `semantic_analyzer.py (visit_DerefAssignNode)` | `tests/programs/errors/semantic_pointers.me` |
| `E0414` | … is only written inside a 'danger' region | 2 | `semantic_analyzer.py (require_unsafe)` | `tests/programs/errors/layer_low_errors.me` |
| `E0415` | … is refused by the --no-unsafe option | 2 | `semantic_analyzer.py (forbid_when_no_unsafe)` | `tests/programs/errors/no_danger.me` |
| `E0423` | the field '…' was given a value more than once when building the struct '…' | 2 | `semantic_analyzer.py (analyze_struct_init)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0424` | the struct '…' has no fields, but values were passed to it | 2 | `semantic_analyzer.py (analyze_struct_init)` | — |
| `E0425` | the struct '…' has only …, got … | 2 | `semantic_analyzer.py (analyze_struct_init)` | `tests/programs/errors/semantic_functions_and_structs.me` |
| `E0426` | a value with no name after named values when building the struct '…' | 2 | `semantic_analyzer.py (analyze_struct_init)` | `tests/programs/errors/semantic_structs_nominal.me` |
| `E0435` | '…' does not end in .me: the main file must be a Meem source file | 2 | `modules.py (load_program)` | — |
| `E0436` | '…' starts with the value nil and no type | 2 | `semantic_analyzer.py (visit_AssignNode)` | `tests/programs/errors/semantic_did_you_mean.me` |
| `E0437` | '…' of type '…' is never nil | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/container_nil.me` |
| `E0438` | the type '…' is not valid: '…' … | 2 | `semantic_analyzer.py (resolve_optional)` | — |
| `E0440` | argument number … to '…' is of type '…' and may be nil | 2 | `semantic_analyzer.py (analyze_builtin)` | `tests/programs/errors/branches_errors.me` |
| `E0441` | item … is of type '…' and '…' was expected | 2 | `semantic_analyzer.py (optional_elements)` | — |
| `E0444` | the type 'str_or_nil' was removed: write str? | 2 | `semantic_analyzer.py (c_type)` | — |
| `E0449` | the 'match' on the error of '…' does not name: … | 2 | `semantic_analyzer.py (check_error_sets)` | `tests/programs/multi/31d_match_a_kept_error.me` |
| `E0450` | the error set of '…' is not known here: add case _ | 2 | `semantic_analyzer.py (check_error_sets)` | — |
| `E0451` | '…' does not return the error '…' | 2 | `semantic_analyzer.py (check_error_sets)` | `tests/programs/multi/31d_match_a_kept_error.me` |
| `E0453` | '…' may return the error '…', which is not in its declared set {…} | 2 | `semantic_analyzer.py (check_error_sets)` | — |
| `E0456` | the type '…' was removed: write its width, usually … | 2 | `semantic_analyzer.py (resolve_declared)` | — |
| `E0457` | the literal … is outside the range of '…' (… to …) | 2 | `semantic_analyzer.py (adapt_literal)` | `tests/programs/errors/ints_sized_errors.me` |
| `E0458` | '…' between '…' and '…': no type holds them both | 2 | `semantic_analyzer.py (numeric_peer)` | `tests/programs/errors/ints_sized_errors.me` |
| `E0459` | '…' is not assigned to '…' implicitly: the value may not fit | 2 | `semantic_analyzer.py (apply_declared)` | `tests/programs/errors/ints_sized_errors.me` |
| `E0460` | '…' on a fraction needs a rounding: math.trunc, floor, ceil or round | 2 | `lowlevel.py (check)` | `tests/programs/errors/ints_sized_errors.me` |
| `E0461` | '-' on '…': an unsigned type has no negative | 2 | `semantic_analyzer.py (visit_UnaryOpNode)` | `tests/programs/errors/ints_sized_errors.me` |
| `E0463` | the fraction literal … where an integer '…' is expected | 2 | `semantic_analyzer.py (adapt_literal)` | `tests/programs/errors/semantic_extern.me` |
| `E0464` | '…' is ambiguous in a dot call: … | 2 | `semantic_analyzer.py (try_uniform_call)` | — |
| `E0465` | no function '…' is called with a dot on a value of type '…' | 2 | `semantic_analyzer.py (try_uniform_call)` | `tests/programs/errors/ints_sized_errors.me` |
| `E0466` | 'parse' reads text, not '…' | 2 | `builtin_funcs.py (check)` | — |
| `E0467` | 'parse' reads a number of the numeric types, not '…' | 2 | `builtin_funcs.py (check)` | — |
| `E0468` | 'wrapping' converts an integer into an integer type | 2 | `builtin_funcs.py (check)` | — |
| `E0469` | '…' is for integers, not '…' | 2 | `builtin_funcs.py (check)` | — |
| `E0477` | the struct '…' by value in … of the extern function '…': Meem does not pass structs to C by value | 2 | `semantic_analyzer.py (c_type)` | `tests/programs/errors/semantic_extern.me` |
| `E0478` | the opaque struct '…' is not used by value: it has no fields and no size | 2 | `semantic_analyzer.py (opaque_by_value)` | `tests/programs/errors/struct_opaque_by_value.me` |
| `E0480` | the width of the enum '…' is an integer type with its size, not '…' | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | `tests/programs/errors/enum_values_bad.me` |
| `E0481` | the value of the member '…' (…) is outside the range of '…' (… to …) | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | `tests/programs/errors/enum_values_bad.me` |
| `E0482` | the value … is repeated in the enum '…': the members '…' and '…' | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | `tests/programs/errors/enum_values_bad.me` |
| `E0487` | the tuple '…' has … fields but the value holds … | 2 | `semantic_analyzer.py (analyze_tuple)` | — |
| `E0488` | the field '…' in the tuple is of type '…' but the value is of type '…' | 2 | `semantic_analyzer.py (analyze_tuple)` | `tests/programs/errors/tuples_bad.me` |
| `E0489` | destructuring is for a tuple, and the value is of type '…' | 2 | `semantic_analyzer.py (visit_DestructureNode)` | `tests/programs/errors/tuples_bad.me` |
| `E0490` | the destructuring has … names and the tuple '…' has … fields | 2 | `semantic_analyzer.py (visit_DestructureNode)` | `tests/programs/errors/follow_on_errors.me` |
| `E0491` | the type of the field '…' in the tuple is not valid: '…' | 2 | `semantic_analyzer.py (resolve_tuple_type)` | — |
| `E0493` | 'str_from_bytes' takes a slice[byte], not '…' | 2 | `collection_builtins.py (check)` | — |
| `E0495` | '_slice_data' takes a slice, not '…' | 2 | `std_intrinsics.py (check)` | — |
| `E0497` | the member '…' in the enum '…' has … fields but the case gave … | 2 | `semantic_analyzer.py (visit_SwitchNode)` | `tests/programs/errors/follow_on_errors.me` |
| `E0498` | the member '…' in the tagged union '…' has a payload: build it with brackets, like ….…(…) | 2 | `semantic_analyzer.py (bare_generic_member)` | `tests/programs/errors/generic_member_type_unknown.me` |
| `E0499` | the tagged union '…': a width is not given for a tagged union (its tag is always i64) | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | — |
| `E0500` | the member '…' in the enum '…' has no payload: use it without brackets | 2 | `semantic_analyzer.py (analyze_generic_enum_ctor)` | `tests/programs/errors/generic_member_type_unknown.me` |
| `E0501` | the field name '…' is repeated in the payload of the member '…' | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | — |
| `E0502` | the enum '…' does not match the expression's enum '…' | 2 | `semantic_analyzer.py (visit_SwitchNode)` | — |
| `E0503` | the member '…' in '…' needs …, got … | 2 | `semantic_analyzer.py (analyze_generic_enum_ctor)` | — |
| `E0504` | the pattern 'case ….…(...)' needs a tagged union but the expression is of type '…' | 2 | `semantic_analyzer.py (visit_SwitchNode)` | — |
| `E0506` | could not infer the type parameter '…' in '…' | 2 | `semantic_analyzer.py (infer_enum_args)` | `tests/programs/errors/generic_errors2.me` |
| `E0507` | the … '…' takes … (…), got … | 2 | `semantic_analyzer.py (generic_bindings)` | `tests/programs/errors/generic_errors2.me` |
| `E0508` | instantiating the generic … '…' never ends: every instance asks for one with a larger type (the depth limit is …) | 2 | `semantic_analyzer.py (check_generic_budget)` | — |
| `E0509` | the type parameter '…' is repeated in the … '…' | 2 | `semantic_analyzer.py (register_generic_template)` | `tests/programs/errors/generic_param_repeated.me` |
| `E0510` | the type parameter '…' in the … '…' is named after a builtin type | 2 | `semantic_analyzer.py (register_generic_template)` | `tests/programs/errors/generic_param_builtin.me` |
| `E0512` | the field '…' in the generic struct has no type | 2 | `semantic_analyzer.py (generic_field_type)` | — |
| `E0513` | the type parameters in '…' are types, not numbers | 2 | `semantic_analyzer.py (resolve_generic_type)` | — |
| `E0537` | '…' between two optional values ('…') is not supported | 2 | `semantic_analyzer.py (visit_BinaryOpNode)` | `tests/programs/errors/optional_equality.me` |
| `E0553` | the returned value's type '…' does not match '…' in the return type of the function '…' | 2 | `semantic_analyzer.py (check_success)` | — |
| `E0562` | 'deref(pointer).field' was removed in 0.20.0: write 'pointer.field' | 2 | `semantic_analyzer.py (_struct_field)` | — |
| `E0563` | the builtin '…' was removed in 0.20.0: one way for each thing | 2 | `semantic_analyzer.py (visit_FuncCallNode)` | — |
| `E0564` | '…' needs an allocator since 0.20.0: it is the allocator form of a form the language already has | 2 | `semantic_analyzer.py (analyze_builtin)` | `tests/programs/errors/containers_with_allocator_errors.me` |
| `E0565` | the parameter '…' is read-only and … | 2 | `semantic_analyzer.py (check_place_writable)` | `tests/programs/errors/references_read_only.me` |
| `E0566` | the parameter '…' is read-only and is not lent for changing with '&' | 2 | `semantic_analyzer.py (analyze_ref_arg)` | `tests/programs/errors/loop_key_value.me` |
| `E0567` | the constant '…' is not lent for changing with '&' | 2 | `semantic_analyzer.py (analyze_ref_arg)` | `tests/programs/errors/references_places.me` |
| `E0568` | the parameter '…' of '…' is written '&…': the argument is written '&' | 2 | `semantic_analyzer.py (check_ref_arguments)` | `tests/programs/errors/references_read_only.me` |
| `E0569` | the parameter '…' of '…' is read-only, so the argument is not written '&' | 2 | `semantic_analyzer.py (check_ref_arguments)` | `tests/programs/errors/references_read_only.me` |
| `E0570` | the reference argument for the parameter '…' in the function '…' must be of type '…' exactly but '…' was passed | 2 | `semantic_analyzer.py (analyze_call)` | `tests/programs/errors/references_places.me` |
| `E0571` | '&' is written before a variable, or before a field or an item of one | 2 | `semantic_analyzer.py (analyze_ref_arg)` | `tests/programs/errors/list_part_kept.me` |
| `E0572` | '&' is only written for an argument to a parameter declared '&T' | 2 | `semantic_analyzer.py (visit_RefNode)` | `tests/programs/errors/name_in_place_refused.me` |
| `E0573` | the parameter '…' of the extern function '…' is not written '&' | 2 | `semantic_analyzer.py (visit_ExternFuncNode)` | `tests/programs/errors/reference_extern.me` |
| `E0577` | the variable '…' is assigned and never read | 2 | `semantic_analyzer.py (unread_error)` | `tests/programs/errors/allocator_errors_compile.me` |
| `E0580` | '…' cannot be compared with '…': the field '…' of type '…' cannot be | 2 | `semantic_analyzer.py (compare_operator)` | `tests/programs/errors/map_key_not_possible.me` |
| `E0581` | '…' is a tagged union: it is not ordered with '…' | 2 | `semantic_analyzer.py (compare_operator)` | `tests/programs/errors/union_tagged_order.me` |
| `E0582` | … is outside the functions: a program's statements live in 'main' | 2 | `semantic_analyzer.py (check_top_level_declarations)` | `tests/programs/errors/top_level_code.me` |
| `E0583` | the program has no func main() | 2 | `semantic_analyzer.py (check_main_exists)` | `tests/programs/errors/main_missing.me` |
| `E0584` | 'main' takes no parameters | 2 | `semantic_analyzer.py (check_main_exists)` | `tests/programs/errors/main_signature.me` |
| `E0585` | 'main' returns '…': it returns nothing, or an error with error? | 2 | `semantic_analyzer.py (check_main_exists)` | `tests/programs/errors/main_returns.me` |
| `E0596` | '…' belongs to its loop and cannot be used after it | 2 | `ownership.py (say_after_loop)` | `tests/programs/errors/loop_key_value_changed.me` |
| `E0598` | '…' is lent with '&' and used again in the same statement | 2 | `ownership.py (say_overlap)` | `tests/programs/errors/index_that_lends.me` |
| `E0604` | … only inside 'danger' | 2 | `ownership.py (say_danger)` | `tests/programs/memory3/17_arena_escape.me` |
| `E0605` | '…' belongs to …, which frees it. remove this line | 2 | `ownership.py (say_free_borrowed)` | `tests/programs/memory3/11_free_through_reference.me` |
| `E0606` | '…' belongs to …. take a copy: copy(…) | 2 | `ownership.py (say_not_yours)` | `tests/programs/errors/field_does_not_move_out.me` |
| `E0607` | '…' changes while … (line …). change it after that | 2 | `ownership.py (say_changes)` | `tests/programs/memory3/25_match_binding.me` |
| `E0608` | '…' changes while … (line …). change it after that, or go over copy(…) | 2 | `ownership.py (say_changes)` | `tests/programs/errors/list_part_changed.me` |
| `E0609` | '…' is a tuple, and a tuple never changes | 2 | `semantic_analyzer.py (check_not_fixed)` | `tests/programs/errors/tuples_bad.me` |
| `E0610` | '…' is a …, and a … never changes: '…' needs a … | 2 | `semantic_analyzer.py (check_in_place_builtin)` | `tests/programs/errors/arrays_no_value.me` |
| `E0611` | '…' is a …, and a … never changes: … | 2 | `semantic_analyzer.py (check_not_fixed)` | — |
| `E0612` | '…' is freed by itself. remove this line | 2 | `ownership.py (say_free_plain)` | `tests/programs/memory3/07_view_after_free.me` |
| `E0613` | '…' is freed twice: also on line …. remove one of them | 2 | `ownership.py (say_twice)` | `tests/programs/memory3/02_double_free.me` |
| `E0614` | '…' is freed with '…'. remove this line, or free '…' | 2 | `ownership.py (say_free_part)` | `tests/programs/memory3/29_text_kept_from_item.me` |
| `E0615` | '…' is only read here: it is a part of …. … | 2 | `ownership.py (say_item)` | `tests/programs/errors/loop_with_place_changed.me` |
| `E0616` | '…' is used after it was freed on line …. move the free below this line | 2 | `ownership.py (say_used)` | `tests/programs/memory3/01_use_after_free.me` |
| `E0617` | '…' moved to … on line …, which owns it now. remove this free | 2 | `ownership.py (say_free_moved)` | `tests/programs/errors/take_moves.me` |
| `E0618` | '…' stays in '…'. take a copy: copy(…) | 2 | `ownership.py (say_part)` | `tests/programs/errors/field_does_not_move_out.me` |
| `E0619` | a tuple's index is a number written in the program, like t[0] | 2 | `semantic_analyzer.py (tuple_item)` | — |
| `E0620` | an empty '…' needs its type | 2 | `semantic_analyzer.py (dynamic_literal)` | — |
| `E0621` | the type '…' needs its item type | 2 | `semantic_analyzer.py (resolve_declared)` | — |
| `E0622` | this item of the tuple has no type of its own | 2 | `semantic_analyzer.py (visit_TupleNode)` | — |
| `E0623` | this tuple has … items, from [0] to […] | 2 | `semantic_analyzer.py (tuple_item)` | — |
| `E0625` | a constant never changes, so '…' is not dynamic | 2 | `semantic_analyzer.py (visit_ConstAssignNode)` | — |
| `E0627` | '…' is used after it moved to … on line …. write copy(…) on that line | 2 | `ownership.py (say_used)` | `tests/programs/errors/field_does_not_move_out.me` |
| `E0628` | the place of an item in 'swap' is an integer, not '…' | 2 | `collection_builtins.py (check)` | — |
| `E0629` | 'char' takes the number of a character, not '…' | 2 | `builtin_funcs.py (check)` | — |
| `E0630` | 'not' needs a boolean value but the type '…' was found | 2 | `semantic_analyzer.py (visit_UnaryOpNode)` | — |
| `E0634` | '…' belongs to the …. write … | 2 | `semantic_analyzer.py (undefined_name_error)` | `tests/programs/multi/12b_structs_error.me` |
| `E0635` | '…' is freed while a … reads it (line …). move the free below the …, or remove it | 2 | `ownership.py (say_changes)` | `tests/programs/errors/list_part_changed.me` |
| `E0636` | '…' is … on line …, so the next round of this loop may find it empty. … | 2 | `ownership.py (say_used)` | `tests/programs/errors/take_moves.me` |
| `E0653` | 'err' is a name in this function, and 'iferr' gives it to the error | 2 | `semantic_analyzer.py (visit_IfErrNode)` | `tests/programs/errors/errors_misuse_use.me` |
| `E0654` | 'try' is only inside a function that returns an error | 2 | `semantic_analyzer.py (visit_TryNode)` | — |
| `E0655` | 'try' passes the error to the caller, and '…' returns no error | 2 | `semantic_analyzer.py (visit_TryNode)` | — |
| `E0656` | '…' belongs to … alone. write 'pub' before it in … | 2 | `modules.py (not_pub)` | `tests/programs/multi/11b_private_error.me` |
| `E0657` | '…' has no value here: the call that gives it failed | 2 | `semantic_analyzer.py (check_assigned)` | — |
| `E0658` | '…' takes what it changes with no '&' | 2 | `semantic_analyzer.py (analyze_builtin)` | `tests/programs/errors/arrays_no_value.me` |
| `E0659` | an 'iferr' inside the block of another: 'err' would name two errors | 2 | `semantic_analyzer.py (visit_IfErrNode)` | — |
| `E0660` | the 'iferr' block may end with no value in '…' | 2 | `semantic_analyzer.py (visit_IfErrNode)` | — |
| `E0661` | the error '…' belongs to … alone. write 'pub' before 'errors:' in … | 2 | `modules.py (error_owner)` | `tests/programs/multi/31b_names_with_no_pub.me` |
| `E0662` | the error '…' is 'pub' in …, and they are two errors | 2 | `modules.py (error_owner)` | — |
| `E0663` | the error '…' is already 'pub' in …, which this file imports | 2 | `modules.py (error_names)` | `tests/programs/multi/31b_names_with_no_pub.me` |
| `E0664` | the function '…' returns 'error?' alone, so there is no value to return | 2 | `semantic_analyzer.py (fallible_return)` | — |
| `E0665` | the text of an error is a 'str', and '…' was found | 2 | `semantic_analyzer.py (visit_ErrorValueNode)` | — |
| `E0666` | … '…' is 'pub' and names the type '…', which belongs to this file alone | 2 | `modules.py (check_public)` | `tests/programs/multi/31c_pub_names_a_kept_type.me` |
| `E0667` | … does not fail, so it takes no 'iferr' | 2 | `semantic_analyzer.py (visit_IfErrNode)` | — |
| `E0668` | … does not fail, so it takes no 'try' | 2 | `semantic_analyzer.py (visit_TryNode)` | — |
| `E0669` | … gives …, and … are written for it | 2 | `semantic_analyzer.py (iferr_parts)` | — |
| `E0670` | … may fail: write 'try' before it, or 'iferr:' after it | 2 | `semantic_analyzer.py (fallible_misuse)` | `tests/programs/features/casts.me` |
| `E0671` | … returns an error alone, and the function '…' returns a value too | 2 | `semantic_analyzer.py (fallible_return)` | — |
| `E0672` | … returns an error alone, so there is no value for '…' | 2 | `semantic_analyzer.py (iferr_parts)` | — |
| `E0674` | a function does not return an error as its value: success and failure would look the same | 2 | `semantic_analyzer.py (resolve_declared)` | `tests/programs/errors/return_forms.me` |
| `E0675` | a function that fails returns its error alone | 2 | `semantic_analyzer.py (old_return)` | — |
| `E0676` | a function that returns 'error?' alone succeeds with no value: 'return nil' was removed in 0.23.0 | 2 | `semantic_analyzer.py (old_return)` | — |
| `E0677` | the 'nil' after the value was removed in 0.23.0: a value alone is success | 2 | `semantic_analyzer.py (old_return)` | — |
| `E0678` | the function '…' returns a value or an error | 2 | `semantic_analyzer.py (fallible_return)` | — |
| `E0679` | the value of '…' is an error here, so success and failure look the same | 2 | `semantic_analyzer.py (fallible_return)` | `tests/programs/errors/return_forms.me` |
| `E0680` | this error may be nil, and then there is no value to return | 2 | `semantic_analyzer.py (fallible_return)` | — |
| `E0684` | 'reserve' works with a dynlist or a dynmap but the type '…' was found | 2 | `collection_builtins.py (check)` | — |
| `E0685` | '…' changes in a statement that is reading a part of it | 2 | `ownership.py (say_part_changes)` | `tests/programs/errors/list_part_changed.me` |
| `E0686` | '…' has no value | 2 | `semantic_analyzer.py (check_zero_start)` | `tests/programs/errors/arrays_no_value.me` |
| `E0687` | '…' has no value, and '…' has no zero to start at: … | 2 | `semantic_analyzer.py (check_zero_start)` | `tests/programs/errors/arrays_no_value.me` |
| `E0688` | '…' is the value in the map, for reading, and … | 2 | `semantic_analyzer.py (check_place_writable)` | `tests/programs/errors/loop_key_value.me` |
| `E0689` | [a:b] takes a part of a list or an array, not of '…' | 2 | `semantic_analyzer.py (visit_ListPartNode)` | — |
| `E0690` | a part is taken from a list that has a name | 2 | `semantic_analyzer.py (visit_ListPartNode)` | `tests/programs/errors/list_part_kept.me` |
| `E0691` | a part of a part: write one part with the two ends you want | 2 | `semantic_analyzer.py (visit_ListPartNode)` | — |
| `E0692` | a part of a text is taken with sub or byte_slice, not with [a:b] | 2 | `semantic_analyzer.py (visit_ListPartNode)` | `tests/programs/errors/list_part_kept.me` |
| `E0693` | the count in 'reserve' is an integer, not '…' | 2 | `collection_builtins.py (check)` | — |
| `E0694` | the ends of a part are integers but '…' was found | 2 | `semantic_analyzer.py (visit_ListPartNode)` | — |
| `E0695` | the ends of a part count from the start of the list, so none is negative | 2 | `semantic_analyzer.py (visit_ListPartNode)` | `tests/programs/errors/list_part_kept.me` |
| `E0696` | the name '…' is written twice in the 'loop' | 2 | `semantic_analyzer.py (visit_ForInNode)` | `tests/programs/errors/loop_key_value.me` |
| `E0697` | the part … is outside the … | 2 | `semantic_analyzer.py (visit_ListPartNode)` | `tests/programs/errors/list_part_kept.me` |
| `E0699` | … is read in its place, and is not kept: it is an argument for a list[T], what a 'loop' goes over, or inside copy(...) | 2 | `semantic_analyzer.py (visit_ListPartNode)` | `tests/programs/errors/list_part_kept.me` |
| `E0700` | '…' has no value, and '…' has no zero to start at | 2 | `semantic_analyzer.py (check_zero_start)` | `tests/programs/errors/arrays_no_value.me` |
| `E0701` | '…' holds itself in the field '…' through …, so it has no size | 2 | `semantic_analyzer.py (check_sizes)` | `tests/programs/errors/type_holds_itself.me` |
| `E0702` | '…' holds itself in the field '…', so it has no size | 2 | `semantic_analyzer.py (check_sizes)` | `tests/programs/errors/type_holds_itself.me` |
| `E0703` | the tagged union '…' does not name itself by value: use dynlist[…] | 2 | `semantic_analyzer.py (visit_EnumDefNode)` | `tests/programs/errors/union_tagged_errors.me` |
| `E0706` | the function '…' cannot be taken as a value: its parameter '…' is written '……' | 2 | `semantic_analyzer.py (function_value)` | `tests/programs/errors/take_refused.me` |
| `E0707` | the parameter '…' of '…' takes the value over, so the argument is not written '&' | 2 | `semantic_analyzer.py (check_ref_arguments)` | `tests/programs/errors/take_refused.me` |
| `E0708` | two names after 'loop' are for a map (its key and its value), and for a list or an array (the place of an item and the item) | 2 | `semantic_analyzer.py (visit_ForInNode)` | `tests/programs/errors/loop_key_value.me` |

## warning

| Id | Message | Exit code | Source | An example that causes it |
|---|---|---|---|---|
| `E0260` | '…' is manual memory: a double free and use after free are only caught with --debug-mem | 0 | `semantic_analyzer.py (analyze_builtin)` | — |
| `E0261` | '…' is named in a 'closure' that runs after this return: it may return what you freed | 0 | `semantic_analyzer.py (visit_ReturnNode)` | — |
| `E0262` | a new assignment to '…' after it was named in 'closure': the closure will work on the new value, not the old one | 2 | `semantic_analyzer.py (visit_AssignNode)` | `tests/programs/errors/closure_warnings.me` |
| `E0263` | the name '…' is reserved for a builtin | 2 | `semantic_analyzer.py (warn_builtin_name)` | `tests/programs/errors/warning_name_reserved.me` |
| `E0264` | the declared size (…) differs from how many items there are (…) | 2 | `semantic_analyzer.py (visit_ArrayNode)` | — |
| `E0265` | the function '…' was defined again | 2 | `semantic_analyzer.py (visit_FuncDefNode)` | — |
| `E0266` | the function '…' may end without returning a value | 2 | `semantic_analyzer.py (visit_FuncDefNode)` | `tests/programs/errors/endless_loop_that_stops.me` |
| `E0267` | the value … is repeated in 'match' | 2 | `semantic_analyzer.py (visit_SwitchNode)` | — |
| `E0268` | the variable '…' may be used here before a value is assigned to it | 0 | `semantic_analyzer.py (check_assigned)` | — |
| `E0269` | the key … is repeated in the map | 2 | `semantic_analyzer.py (dict_literal)` | — |
| `E0272` | the result of 'new' is dropped: the slot cannot be reached or freed after this line | 2 | `semantic_analyzer.py (analyze_statement)` | `tests/programs/errors/semantic_pointers.me` |
| `E0274` | this expression does no work as a statement of its own | 2 | `semantic_analyzer.py (analyze_statement)` | `tests/programs/check/str_sound.me` |
| `E0275` | this code will never run | 2 | `semantic_analyzer.py (_analyze_block)` | — |
| `E0276` | … '…' … the builtin with the same name | 0 | `semantic_analyzer.py (warn_builtin_name)` | — |
| `E0400` | (in a function that was never called) … | 0 | `semantic_analyzer.py (demote_unused)` | `tests/programs/errors/convert_removed.me` |
| `E0452` | 'case _' is never reached: every error of '…' is named | 0 | `semantic_analyzer.py (check_error_sets)` | — |
| `E0476` | … '…' named after … '…' | 2 | `semantic_analyzer.py (warn_type_name)` | `tests/programs/check/name_type_variable.me` |
| `E0514` | the generic … '…' passed … instances | 0 | `semantic_analyzer.py (check_generic_budget)` | — |

## codegen

| Id | Message | Exit code | Source | An example that causes it |
|---|---|---|---|---|
| `E0277` | 'return' outside a function | 2 | `codegen.py (_execute_statement)` | — |
| `E0278` | 'skip' outside a loop | 2 | `codegen.py (_execute_statement)` | — |
| `E0279` | 'stop' outside a loop | 2 | `codegen.py (_execute_statement)` | — |
| `E0280` | 'try' in a function that does not return an error | 2 | `codegen.py (fail_current)` | — |
| `E0281` | 'free' needs a pointer but the type '…' was found | 2 | `codegen.py (emit_free)` | — |
| `E0282` | 'deref' needs a pointer but the type '…' was found | 2 | `codegen.py (deref_slot)` | — |
| `E0283` | 'range' takes one to three arguments | 2 | `codegen.py (execute_range_loop)` | — |
| `E0284` | the call to '…' has no function instance from the semantic analyzer | 2 | `codegen.py (call_function)` | — |
| `E0285` | the field '…' has no value | 2 | `codegen.py (build_struct)` | — |
| `E0286` | the function '…' needs … arguments, got … | 2 | `codegen.py (call_function)` | — |
| `E0287` | the function or struct '…' is not defined | 2 | `codegen.py (_eval_expr)` | — |
| `E0288` | the function has no return type and cannot return a value | 2 | `codegen.py (_execute_statement)` | — |
| `E0289` | the operation '…' is not supported for the types '…' and '…' | 2 | `codegen.py (apply_bin_op)` | — |
| `E0290` | the operation '…' is not supported for the type '…' | 2 | `codegen.py (numeric_bin_op)` | — |
| `E0291` | the variable '…' is not defined | 2 | `codegen.py (lookup_var)` | — |
| `E0292` | the variable '…' is already defined and cannot be defined again as a constant | 2 | `codegen.py (_execute_statement)` | — |
| `E0293` | the logical operator '…' needs boolean values but the type '…' was found | 2 | `codegen.py (operand)` | — |
| `E0294` | the type '…' does not support indexing | 2 | `codegen.py (index_slot)` | — |
| `E0295` | the type '…' does not support assigning by index | 2 | `codegen.py (_execute_statement)` | — |
| `E0296` | the type '…' has no fields | 2 | `codegen.py (eval_slot)` | — |
| `E0297` | the struct '…' has no field named '…' | 2 | `codegen.py (eval_slot)` | — |
| `E0298` | the struct '…' has only … fields, got … | 2 | `codegen.py (build_struct)` | — |
| `E0299` | could not generate code for this statement (…): … | 2 | `codegen.py (wrap_internal_error)` | — |
| `E0300` | the bounds of 'range' must be integers but the type '…' was found | 2 | `codegen.py (execute_range_loop)` | — |
| `E0301` | the node '…' has no type from the semantic analyzer (…) | 2 | `codegen.py (sem)` | — |
| `E0302` | a list's or an array's index must be an integer, not '…' | 2 | `codegen.py (index_slot)` | — |
| `E0303` | a str's index must be an integer, not '…' | 2 | `codegen.py (eval_string_index)` | — |
| `E0304` | no analyzed instance of the function '…' with the types (…) | 2 | `codegen.py (function_instance)` | — |
| `E0305` | the constant '…' cannot be defined again | 2 | `codegen.py (_execute_statement)` | — |
| `E0306` | cannot iterate over the type '…' | 2 | `codegen.py (_execute_statement)` | — |
| `E0307` | cannot convert the type '…' to '…' | 2 | `codegen.py (coerce)` | — |
| `E0308` | a call that returns nothing cannot be stored in a map | 2 | `codegen.py (dict_runtime)` | — |
| `E0309` | the value of the constant '…' cannot be changed | 2 | `codegen.py (_execute_statement)` | — |
| `E0310` | the type '…' cannot be joined with strings | 2 | `codegen.py (text_pieces)` | — |
| `E0311` | a call that returns nothing cannot be printed | 2 | `codegen.py (emit_print_plain)` | — |
| `E0313` | this call's result is not a place that can be modified | 2 | `codegen.py (eval_slot)` | — |
| `E0314` | the expression type '…' is not supported in code generation | 2 | `codegen.py (_eval_expr)` | — |
| `E0315` | the key type '…' is not supported in maps | 2 | `codegen.py (dict_runtime)` | — |
| `E0316` | this expression is not a place that can be modified | 2 | `codegen.py (eval_slot)` | — |
| `E0317` | the function must return a value of type '…' | 2 | `codegen.py (_execute_statement)` | — |
| `E0318` | … must be a boolean value but it is of type '…' | 2 | `codegen.py (eval_condition)` | — |
| `E0416` | the symbol '…' is not in … (the extern declaration of '…') | 2 | `codegen.py (check_extern_symbols)` | `tests/programs/extern/char_missing.me` |
| `E0417` | the library '…' named in the extern declaration of '…' is missing or could not be loaded (…) | 2 | `codegen.py (check_extern_symbols)` | `tests/programs/extern/stdlib_missing.me` |
| `E0576` | '&' is written before a variable or a field of one | 2 | `codegen.py (ref_address)` | — |

## runtime

| Id | Message | Exit code | Source | An example that causes it |
|---|---|---|---|---|
| `E0319` | 'c_str' on a str whose value is nil (was it freed with free?) | 3 | `lowlevel.py (emit)` | — |
| `E0320` | the slice is longer than its block: its length is %lld items and the block is %lld bytes | 3 | `lowlevel.py (emit)` | — |
| `E0321` | the index %lld is out of bounds (the size is %lld) | 3 | `collection_builtins.py (emit)` | `tests/programs/errors/runtime_index_outside_bounds.me` |
| `E0322` | the index %lld is outside the block (it holds %lld items) | 3 | `codegen.py (low_level_slot)` | `tests/programs/debug_memory/block_index_outside_it.me` |
| `E0323` | the index %lld is outside the slice's bounds (its length is %lld) | 3 | `codegen.py (low_level_slot)` | `tests/programs/errors/runtime_slice_bounds.me` |
| `E0324` | the index %lld is outside the list's bounds (its length is %lld) | 3 | `collection_builtins.py (_emit_list_remove)` | `tests/programs/errors/remove_outside_list.me` |
| `E0325` | the index %lld is outside the str's bounds (the length is %lld) | 3 | `codegen.py (eval_string_index)` | `tests/programs/errors/runtime_index_str.me` |
| `E0326` | the piece from %lld to %lld is outside the slice (its length is %lld) | 3 | `lowlevel.py (emit)` | — |
| `E0327` | the value %lld returned by the function '…' is outside the range of '…' that C expects | 3 | `codegen.py (c_callback)` | — |
| `E0328` | the value %lld is outside the range of '…' (… to …) | 3 | `codegen.py (numeric_cast)` | `tests/programs/errors/call_callback_range.me` |
| `E0329` | the value %lld is outside the range of the type '…' for the parameter '…' in the extern function '…' | 3 | `codegen.py (call_extern)` | — |
| `E0332` | the value is larger than the range of '…' | 3 | `codegen.py (numeric_cast)` | — |
| `E0334` | the variable '…' was used before a value was assigned to it | 3 | `codegen.py (_eval_expr)` | `tests/programs/safety/not_initialized_list.me` |
| `E0335` | the allocator was already ended with 'reset' | 3 | `allocators.py (emit)` | `tests/programs/errors/runtime_allocator_reset_twice.me` |
| `E0336` | the key %lld is not in the map | 3 | `codegen.py (emit_missing_key_error)` | — |
| `E0337` | the key '%s' is not in the map | 3 | `codegen.py (emit_missing_key_error)` | `tests/programs/errors/runtime_key_not_AlreadyExists.me` |
| `E0338` | system and default are not reset: 'reset' is for an arena and a tracker | 3 | `allocators.py (emit)` | `tests/programs/errors/runtime_reset_system.me` |
| `E0339` | the function '…' ended without returning a value of type '…' (add 'return' on every path) | 3 | `codegen.py (function_instance)` | — |
| `E0341` | the type '…' overflowed in the operation '…' | 3 | `codegen.py (int_arith)` | `tests/programs/precision/skip_add.me` |
| `E0342` | the recursion depth was exceeded: the program's stack filled up (does the function have a stopping case?) | 3 | `target_os.py` | `tests/programs/safety/recursion_no_end.me` |
| `E0343` | freeing with the default allocator a slot allocated from another one: free it with that one, free(pointer, allocator) | 3 | `codegen.py (emit_free)` | `tests/programs/debug_memory/allocators_owner_last.me` |
| `E0344` | freeing part of a block: free the whole slice that alloc returned | 3 | `codegen.py (emit_free)` | `tests/programs/errors/runtime_free_sub_from_block.me` |
| `E0345` | freeing part of a str: free the str that fills its buffer (not a part of it and not one appended after it), or it was already freed under another name | 3 | `codegen.py (emit_free_str)` | — |
| `E0346` | freeing a container with an allocator other than the one that allocated it | 3 | `codegen.py (emit_free_container)` | `tests/programs/errors/runtime_free_container_with_allocator_last.me` |
| `E0347` | freeing a container whose value is nil (was it freed before?) | 3 | `codegen.py (emit_free_container)` | — |
| `E0348` | freeing a slice that owns no block (empty, or already freed, or from raw_slice) | 3 | `codegen.py (emit_free)` | — |
| `E0349` | freeing a pointer whose value is nil (was it freed before?) | 3 | `codegen.py (emit_free)` | `tests/programs/debug_memory/unpack_empty.me` |
| `E0350` | a double free: the container was already freed (under another name holding it) | 3 | `codegen.py (emit_free_container)` | — |
| `E0351` | freeing a str that owns no buffer (a literal, or nil, or already freed) | 3 | `codegen.py (emit_free_str)` | — |
| `E0352` | cast: the slice's size of %lld bytes does not divide by the new item's size %lld | 3 | `lowlevel.py (emit)` | — |
| `E0353` | unhandled error: %s%s | 3 | `codegen.py (call_main)` | `tests/programs/errors/error_not_handles.me` |
| `E0354` | the step of 'range' cannot be zero | 3 | `codegen.py (execute_range_loop)` | `tests/programs/errors/runtime_step_zero.me` |
| `E0355` | math.sqrt: a negative number has no square root | 3 | `stdlib/math.me` | `tests/programs/stdlib/math_sqrt_negative.me` |
| `E0356` | math.acos: the value must be between -1 and 1 | 3 | `stdlib/math.me` | — |
| `E0357` | math.asin: the value must be between -1 and 1 | 3 | `stdlib/math.me` | `tests/programs/stdlib/math_sin_callback_outside.me` |
| `E0358` | math.round_to: the number of places must be between 0 and 15 | 3 | `stdlib/math.me` | `tests/programs/stdlib/math_slots_bad.me` |
| `E0359` | math.log10: the logarithm needs a positive number | 3 | `stdlib/math.me` | `tests/programs/stdlib/math_log_zero.me` |
| `E0360` | math.log2: the logarithm needs a positive number | 3 | `stdlib/math.me` | — |
| `E0361` | math.log: the logarithm needs a positive number | 3 | `stdlib/math.me` | — |
| `E0362` | math.format_float: the number of places must be between 0 and 100 | 3 | `stdlib/math.me` | — |
| `E0363` | math.format_int: the width must be between 0 and 100 | 3 | `stdlib/math.me` | — |
| `E0364` | raw_slice: a negative length, or a nil pointer with the length %lld | 3 | `lowlevel.py (emit)` | — |
| `E0365` | the slice's length %lld is negative | 3 | `lowlevel.py (emit)` | — |
| `E0366` | the block's item count %lld is invalid (negative, or larger than possible) | 3 | `lowlevel.py (allocate_block)` | — |
| `E0367` | random.randint: the lower bound is greater than the upper bound | 3 | `stdlib/random.me` | — |
| `E0368` | dereferencing a pointer whose value is nil (check it first: pointer != nil) | 3 | `codegen.py (require_pointer)` | `tests/programs/pointers/unpack_empty_deref.me` |
| `E0369` | a str whose value is nil cannot be used here (was it freed with free?) | 3 | `collection_builtins.py (_text)` | — |
| `E0370` | cannot convert the fraction %s to an integer: outside the integer range, or not a number | 3 | `codegen.py (numeric_cast)` | `tests/programs/precision/int_from_float_big.me` |
| `E0371` | the shift amount %lld is outside the range 0 to … | 3 | `codegen.py (numeric_bin_op)` | `tests/programs/errors/runtime_shift_outside_range.me` |
| `E0374` | the insert position %lld is outside the list (0 to %lld) | 3 | `collection_builtins.py (emit)` | — |
| `E0375` | the result of '…' is outside the integer range: the smallest integer with -1 as the divisor | 3 | `codegen.py (numeric_bin_op)` | `tests/programs/safety/division_min_int.me` |
| `E0376` | os.now: could not turn the time into the local date | 3 | `stdlib/os.me` | — |
| `E0377` | os.exit: the exit code must be between 0 and 255 | 3 | `stdlib/os.me` | — |
| `E0378` | os.sleep: the duration in milliseconds cannot be negative | 3 | `stdlib/os.me` | — |
| `E0379` | out of memory: could not create the allocator | 3 | `allocators.py (create)` | — |
| `E0380` | out of memory: could not allocate %lld bytes from the allocator | 3 | `allocators.py (allocate)` | — |
| `E0381` | out of memory: could not allocate a container's memory (or its allocator is an arena that was reset) | 3 | `runtime_lib.py (_out_of_memory)` | — |
| `E0382` | out of memory: could not allocate a block of %lld items | 3 | `lowlevel.py (_allocate)` | — |
| `E0383` | … from an allocator that was ended with 'reset' | 3 | `allocators.py (require_live)` | — |
| `E0401` | using a slice after its block was freed: … | 3 | `codegen.py (check_slice_owner)` | `tests/programs/debug_memory/slice_after_free.me` |
| `E0402` | using a pointer after it was freed: … | 3 | `codegen.py (require_pointer)` | `tests/programs/debug_memory/allocators_use_after_reset.me` |
| `E0403` | division by zero | 3 | `codegen.py (numeric_bin_op)` | `tests/programs/errors/runtime_division_by_zero.me` |
| `E0404` | the remainder of a division by zero | 3 | `codegen.py (numeric_bin_op)` | `tests/programs/errors/runtime_remainder_by_zero.me` |
| `E0405` | a double free: … | 3 | `codegen.py (emit_free)` | `tests/programs/debug_memory/free_double.me` |
| `E0418` | the text to replace in 'replace' cannot be empty | 3 | `builtin_funcs.py (emit)` | `tests/programs/errors/runtime_replace_empty.me` |
| `E0419` | freeing with an allocator that was ended with 'reset' | 3 | `allocators.py (free)` | — |
| `E0420` | freeing with an allocator other than the one that allocated the slot | 3 | `allocators.py (free)` | `tests/programs/errors/runtime_allocator_not_guard.me` |
| `E0421` | a double free: the slot was already freed | 3 | `allocators.py (free)` | `tests/programs/errors/runtime_allocator_free_double.me` |
| `E0422` | the separator of 'split' cannot be an empty string | 3 | `builtin_funcs.py (emit)` | `tests/programs/errors/runtime_split_separator_empty.me` |
| `E0427` | out of memory: could not allocate a str's memory (or its allocator is an arena that was reset) | 3 | `runtime_lib.py (str_buffer)` | — |
| `E0428` | the container '…' was used after it was freed (its value is nil) | 3 | `codegen.py (check_freed_container)` | — |
| `E0429` | using the list or the map after it was freed (…) | 3 | `codegen.py (check_freed_container)` | `tests/programs/memory/tracker_arena_after_reset.me` |
| `E0430` | using the str after it was freed (…) | 3 | `codegen.py (check_str_live)` | — |
| `E0431` | a double free: the str was already freed (under another name holding it) | 3 | `codegen.py (emit_free_str)` | — |
| `E0443` | the extern function '…' returned NULL, and the type 'str' is never nil: declare its return as 'str?' | 3 | `codegen.py (call_extern)` | — |
| `E0462` | the value %llu is outside the range of '…' (… to …) | 3 | `codegen.py (numeric_cast)` | `tests/programs/errors/runtime_u64_no_fits.me` |
| `E0492` | the position %lld is in the middle of a character: cutting by byte happens on a UTF-8 character boundary | 3 | `collection_builtins.py (_utf8_boundary_check)` | `tests/programs/errors/sub_byte_middle_char.me` |
| `E0494` | fs: the file was used after it was closed | 3 | `stdlib/fs.me` | `tests/programs/errors/file_after_closing_it.me` |
| `E0534` | a key of type '…' is not in the map | 3 | `codegen.py (emit_missing_key_error)` | — |
| `E0637` | a list holds at most 2147483647 items | 3 | `collection_builtins.py (build)` | — |
| `E0638` | a map holds at most 1073741824 keys | 3 | `dict_impl.py (build_reserve)` | — |
| `E0639` | fs.read_bytes: the number of bytes must be between 1 and 1073741824 | 3 | `stdlib/fs.me` | — |
| `E0640` | os.args: an argument of the program is not UTF-8 text | 3 | `stdlib/os.me` | — |
| `E0641` | os.env: the value of the variable is not UTF-8 text | 3 | `stdlib/os.me` | — |
| `E0682` | reserve: the count is negative: %lld | 3 | `collection_builtins.py (emit)` | `tests/programs/safety/reserve_negative.me` |
| `E0683` | the part [%lld:%lld] is outside the list: its length is %lld | 3 | `codegen.py (eval_list_part)` | `tests/programs/safety/array_part_negative.me` |

Messages: 597; with an example in the reference programs: 327.
