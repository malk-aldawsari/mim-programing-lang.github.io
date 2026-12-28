# Common errors: the cause and the fix

Each error has an example that causes it (its output is what the compiler prints, with its exit code) and one that fixes it; both are
run by `tests/test_docs.py`. The full index of messages is in [catalog.md](catalog.md). Exit code 2 is a compile error, and nothing
ran; exit code 3 is a runtime error, and what was printed before it stays.

## A text and a number with `+`

**The cause:**

```meem
func main():
    print("age " + 30)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0226] line 2:18 - cannot add 'str' and 'i64' with '+': the two types differ and there is no automatic conversion
   2 |     print("age " + 30)
     |                  ^
  hint: convert the value explicitly so both sides are strings: "the number " + str(5)   or separate the values with a comma inside print: print("the number ", 5)
```


**The fix:**

```meem
func main():
    print("age " + str(30))
    print("age ", 30)
```

```output
age 30
age 30
```


## Forgetting `:` after a condition

**The cause:**

```meem
    print(x)

func main():
    x = 3
    if x > 2
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[syntax error E0019] line 5:13 - the line ended abruptly: expected ':'
   5 |     if x > 2
     |             ^
  hint: did you forget the ':' at the end of the condition line?
```


**The fix:**

```meem
func main():
    x = 3
    if x > 2:
        print(x)
```

```output
3
```


## Indentation that does not match

**The cause:**

```meem
func main():
    if true:
        print(1)
      print(2)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[lexical error E0006] line 4:1 - the indentation (6) does not match any earlier level
   4 |       print(2)
     | ^~~~~~
  hint: to come back to an earlier block use exactly the same number of spaces it has (the levels open now: 8 or 4 or 0).
```


**The fix:**

```meem
func main():
    if true:
        print(1)
        print(2)
```

```output
1
2
```


## A variable that is not defined (or a typo)

**The cause:**

```meem
func main():
    counter = 1
    print(counter)
    print(count_)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0138] line 4:11 - the variable 'count_' is not defined in this scope
   4 |     print(count_)
     |           ^~~~~~
  hint: did you mean 'counter'?
```


**The fix:**

```meem
func main():
    counter = 1
    print(counter)
```

```output
1
```


## Changing a variable's type

**The cause:**

```meem
func main():
    x = 1
    x = "one"
    print(x)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0408] line 3:5 - cannot assign a value of type 'str' to the variable 'x' of type 'i64'
   3 |     x = "one"
     |     ^
  hint: strings are not turned into numbers on their own.
```


**The fix:**

```meem
func main():
    x = 1
    describe = "one"
    print(x, " ", describe)
```

```output
1 one
```


## A constant that calls a function before its definition

Since 0.20.0 the statements of `main` are analysed after every definition, so they call any function in the file. A top-level constant
is computed where it stands, so it does not see a function defined after it.

**The cause:**

```meem
const four = twice(2)

func twice(x i64) i64:
    return x * 2

func main():
    print(four)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0125] line 1:14 - the function or struct 'twice' is not defined
   1 | const four = twice(2)
     |              ^~~~~
  hint: did you mean 'slice'?
```



**The fix:**

```meem
func twice(x i64) i64:
    return x * 2

const four = twice(2)

func main():
    print(four)
```

```output
4
```


## An index outside the list

**The cause:**

```meem
func main():
    q = [1, 2, 3]
    print(q[3])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0321] line 3:12 - the index 3 is out of bounds (the size is 3)
      print(q[3])
```


**The fix:**

```meem
func main():
    q = [1, 2, 3]
    print(q[len(q) - 1])
```

```output
3
```


## A key that is not in the map

**The cause:**

```meem
func main():
    z = {"Sarah": 30}
    print(z["Alice"])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0337] line 3:12 - the key 'Alice' is not in the map
      print(z["Alice"])
```


**The fix:**

```meem
func main():
    z = {"Sarah": 30}
    if contains(z, "Alice"):
        print(z["Alice"])
    else:
        print("no age for Alice")
```

```output
no age for Alice
```


## Dividing by zero

**The cause:**

```meem
func main():
    b = 0
    print(10 / b)
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0403] line 3:14 - division by zero
      print(10 / b)
```


**The fix:**

```meem
func main():
    b = 0
    if b != 0:
        print(10 / b)
    else:
        print("no division by zero")
```

```output
no division by zero
```


## A fraction in an integer variable

**The cause:**

```meem
func main():
    x i64 = 2.5
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0463] line 2:13 - the fraction literal 2.5 where an integer 'i64' is expected
   2 |     x i64 = 2.5
     |             ^
  hint: write an integer, or convert with a rounding: math.round(...)
```


**The fix:**

