# Builtins

**Generated** from `builtin_funcs.BUILTINS` and `builtin_signatures.py` by `scripts/gen_handbook.py`; not edited by
hand. A builtin needs no import. Every example is run by `tests/test_docs.py`. The errors listed for a builtin are the
messages of its source (the index: [../errors/catalog.md](../errors/catalog.md)).

In a signature, `[...]` around a parameter means it may be left out, `...` that it repeats, and a parameter with no name
is a type you write (`parse(text, i64)`). A capital letter stands for the type of your value.

## `alloc`

- `alloc(T, count i64[, a allocator]) slice[T]`

allocates a block of adjacent zeroed items and returns a slice over it (indexing it is bounds-checked); from the allocator if passed and otherwise from the default, and it is freed with free(slice[, allocator])

```meem
func main():
    danger:
        sh = alloc(i32, 3)
        sh[0] = 7
        print(sh, len(sh))
        free(sh)
```

```output
[7, 0, 0] 3
```

## `alloc_raw`

- `alloc_raw(T, count i64[, a allocator]) pointer[T]`

allocates a block and returns a pointer to its start, whose indexing is not bounds-checked (inside danger); it is freed with free(pointer[, allocator])

```meem
func main():
    danger:
        m = alloc_raw(i64, 2)
        m[1] = 5
        print(m[0] + m[1])
        free(m)
```

```output
5
```

## `append`

- `append(items dynlist[T], value T)`

appends a value to the end of the list

**Its errors:**

- 'append' cannot be used with the map …
- 'append' only works with lists but the type '…' was found
- 'append' only works with lists but … is of type '…'
- an item cannot be appended to the array … because its size is fixed

```meem
func main():
    q = dynlist(1)
    append(q, 2)
    print(q)
```

```output
[1, 2]
```

## `arena`

- `arena(parent allocator) allocator`

an allocator that takes blocks from its parent and allocates from them in sequence; reset(a) returns them all at once (free alone returns nothing)

```meem
func main():
    danger:
        arena = arena(default)
        closure reset(arena)
        q = split("a b c", " ", arena)
        print(q)
```

```output
[a, b, c]
```

## `byte_at`

- `byte_at(text str, index i64) i64`

the byte at that index (from 0) in the text, as a number from 0 to 255; outside the text is a runtime error

**Its errors:**

- the index %lld is out of bounds (the size is %lld)

```meem
func main():
    print(byte_at("abc", 1))
```

```output
98
```

## `byte_len`

- `byte_len(text str) i64`

how many bytes the text holds in UTF-8 (not how many characters, as len gives), at no cost

```meem
func main():
    print(len("meem"), byte_len("meem"))
```

```output
4 4
```

## `byte_slice`

- `byte_slice(text str, start i64[, end i64]) str`

a part of the text by byte positions, a view with no allocation like sub; both ends must fall on a UTF-8 character boundary or it is a runtime error, so the text stays valid. What falls outside the text is clipped to its ends

```meem
func main():
    print(byte_slice("meem: 3", 0, 6))
```

```output
meem: 
```

## `bytes`

- `bytes(text str[, a allocator]) slice[byte]`

a copy of the text's bytes as a slice[byte] (for binary writing, the network and C); it is freed with free(s[, allocator])

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

```meem
func main():
    sh = bytes("ab")
    print(sh)
    free(sh)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0604] line 2:10 - 'bytes' works with pointers, and is only inside 'danger'
   2 |     sh = bytes("ab")
     |          ^~~~~
  hint: there are 1 more places like it in this function. the compiler cannot prove when such memory ends. put the lines in a  danger:  block, or use a list with indexes in place of pointers. scripts/migrate_0_21.py wraps a function for you.
```

## `c_str`

- `c_str(text str[, a allocator]) c_str`

a copy of the text ending in a zero for C functions (char *, the type c_str), allocated from the allocator if passed and otherwise from the default; it is freed with free(s[, allocator])

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- 'c_str' on a str whose value is nil (was it freed with free?)
- 'c_str' takes a str but '…' was found

