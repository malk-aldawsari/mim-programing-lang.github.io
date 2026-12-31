# Error handling

**An error is a value the function returns.** Nothing is thrown, and nothing is caught from afar. A line that calls a function that may
fail says what happens then, and the compiler refuses the line that does not.

## The table

| You want | You write |
|---|---|
| to return the error as it is | `x = try f()` |
| to explain it, handle it, or use another value | `x = f() iferr:` and a block, with the error in `err` |
| to return a new error | `return error.Name("what happened")` |
| to drop it on purpose | `_ = f()` |

There is no other form (since 0.23.0).

## Writing a function that may fail

Put `error?` last in the return type. In the body `return value` is success, and `return error.Name` is failure (since 0.23.0).

| Signature | Meaning |
|---|---|
| `func f() (i64, error?):` | returns a number, and may fail |
| `func g() error?:` | returns no value, and may fail |
| `func h() i64:` | never fails |

- Several values are written with commas and no brackets, as in any function: `return name, age`.
- A function that returns `error?` alone succeeds with `return`, or by reaching its end.
- A function that returns a value and an error has a `return` at the end of every path.
- In a function that returns `(str?, error?)`, `return nil` is success with the value `nil`.
- An error is not the value of a function that may fail: `(error, error?)` is refused, since nothing would tell success from failure. To return an `error?` you hold,
  check it first: `if kept != nil:` and then `return kept`.

```meem
errors:
    InsufficientBalance

func withdraw(balance, amount i64) (i64, error?):
    if amount > balance:
        return error.InsufficientBalance("you have " + str(balance))
    return balance - amount

func main():
    loop amount in [30, 300]:
        rest = withdraw(100, amount) iferr:
            print(err)
            skip
        print("left:", rest)
```

```output
left: 70
InsufficientBalance: you have 100
```

`errors:` at the top of the file declares the file's errors, and `pub errors:` shows them to the files that import it, which write the name the same way:
`error.InsufficientBalance`. On top of them there is a standard set that is always there:
`NotFound`, `PermissionDenied`, `AlreadyExists`, `NotAFile`, `NotADirectory`, `NotText`, `TooLarge`, `InvalidFormat`,
`OutOfRange`, `OutOfMemory` and `SystemFailure`.

## `try`: return the error as it is

`try` calls the function. If it failed, your function returns the same error at once, after its `closure` lines; if not, the line goes on with the value.
Your function returns `error?` as well.

```meem
func double_it(text str) (i64, error?):
    value = try parse(text, i64)
    return value * 2

func same(text str) (i64, error?):
    return try double_it(text)

func main():
    n = same("21") iferr:
        n = 0
    print(n)
```

```output
42
```

`try` comes at the start of the line, or right after `=` or `return`: `try f()`, `x = try f()`, `a, b = try f()`, `return try f()`. It takes one call and
nothing after it, so no way out of a function is hidden inside an expression.

## `iferr:`: handle it here

The block after `iferr:` runs when the call failed, and `err` is the error, inside the block alone. On every path the block either **leaves** (`return`, `skip`,
`stop`) or **gives a value** to every name on the left. So after it the name always has a value, and there is no zero left by a failure.

```meem
func numbers(text str) (list[i64], error?):
    found = dynlist[i64]()
    loop word in split(text, " "):
        n = parse(word, i64) iferr:
            return err
        append(found, n)
    return found

func main():
    q = numbers("1 2 x") iferr:
        print("nothing was read:", err)
        q = []
    print(q, len(q))
```

```output
nothing was read: InvalidFormat: 'x' is not a number
[] 0
```

- With no name on the left the block may simply end: `f() iferr:` and then `print(err)`.
- `a, b = f() iferr:` gives several values, and the block gives a value to each.
- `_ = f() iferr:` drops the value and not the error.
- The names on the left are not read inside the block before it gives them a value: the call gave none.
- `iferr:` gives its value to a name. For a field or an item, take the value first, or write `p.size = try f()`.
- An `iferr:` inside the block of another is refused, so `err` never names two errors: put the inner call in a function of its own, or write `try`. For the
  same reason a function with a variable called `err` does not use `iferr:`.

**A check of the value that goes with the check of the error.** Give the name a value that the check refuses:

```meem
errors:
    BadUsage

func workers(text str) (i64, error?):
    count = parse(text, i64) iferr:
        count = 0
    if count < 1 or count > 64:
        return error.BadUsage("a number from 1 to 64, not '" + text + "'")
    return count

func main():
    loop text in ["8", "900", "many"]:
        count = workers(text) iferr:
            print(err)
            skip
        print(count)
```