```meem
import math

func main():
    x i64 = math.trunc(2.5)
    k f64 = 2.5
    print(x, " ", k)
```

```output
2 2.5
```


## Turning a text into a number without handling the failure

`parse(str, i64)` returns a value and an error: the text may not be a number, so the error is checked where it happens.

**The cause:**

```meem
func main():
    print(parse("three", i64) + 1)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0399] line 2:11 - 'parse(...)' returns a value and an error: take them both
   2 |     print(parse("three", i64) + 1)
     |           ^~~~~
  hint: write  value, err = parse(...)  and then  if err != nil:  (or  match err), or drop the error on purpose with  value, _ = parse(...)
```


**The fix:**

```meem
func main():
    value, err = parse("three", i64)
    if err != nil:
        value = 0
    print(value + 1)
    n, e = parse("3", i64)
    if e != nil:
        print("not a number: ", e)
        n = 0
    print(n)
```

```output
1
3
```


## Ignoring the result of a function that may fail

**The cause:**

```meem
import fs

func main():
    fs.write_file("out.txt", "line\n")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0397] example.me:4:8 - the result of 'fs.write_file(...)' may be an error and is dropped
   4 |     fs.write_file("out.txt", "line\n")
     |        ^~~~~~~~~~~~~
  hint: write  err = fs.write_file(...)  and then  if err != nil:  (or  match err), or drop the error on purpose with  _ = fs.write_file(...)
```


**The fix:**

```meem
import fs

func main() error?:
    e = fs.write_file("out.txt", "line\n")
    if e != nil:
        print("could not write: ", e)
    err = fs.append_file("out.txt", "a second line\n")
    if err != nil:
        return err
    value, err = fs.read_file("out.txt")
    if err != nil:
        panic("unhandled error: " + error_name(err))
    print(value)
```

```output
line
a second line

```


## Returning an error from a function that does not declare one

**The cause:**

```meem
func aqra_count(n str) i64:
    value, err = parse(n, i64)
    if err != nil:
        return err
    return value, nil

func main():
    print(aqra_count("5"))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0246] line 4:16 - the returned value's type 'error' does not match the declared return type 'i64' of the function 'aqra_count'
   4 |         return err
     |                ^
```


**The fix:**

```meem
func aqra_count(n str) (i64, error?):
    value, err = parse(n, i64)
    if err != nil:
        return err
    return value, nil

func main():
    value, err = aqra_count("5")
    if err != nil:
        value = -1
    value2, err = aqra_count("s")
    if err != nil:
        value2 = -1
    print(value, " ", value2)
```

```output
5 -1
```


## A function that does not return on every path

**The cause:**

```meem
func sign_text(x i64) str:
    if x > 0:
        return "positive"

func main():
    print(sign_text(-1))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0266] line 1:1 - the function 'sign_text' may end without returning a value
   1 | func sign_text(x i64) str:
     | ^~~~~~~~~
  hint: add 'return value' at the end of the function and on every path through the conditions.
```


**The fix:**

```meem
func sign_text(x i64) str:
    if x > 0:
        return "positive"
    return "not positive"

func main():
    print(sign_text(-1))
```

```output
not positive
```


## Comparing lists directly

**The cause:**

```meem
func main():
    print([1, 2] == [1, 2])
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0147] line 2:18 - comparing lists, arrays, maps and structs directly is not supported
   2 |     print([1, 2] == [1, 2])
     |                  ^~
  hint: compare the items one by one (like a[0] == b[0]). the comparison of a struct is derived, and of a list, an array or a map it is not.
```


**The fix:**

```meem
func main():
    a = [1, 2]
    b = [1, 2]
    mtsawytan = len(a) == len(b)
    loop f in range(0, len(a)):
        if a[f] != b[f]:
            mtsawytan = false
    print(mtsawytan)
```

```output
true
```


## Freeing twice

**The cause:**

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


**The fix:**

```meem
func main():
    danger:
        m = new(1)
        free(m)
        print(m == nil)
```

```output
true
```


## A pointer or an allocator outside `danger`

**The cause:** since 0.21.0 ordinary memory is freed by its owner, and pointers, slices, allocators and C calls that take a text are
written inside `danger:`.

```meem
func main():
    p = new(5)
    print(deref(p))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0604] line 2:9 - 'new' works with pointers, and is only inside 'danger'
   2 |     p = new(5)
     |         ^~~
  hint: there are 2 more places like it in this function. the compiler cannot prove when such memory ends. put the lines in a  danger:  block, or use a list with indexes in place of pointers. scripts/migrate_0_21.py wraps a function for you.
```


**The fix:**

```meem
func main():
    danger:
        sh = alloc(i64, 2)
        sh[1] = 5
        print(sh)
        free(sh)
```

```output
[0, 5]
```

