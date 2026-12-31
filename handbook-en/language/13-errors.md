# Error handling

## The idea in one line

**An error is a value the function returns, and you check it.** Nothing is thrown, and nothing is caught from afar.

A function that may fail returns two things: the result and the error. The call takes both:

```meem
func main():
    value, err = parse("42", i64)
    if err != nil:
        print("not a number")
        value = 0
    print(value)
```

```output
42
```

`err` is a value of type `error?`: either an error, or `nil`, which means it succeeded. That is all.

## Writing a function that may fail

Put `error?` last in the return type:

| Signature | Meaning |
|---|---|
| `func f() (i64, error?):` | returns a number, and may fail |
| `func g() error?:` | returns no value, and may fail |
| `func h() i64:` | never fails |

In its body: `return error.name` on failure, and `return value, nil` on success.

```meem
errors:
    InsufficientBalance

func withdraw(balance i64, amount i64) (i64, error?):
    if amount > balance:
        return error.InsufficientBalance
    return balance - amount, nil

func main():
    rest, err = withdraw(100, 30)
    if err != nil:
        print("did not succeed")
        rest = -1
    print(rest)
```

```output
70
```

`errors:` at the top of the file declares your program's errors. On top of them there is a standard set that is always there:
`NotFound`, `PermissionDenied`, `AlreadyExists`, `NotAFile`, `NotADirectory`, `NotText`, `TooLarge`, `InvalidFormat`,
`OutOfRange`, `OutOfMemory` and `SystemFailure`.

## Three ways to deal with an error, and no fourth

**1. Check it here:**

```meem
func main():
    value, err = parse("s", i64)
    if err != nil:
        value = -1
    print(value)
```

```output
-1
```

**2. Pass it on to your caller** (`return err` in a function that returns `error?` as well):

```meem
func double_it(text str) (i64, error?):
    value, err = parse(text, i64)
    if err != nil:
        return err
    return value * 2, nil

func main():
    n, err = double_it("21")
    if err != nil:
        n = 0
    print(n)
```

```output
42
```

When your function returns exactly what the other one returns, hand it on in one word (since 0.22.0): the value and the error go together.

```meem
func read_age(text str) (i64, error?):
    return parse(text, i64)

func main():
    age, err = read_age("31")
    if err != nil:
        age = 0
    print(age)
```

```output
31
```

**3. Drop it on purpose with `_`:**

```meem
func main():
    value, _ = parse("s", i64)
    print(value)
```

```output
0
```

## The rule the compiler enforces

**An error that is neither checked nor dropped with `_` is a compile error, not a notice.** Try to forget one:

```meem
func store(n i64) error?:
    if n < 0:
        return error.OutOfRange
    return nil

func main():
    err = store(5)
    print("done")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0540] line 7:5 - the error in 'err' is never checked
   7 |     err = store(5)
     |     ^~~
  hint: write  if err != nil:  (or match err), or pass it on with  return err, or ignore it on purpose with  _  in place of the name
```

So it is when you call it on a line of its own (`store(5)`), or write over an error you have not checked yet (`err = f()` and
then `err = g()`): all are compile errors. This is stricter than Go, where forgetting goes through.

## The value on failure: zeros

On failure the value returned with the error is **the zero of its type**: `0` for integers, `0.0` for fractions, `false`,
`""` for texts, and a struct whose fields are zeros. Nothing is allocated, and no garbage value is read by accident.

Only a list and a map are not read on failure: nothing is allocated for them. If you read one before checking the error:

- **If the compiler can see the order** (the error has not been read yet on this path), it is **the compile error** `E0560`.
- **If it cannot** (you checked the error inside a branch that may not run, or dropped it with `_`), it is **the runtime error**
  `E0559`, which says the value came from a call that failed. There is no crash and no random value.

Checking the error first makes all of it natural:

```meem
func numbers(n i64) (list[i64], error?):
    if n < 0:
        return error.OutOfRange
    q = dynlist[i64]()
    append(q, n)
    return q, nil

func main():
    q, err = numbers(-1)
    if err != nil:
        q = [0]                 // a clear replacement before it is used
    print(q, len(q))
```

```output
[0] 1
```

## When errors differ: `match`

```meem
func to_number(text str) (i64, error?):
    value, err = parse(text, i64)
    if err != nil:
        return err
    return value, nil

func main():
    loop text in ["12", "s", "99999999999999999999"]:
        number, err = to_number(text)
        match err:
            case nil:
                print(text, "←", number)
            case error.InvalidFormat:
                print(text, "<- not a number")
            case error.OutOfRange:
                print(text, "<- too big to store")
            case _:
                print(text, "<- another error")
```

```output
12 ← 12
s <- not a number
99999999999999999999 <- too big to store
```

`case nil` is the branch for success, and `case _` for whatever is left. `match err` is a full check of the error, as `if err != nil` is.

## What an error carries

| Form | What it gives |
|---|---|
| `print(err)` and `str(err)` | the whole error: `name: the message (system number n: its description) ← the cause` |
| `error_name(err)` | its name alone |
| `message(err)` | its message, always a `str`: an error made with no message gives its name (since 0.22.1; it was `str?`) |
| `errno(err)` | the system number, or 0 |
| `cause(err)` | the earlier error that caused it (`error?`) |

You add the context when you return: `with` builds a message from values (like the arguments of `print`, with a space between them), and `from` keeps the earlier error.

```meem
import fs
errors:
    SettingsUnavailable

func load_settings() (str, error?):
    text, err = fs.read_file("/no/such/settings.txt")
    if err != nil:
        return error.SettingsUnavailable from err with "could not load"
    return text, nil

func main():
    _, err = load_settings()
    if err != nil:
        print(err)
        reason = cause(err)
        if reason != nil:
            print(error_name(reason), "| system number:", errno(reason))
```

```output
SettingsUnavailable: could not load ← NotFound: /no/such/settings.txt (system number 2: no file or directory by this name)
NotFound | system number: 2
```

The context is in a fixed store of 64 errors: it allocates nothing and is not freed. An old error, after 64 newer ones, keeps
**its name**, and its message becomes "no longer available"; if you need the message for good, copy it in time with
`message(err, m)`. A message is 256 bytes, cut at a character boundary.

## `closure` and errors

A `closure` runs when the function is left, whether it succeeded or failed, in the reverse of the order they are declared:

```meem
func work(fail_now bool) error?:
    closure print("cleaned up")
    if fail_now:
        return error.NotFound
    print("worked")
    return nil

func main():
    err = work(true)
    if err != nil:
        print("failed:", error_name(err))
```

```output
cleaned up
failed: NotFound
```

A cleanup that may fail is a call like any other: either `closure _ = close(k)`, which drops its error on purpose, or move it into
a function that checks the error, and then `closure cleanup(k)`.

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

## Coming from 0.18?

`!T`, `try`, `iferr`, `err_closure` and written error sets were all removed in 0.19.0, and the words are no longer reserved. The
tool `scripts/err2go.py` converts your programs. The details are in
[../migration/0.18-to-0.19.md](../migration/0.18-to-0.19.md), and the design decision in
[../../design-errors-go.md](../../design-errors-go.md).