```meem
func main():
    e = c_str("meem")
    danger:
        print(from_c_str(e), e[0])
    free(e)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0604] line 2:9 - 'c_str' works with pointers, and is only inside 'danger'
   2 |     e = c_str("meem")
     |         ^~~~~
  hint: the compiler cannot prove when such memory ends. put the lines in a  danger:  block, or use a list with indexes in place of pointers. scripts/migrate_0_21.py wraps a function for you.
```

## `cause`

- `cause(e error) error?`

the earlier error that caused this one (after "from" when it was made), or nil

```meem
errors:
    Unreadable
func load() error?:
    _, e = parse("x", i64)
    if e != nil:
        return error.Unreadable from e
    return nil

func main():
    err = load()
    if err != nil:
        print(cause(err))
```

```output
InvalidFormat: 'x' is not a number
```

## `char`

- `char(code i64) char?`

the character of a Unicode code point, or nil when the number is not one (negative, above 1114111, or 55296 to 57343). i64(c) is the way back (since 0.22.0)

**Its errors:**

- 'char' takes the number of a character, not '…'

```meem
func main():
    print(char(65), char(0x1F600), char(-1), i64('A'))
```

```output
A 😀 nil 65
```

## `chunk`

- `chunk(items slice[T], start i64, end i64) slice[T]`

a part of a slice: from the index `from` up to but not including `to`, over the same memory (bounds-checked)

**Its errors:**

- 'piece' takes a slice but '…' was found
- a piece's two bounds are integers, not '…'
- the piece from %lld to %lld is outside the slice (its length is %lld)

```meem
func main():
    danger:
        sh = alloc(i64, 5)
        sh[3] = 3
        print(chunk(sh, 2, 4))
        free(sh)
```

```output
[0, 3]
```

## `concat`

- `concat(parts T, ..., a allocator) str`

builds a new string from single values (strings, integers, fractions, booleans and characters) as '+' joins them, from the allocator (since 0.20.0 the allocator is required: '+' is the default-allocator form)

**Its errors:**

- argument number … to 'concat' is of type '…' and is not joined into a str

```meem
func main():
    danger:
        n = concat("x = ", 3, ", y = ", 4.5, system)
        print(n)
        free(n, system)
```

```output
x = 3, y = 4.5
```

## `contains`

- `contains(text str, part str) bool`
- `contains(items list[T], value T) bool`
- `contains(table map[K, V], key K) bool`

does the part appear in the text, or the value in the list, or the key in the map?

```meem
func main():
    print(contains("meem", "y"), contains([1, 2], 3), contains({"a": 1}, "a"))
```

```output
false false true
```

## `convert`

- `convert(value A, B) B`

reinterprets a pointer or a slice as another type: pointer[A] to pointer[B] or raw_pointer, slice[A] to slice[B] (inside danger)

**Its errors:**

- cast: the slice's size of %lld bytes does not divide by the new item's size %lld
- no cast from '…' to '…'

```meem
func main():
    danger:
        m = alloc_raw(u8, 8)
        m[0] = 1
        z = convert(m, pointer[i64])
        print(z[0])
        free(m)
```

```output
1
```

## `copy`

- `copy(items list[T][, a allocator]) dynlist[T]`
- `copy(table map[K, V][, a allocator]) dynmap[K, V]`
- `copy(value T[, a allocator]) T`

an independent deep copy of a list, a map, a struct or an array (with every container inside it), or a copy of a str (since 0.13.0), from the allocator if passed and otherwise from the default; strings inside containers are shared, not copied. Inside a generic function it takes any value (since 0.21.0)

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- 'copy' works with lists, maps, structs, arrays and strings but the type '…' was found

```meem
func main():
    a = dynlist(dynlist(1), dynlist(2))
    b = copy(a)
    append(b[0], 9)
    print(a, b)
```

```output
[[1], [2]] [[1, 9], [2]]
```

## `deref`

- `deref(p pointer[T]) T`

the slot the pointer points at: it is read and assigned to (deref(p) = value)