```output
8
BadUsage: a number from 1 to 64, not '900'
BadUsage: a number from 1 to 64, not 'many'
```

## The rule the compiler enforces

A call that may fail has `try`, `iferr:` or `_ =`. Anything else is a compile error:

```meem
func store(n i64) error?:
    if n < 0:
        return error.OutOfRange

func main():
    store(5)
    print("done")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0670] line 6:5 - 'store(...)' may fail: write 'try' before it, or 'iferr:' after it
   6 |     store(5)
     |     ^~~~~
  hint: try store(...)   passes the error to the caller.  store(...) iferr:   and then a block handles it here, with the error in err.  _ = store(...)   drops it on purpose.
```

## A new error, and its text

An error is a name and an optional text: `error.NotFound`, or `error.NotFound("no user " + name)`. The text is one `str`; join its pieces with `+`. To explain an
error you received, put its text in the new one:

```meem
import fs
errors:
    SettingsUnavailable

func load_settings(file str) (str, error?):
    text = fs.read_file(file) iferr:
        return error.SettingsUnavailable("could not load the settings: " + message(err))
    return text

func main():
    _ = load_settings("/no/such/settings.txt") iferr:
        print(err)
        print(error_name(err))
        print(message(err))
        print(err == error.SettingsUnavailable)
```

```output
SettingsUnavailable: could not load the settings: /no/such/settings.txt (no file or directory by this name)
SettingsUnavailable
could not load the settings: /no/such/settings.txt (no file or directory by this name)
true
```

| Form | What it gives |
|---|---|
| `print(err)` and `str(err)` | `Name: the text`, or `Name` when it has no text |
| `message(err)` | its text; with no text, its name |
| `error_name(err)` | its name |
| `errno(err)` | the number the system gave, or 0 |
| `err == error.Name` | compares the names; the text does not count |

An error keeps its text as long as you keep the error: in a variable, a field or a list, however many errors come after it.

## When errors differ: `match`

```meem
func size_of_file(text str) str:
    n = parse(text, i64) iferr:
        match err:
            case error.InvalidFormat:
                return "not a number"
            case error.OutOfRange:
                return "too big to store"
            case _:
                return "another error"
    return "the number " + str(n)

func main():
    loop text in ["12", "s", "99999999999999999999"]:
        print(text, "->", size_of_file(text))
```

```output
12 -> the number 12
s -> not a number
99999999999999999999 -> too big to store
```

Without `case _:` the match names every error the call may return, and a name it never returns is an error too.

## `closure` and errors

A `closure` runs when the function is left, whether it succeeded or failed, by `return` or by `try`, in the reverse of the order they are declared:

```meem
func check(n i64) error?:
    if n > 1:
        return error.OutOfRange

func work(n i64) error?:
    closure print("cleaned up")
    try check(n)
    print("worked")

func main():
    loop n in [1, 2]:
        work(n) iferr:
            print("failed:", err)
```

```output
worked
cleaned up
cleaned up
failed: OutOfRange
```

A cleanup that may fail is a call like any other: either `closure _ = fs.close(w)`, which drops its error on purpose, or a function that handles the
error, and then `closure cleanup(w)`. To see the error of `fs.close` after writing, call it on the way out of a function that worked:
`return try fs.close(w)`.

## An error `main` does not handle

Since 0.20.0 a program that may end with an unhandled error is written `func main() error?:`. An error `main` returns is printed in
full with exit code 3, with the place it was raised and the places it passed through:

```
[runtime error E0353] line 17:1 - unhandled error: BadNumbers: the text is empty
  raised in: line 6 (third)
  then:      line 11 (second)
  then:      line 15 (first)
  then:      line 19 (main)
```

## Runtime errors are something else

An index outside the bounds, dividing by zero, overflow, a missing key, a full stack, `i64(f64)` outside the range, and running
out of memory (except in `try_alloc`) are **programming errors**. They end the program with exit code 3 and are not handled, and
no `closure` runs with them, so a temporary file one would have deleted stays on the disk
([../../memory-safety.md](../../memory-safety.md), section 5). A cleanup that must happen needs an expected error (`error?`),
not a programming error.

## Coming from 0.22?

`meem migrate file.me` rewrites the old form (`value, err = f()` and `if err != nil:`), and names the lines it leaves to you:
[../migration/0.22-to-0.23.md](../migration/0.22-to-0.23.md).