```meem
func main():
    danger:
        m = new("text")
        print(deref(m))
        free(m)
```

```output
text
```

## `ends_with`

- `ends_with(text str, suffix str) bool`

does the text end with the suffix? (an empty suffix: true)

```meem
func main():
    print(ends_with("file.txt", ".txt"), ends_with("file.txt", ".me"))
```

```output
true false
```

## `eof`

- `eof() bool`

has standard input ended (so read_line has no further line to read)?

```meem
func main():
    lines = 0
    loop:
        if eof():
            stop
        _ = read_line()
        lines += 1
    print("lines:", lines)
```

```output
lines: 0
```

## `errno`

- `errno(e error) i64`

the system error number (errno) carried by the error, or 0

```meem
import fs

func main():
    _, e = fs.read_file("missing.txt")
    if e != nil:
        print(errno(e))
```

```output
2
```

## `error_name`

- `error_name(e error) str`

the error's name alone as text (without its message and cause), with no allocation: for a map key or a comparison

```meem
func main():
    _, e = parse("x", i64)
    if e != nil:
        print(error_name(e))
```

```output
InvalidFormat
```

## `f32`

- `f32(value T) f32`

the value in the type 'f32': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(f32(0.1))
```

```output
0.1
```

## `f64`

- `f64(value T) f64`

the value in the type 'f64': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(f64(7) / 2)
```

```output
3.5
```

## `find`

- `find(text str, part str) i64?`
- `find(items list[T], value T) i64?`

the index of the part's first occurrence in the text (counted in characters, from 0), or the index of the first item equal to the value in the list; nil when it is not there (i64? since 0.11.0, it used to be -1)

```meem
func main():
    print(find("hello world", "wel"), find([5, 7, 9], 9), find([1], 4))
```

```output
nil 2 nil
```

## `find_byte`

- `find_byte(text str, part str[, start i64]) i64?`

the index of the part's first occurrence in the text in bytes (from the index `from` if passed), or nil when it is not there

```meem
func main():
    print(find_byte("meem: 3", ":"), find_byte("meem", "x"))
```

```output
4 nil
```

## `fixed_buffer`

- `fixed_buffer(buffer slice[byte]) allocator`

an allocator that allocates in sequence from the bytes of a given slice, with no system call; allocating from it after it fills is a runtime error (or error.OutOfMemory with try_alloc). free on it returns nothing

**Its errors:**

- 'fixed_buffer' takes a slice[byte], not '…'

```meem
func main():
    danger:
        raw = alloc(byte, 256)
        m = fixed_buffer(raw)
        e = new(7, m)
        print(deref(e))
        reset(m)
        free(raw)
```

```output
7
```

## `free`

- `free(p pointer[T][, a allocator])`
- `free(items dynlist[T][, a allocator])`
- `free(table dynmap[K, V][, a allocator])`
- `free(text str[, a allocator])`
- `free(items slice[T][, a allocator])`
- `free(text c_str[, a allocator])`

gives a dynlist, a dynmap or what holds them back now, with everything in it. It is optional: this happens by itself when the owner ends. Or, inside danger, a slot from 'new' or a block from 'alloc' (with the allocator that allocated it; if left out, the default)

**Its errors:**

- the constant '…' cannot be freed: 'free' makes the pointer nil, which changes the constant

```meem
func main():
    numbers = dynlist(1, 2, 3)
    print(len(numbers))
    free(numbers)          // optional: it only gives the memory back sooner
```

```output
3
```

## `from_c_str`

- `from_c_str(s c_str) str?`

a str viewing the bytes of a c_str with no copy, its length up to the first zero (inside danger); it stays valid as long as the memory does. A c_str whose value is nil gives nil (str? since 0.11.0)

**Its errors:**

- 'from_c_str' takes a c_str (pointer[u8]) but '…' was found

```meem
func main():
    e = c_str("C")
    danger:
        n = from_c_str(e)
        if n != nil:
            print(n, len(n))
    free(e)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0604] line 2:9 - 'c_str' works with pointers, and is only inside 'danger'
   2 |     e = c_str("C")
     |         ^~~~~
  hint: the compiler cannot prove when such memory ends. put the lines in a  danger:  block, or use a list with indexes in place of pointers. scripts/migrate_0_21.py wraps a function for you.
```

## `i16`

- `i16(value T) i16`

the value in the type 'i16': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(i16(-30000))
```

```output
-30000
```

## `i32`

- `i32(value T) i32`

the value in the type 'i32': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(i32(2000000000))
```

```output
2000000000
```

## `i64`

- `i64(value T) i64`

the value in the type 'i64': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(i64(byte(200)) + 100, i64(true))
```

```output
300 1
```

## `i8`

- `i8(value T) i8`

the value in the type 'i8': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(i8(100), u8(255))
```

```output
100 255
```

## `insert`

- `insert(items dynlist[T], index i64, value T)`

inserts the value before the item at that index (0 to the list's length; the length means at its end, as append does)

**Its errors:**

- the insert position %lld is outside the list (0 to %lld)

```meem
func main():
    q = dynlist(1, 3)
    insert(q, 1, 2)
    insert(q, 3, 4)
    print(q)
```

```output
[1, 2, 3, 4]
```

## `join`

- `join(parts list[str], separator str[, a allocator]) str`

joins a list of strings into one string with the separator between them

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- argument number 1 to 'join' must be a list of strings but the type '…' was found

```meem
func main():
    print(join(["a", "b", "c"], " - "))
```

```output
a - b - c
```

## `keys`

- `keys(table map[K, V][, a allocator]) list[K]`

a new list of the map's keys in insertion order, from the allocator (if left out, the default); string keys are copies

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

```meem
func main():
    q = {"a": 1, "b": 2}
    print(keys(q))
```

```output
[a, b]
```

## `len`

- `len(text str) i64`
- `len(items list[T]) i64`
- `len(table map[K, V]) i64`
- `len(items slice[T]) i64`
- `len(items array[T, N]) i64`

how many items a list, an array or a map holds, or how many characters a str holds

**Its errors:**

- 'len' does not work with the type '…'
- 'len' only works with lists, arrays, maps and strings but the type '…' was found

```meem
func main():
    print(len("hello"), len([1, 2, 3]), len({"a": 1}))
```

```output
5 3 1
```

## `list_of`

- `list_of(items list[T], a allocator) dynlist[T]`

a new list from the allocator with the same items as the list ; it grows from its allocator, and is freed with free(q, allocator) or with a reset of its arena

**Its errors:**

- 'list_of' takes a list, not '…'

```meem
func main():
    danger:
        arena = arena(default)
        q = list_of([1, 2, 3], arena)
        print(q)
        reset(arena)
```

```output
[1, 2, 3]
```

## `lower`

- `lower(text str[, a allocator]) str`

turns Latin letters into lower case

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

```meem
func main():
    print(lower("MEEM meem"))
```

```output
meem meem
```

## `message`

- `message(e error[, a allocator]) str?`

a copy of the error's message (what followed 'with' when it was made) as text from the allocator, or nil when it has no message or its context was overwritten (since 0.12.0; it used to be an empty string). An empty message is nil too

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

```meem
func main():
    _, e = parse("x", i64)
    if e != nil:
        print(message(e))
```

```output
'x' is not a number
```

## `new`

- `new(value T[, a allocator]) pointer[T]`

allocates a new slot on the heap holding the value and returns a pointer to it (from the allocator if passed, otherwise from the default)

```meem
func main():
    danger:
        m = new(41)
        print(deref(m) + 1)
        free(m)
```

```output
42
```

## `panic`

- `panic(message str)`

ends the program with a runtime error (exit code 3) and its message: for a programmer's mistake that cannot be carried on from

```meem
func main():
    print("before")
    panic("stopped here")
```

```error
exit code: 3
--- stdout ---
before
--- stderr ---
[runtime error] line 3:5 - stopped here
      panic("stopped here")
```

## `parse`

- `parse(text str, T) (T, error?)`

reads the text as a number of the written type (i64, u8, f64...) and returns (type, error?): error.InvalidFormat for text that is not a number, and error.OutOfRange for a number that does not fit in it

**Its errors:**

- 'parse' reads a number of the numeric types, not '…'
- 'parse' reads text, not '…'

```meem
func main():
    n, err = parse("42", i64)
    if err != nil:
        n = 0
    bad, err = parse("s", i64)
    if err != nil:
        bad = -1
    print(n + 1, bad)
```

```output
43 -1
```

## `print`

- `print(values T, ...)`

prints the values with a space between each two, then a newline (since 0.22.0; to join with no space, build one str with +)

```meem
func main():
    print("x =", 3, [1, 2], true)
```

```output
x = 3 [1, 2] true
```

## `range`

- `range(end i64)`
- `range(start i64, end i64[, step i64])`

consecutive numbers for a for loop, from start up to but not including end

**Its errors:**

- 'range' is only used in the head of a 'loop'
- the bounds of 'range' must be integers but the type '…' was found
- the step of 'range' cannot be zero

```meem
func main():
    loop z in range(0, 3):
        print(z)
```

```output
0
1
2
```

## `raw_slice`

- `raw_slice(p raw_pointer, T, length i64) slice[T]`

a slice over memory that came from a C library (inside danger; the length is the writer's responsibility)

**Its errors:**

- 'raw_slice' takes a raw_pointer but '…' was found
- raw_slice: a negative length, or a nil pointer with the length %lld

```meem
extern func copy(n str) raw_pointer as "strdup"
extern func ahrr_c(m raw_pointer) as "free"

func main():
    danger:
        raw = copy("abc")
        danger:
            sh = raw_slice(raw, byte, 3)
            print(sh)
        ahrr_c(raw)
```

```output
[97, 98, 99]
```

## `read_line`

- `read_line(prompt T, ...) str?`

reads a line from the user's input (after showing an optional message); nil at the end of the input (str? since 0.11.0, it used to be an empty string indistinguishable from an empty line)

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- argument number … to '…' is of type '…' and cannot be put in a message

```meem
func main():
    x = read_line()
    print("[", x, "]")
```

```output
[ nil ]
```

## `remove`

- `remove(table dynmap[K, V], key K) V`
- `remove(items dynlist[T], index i64)`

removes a key from the map and returns its value (since 0.13.0; a runtime error when it is not there, and the value is yours), or the item at that index from the list (outside it is a runtime error)

```meem
func main():
    q = dynmap("a": 1, "b": 2)
    remove(q, "a")
    l = dynlist(10, 20, 30)
    remove(l, 1)
    print(q, l)
```

```output
{b: 2} [10, 30]
```

## `replace`

- `replace(text str, old str, new str[, a allocator]) str`

replaces every occurrence of the old text with the new one

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- the text to replace in 'replace' cannot be empty

```meem
func main():
    print(replace("a cat and a cat", "cat", "dog"))
```

```output
a dog and a dog
```

## `reset`

- `reset(a allocator)`

ends an arena (returning all of its blocks to its parent) or a tracker (reporting whatever was not freed); the allocator is not used afterwards

**Its errors:**

- system and default are not reset: 'reset' is for an arena and a tracker
- the allocator was already ended with 'reset'

```meem
func main():
    danger:
        arena = arena(default)
        q = list_of([1, 2], arena)
        print(len(q))
        reset(arena)
```

```output
2
```

## `reverse`

- `reverse(items dynlist[T])`

reverses the order of the list's items in place

```meem
func main():
    q = dynlist(1, 2, 3)
    reverse(q)
    print(q)
```

```output
[3, 2, 1]
```

## `size_of`

- `size_of(T) i64`

how many bytes one item of this type takes in a block or a slice

```meem
func main():
    print(size_of(i64), size_of(i32), size_of(byte))
```

```output
8 4 1
```

## `slice`

- `slice(p pointer[T], length i64) slice[T]`

a slice over a block: a pointer and a length that do not own the block; indexing it is bounds-checked (made inside danger)

**Its errors:**

- 'slice' takes a pointer to a block but '…' was found
- a slice's length is an integer, not '…'
- the slice is longer than its block: its length is %lld items and the block is %lld bytes
- the slice's length %lld is negative

```meem
func main():
    danger:
        m = alloc_raw(i64, 3)
        sh = slice(m, 3)
        sh[2] = 9
        print(sh)
        free(m)
```

```output
[0, 0, 9]
```

## `sort`

- `sort(items dynlist[T])`

sorts a list of integers, fractions or strings in place, ascending. A not-a-number fraction goes last; strings go by code point (not Arabic dictionary order)

```meem
func main():
    q = dynlist(3, 1, 2)
    sort(q)
    n = dynlist("b", "a")
    sort(n)
    print(q, n)
```

```output
[1, 2, 3] [a, b]
```

## `sort_by`

- `sort_by(items dynlist[T], before func(T, T) bool)`

sorts the list in place with a comparator: before(a, b) is true when a comes before b. A stable sort (equals keep their order), and for any item type (since 0.8.0)

**Its errors:**

- the comparator of 'sort_by' is of type '…' but '…' was found

```meem
struct person:
    name str
    age i64
func min(a person, b person) bool:
    return a.age < b.age

func main():
    n = dynlist(person("Alice", 30), person("Mona", 25), person("Sarah", 30))
    sort_by(n, min)
    loop sh in n:
        print(sh.name, sh.age)
```

```output
Mona 25
Alice 30
Sarah 30
```

## `sorted`

- `sorted(items list[T]) list[T]`

a new list with the same items in ascending order (integers, fractions or strings); the list itself does not change (since 0.22.0)

```meem
func main():
    q = [3, 1, 2]
    print(sorted(q), q)
```

```output
[1, 2, 3] [3, 1, 2]
```

## `split`

- `split(text str, separator str[, a allocator]) list[str]`

splits the text at every occurrence of the separator into a list of strings

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- the separator of 'split' cannot be an empty string

```meem
func main():
    print(split("a,b,,c", ","))
```

```output
[a, b, , c]
```

## `starts_with`

- `starts_with(text str, prefix str) bool`

does the text start with the prefix? (an empty prefix: true)

```meem
func main():
    print(starts_with("hello", "hel"), starts_with("hello", "lo"))
```

```output
true false
```

## `str`

- `str(value T[, a allocator]) str`

turns one single value (i64 and its siblings, f64, bool, char, nil) into text; a str stays as it is

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- cannot convert … into a str

```meem
func main():
    print(str(12) + str(0.5) + str(true))
```

```output
120.5true
```

## `str_from_bytes`

- `str_from_bytes(data slice[byte][, a allocator]) (str, error?)`

an independent str from the bytes of a slice[byte] after a UTF-8 check; NotText when they are not UTF-8 or hold a zero byte. The caller owns it

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

**Its errors:**

- 'str_from_bytes' takes a slice[byte], not '…'

```meem
func main():
    sh = bytes("meem")
    value, err = str_from_bytes(sh)
    if err != nil:
        value = "?"
    print(value)
    free(sh)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0604] line 2:10 - 'bytes' works with pointers, and is only inside 'danger'
   2 |     sh = bytes("meem")
     |          ^~~~~
  hint: there are 1 more places like it in this function. the compiler cannot prove when such memory ends. put the lines in a  danger:  block, or use a list with indexes in place of pointers. scripts/migrate_0_21.py wraps a function for you.
```

## `sub`

- `sub(text str, start i64[, end i64]) str`

a part of the text (counted in characters) as a view over its own bytes, with no allocation; giving it a name takes a copy

```meem
func main():
    n = "hello world"
    print(sub(n, 6) + "|" + sub(n, 0, 5))
```

```output
world|hello
```

## `swap`

- `swap(items &dynlist[T], i i64, j i64)`

exchanges two items of a dynlist in place, with no copy; an index out of bounds is a runtime error (since 0.22.0)

**Its errors:**

- the place of an item in 'swap' is an integer, not '…'

```meem
func main():
    q = dynlist("a", "b", "c")
    swap(&q, 0, 2)
    print(q)
```

```output
[c, b, a]
```

## `tracker`

- `tracker(parent allocator) allocator`

an allocator that wraps its parent and records every block: it catches a double free and a free with another allocator, and reports whatever was not freed at reset or at the end of the program

```meem
func main():
    danger:
        k = tracker(default)
        m = new(1, k)
        free(m, k)
        reset(k)
        print("no leak")
```

```output
no leak
```

## `trim`

- `trim(text str) str`

the text without the spaces at its start and end (space, \t, \n, \r, \v, \f), as a view over its own bytes with no allocation (like sub)

```meem
func main():
    print("[" + trim("  text  \n") + "]")
```

```output
[text]
```

## `try_alloc`

- `try_alloc(T, count i64[, a allocator]) (slice[T], error?)`

like alloc, but it returns (slice[type], error?): error.OutOfMemory when the allocation fails, instead of the runtime error

```meem
func main():
    sh, e = try_alloc(i64, 4)
    if e != nil:
        panic("out of memory")
    print(len(sh))
    free(sh)
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0604] line 2:13 - 'try_alloc' works with pointers, and is only inside 'danger'
   2 |     sh, e = try_alloc(i64, 4)
     |             ^~~~~~~~~
  hint: there are 3 more places like it in this function. the compiler cannot prove when such memory ends. put the lines in a  danger:  block, or use a list with indexes in place of pointers. scripts/migrate_0_21.py wraps a function for you.
```

## `u16`

- `u16(value T) u16`

the value in the type 'u16': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(u16(65535))
```

```output
65535
```

## `u32`

- `u32(value T) u32`

the value in the type 'u32': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(u32(4000000000))
```

```output
4000000000
```

## `u64`

- `u64(value T) u64`

the value in the type 'u64': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    print(u64(9223372036854775807))
```

```output
9223372036854775807
```

## `u8`

- `u8(value T) u8`

the value in the type 'u8': widening never fails, narrowing outside the range is a runtime error, and inside unchecked it wraps; and a fraction to an integer needs a named rounding (math.trunc ...)

```meem
func main():
    danger:
        print(unchecked u8(256 + 7))
```

```output
7
```

## `upper`

- `upper(text str[, a allocator]) str`

turns Latin letters into upper case

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

```meem
func main():
    print(upper("Meem meem"))
```

```output
MEEM MEEM
```

## `values`

- `values(table map[K, V][, a allocator]) list[V]`

a new list of the map's values in insertion order, from the allocator (if left out, the default); the list never changes; copy it to change it

The last allocator is optional (it is known by its type): what is built comes from it, or from the default one.

```meem
func main():
    q = {"a": 1, "b": 2}
    print(values(q))
```

```output
[1, 2]
```

## `wrapping`

- `wrapping(value A, B) B`

the value in the written integer type by cutting its bits (defined wrapping): wrapping(300, byte) is 44

**Its errors:**

- 'wrapping' converts an integer into an integer type

```meem
func main():
    print(wrapping(300, byte), wrapping(-1, u16))
```

```output
44 65535
```

## `wrapping_add`

- `wrapping_add(a T, b T) T`

adds two integers with defined wrapping on overflow (two's complement at their type's width), with no runtime error

```meem
func main():
    print(wrapping_add(i8(127), i8(1)), wrapping_add(u8(250), 10))
```

```output
-128 4
```

## `wrapping_mul`

- `wrapping_mul(a T, b T) T`

multiplies two integers with defined wrapping on overflow (two's complement at their type's width), with no runtime error

```meem
func main():
    print(wrapping_mul(u8(16), 16), wrapping_mul(i64(4611686018427387904), 2))
```

```output
0 -9223372036854775808
```

## `wrapping_sub`

- `wrapping_sub(a T, b T) T`

subtracts two integers with defined wrapping on overflow (two's complement at their type's width), with no runtime error

```meem
func main():
    print(wrapping_sub(u8(0), 1))
```

```output
255
```
