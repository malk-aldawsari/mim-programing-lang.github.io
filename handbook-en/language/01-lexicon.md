# Vocabulary

**Generated** from `language.describe_language()` (what `meem --list-keywords --json` prints); `tests/test_language.py`
checks that it matches what the lexer and the parser know.

- Files end in `.me`. A comment is `//` to the end of the line, `/* ... */` over several lines (they nest), and `#!` on the first line of the file only.
- Blocks are made by indentation after `:`, not by braces: a level is 4 spaces, and a tab counts as 4.
- A text goes between `"` and `"`, and a character between `'` and `'`. The escapes inside both are `\n` `\r` `\t` `\\` `\'` `\"` `\0`, and `\xHH` with two hexadecimal digits or `\uHHHH` with four for a character by its code point (`\x41` is `A`) (since 0.8.0). An incomplete numeric escape is a lexical error, and any other escape stays as written.
- A name is a run of ASCII characters (digits and `_` among them) that ends at a space or at one of these: `!` `"` `#` `$` `%` `&` `'` `(` `)` `*` `+` `,` `-` `.` `/` `:` `;` `<` `=` `>` `?` `@` `[` `\` `]` `^` `{` `|` `}` `~`.

## Keywords

A "contextual" word is an ordinary name outside its own form; the others are reserved.

| Word | Other forms | Kind | Contextual | Description |
|---|---|---|---|---|
| `if` | — | control | — | a condition:  if condition: |
| `elif` | — | control | — | an alternative condition:  elif condition: |
| `else` | — | control | — | the branch taken when the condition fails:  else: |
| `match` | — | control | — | match a value:  match expression: |
| `case` | — | control | — | a branch inside match:  case value:   or   case value or value:   or   case _: |
| `_` | — | control | — | the default branch in match:  case _: |
| `loop` | — | loop | — | the only loop, in three forms:  loop item in items:   loop condition:   loop:  (no end)  . and with two names:  loop key, value in map:   loop i, item in items: |
| `in` | — | loop | — | separates the loop variable from the items:  loop item in items: |
| `stop` | — | jump | — | leave the current loop |
| `skip` | — | jump | — | go on to the loop's next turn |
| `return` | — | jump | — | return a value from the function:  return value |
| `closure` | — | jump | — | defer a call or an assignment to the exit of the block (its end, or return or stop or skip):  closure _ = fs.close(w)   . lists, maps and texts need none: they are freed by themselves |
| `error` | — | declaration | — | an error value:  error.NotFound   or with a text:  error.NotFound("no user named " + name)  . and 'error?' is the last return type of a function that may fail:  func f() (i64, error?) |
| `try` | — | control | — | before a call that may fail: when it fails, this function returns the same error:  x = try f()   try f()   return try f()   (since 0.23.0) |
| `iferr` | — | control | — | after a call that may fail: a block for the failure, with the error in err. it leaves, or gives every name on the left a value:  x = f() iferr:   (since 0.23.0) |
| `enum` | — | definition | — | define an enum:  enum Color:  then one member per line; the value is Color.red |
| `errors` | — | declaration | — | define the program's errors:  errors:  then one error name per line |
| `unchecked` | — | control | yes | inside danger: indexing with no bounds check, and a numeric conversion that truncates with no range check:  unchecked a[i], unchecked u8(x) |
| `no_default` | — | declaration | yes | a header at the top of the unit: every allocation in it names its allocator (no default, no omitted allocator argument, no + on two non-constant strings, and no [...] or {} except inside list_of and copy with an allocator) |
| `danger` | — | definition | — | the low-level region:  danger:  then a block, or  danger func name(...) type: |
| `func` | — | definition | — | define a function:  func name(parameter type, ...) return_type: |
| `struct` | — | definition | — | define a struct:  struct Name:  then one field per line:  field_name type [= default value] |
| `cstruct` | — | definition | yes | a struct with C layout (field order and the platform's alignment) whose fields are C types, and whose pointer is passed to extern:  cstruct Name:   and with no padding:  cstruct packed Name: |
| `packed` | — | declaration | yes | after cstruct: a struct with no padding between the fields:  cstruct packed Name: |
| `const` | — | declaration | — | define a constant that never changes:  const name = value |
| `import` | — | declaration | — | import a module or a file:  import math   or   import "tools/text"   (at the top of the file) |
| `as` | — | declaration | yes | a qualified name for the imported module:  import library as lib   then   lib.function(...); and the function's name in C after an extern declaration |
| `extern` | — | definition | — | declare a function from a C library:  extern "m" func sqrt(x f64) f64 as "sqrt"   (with no body) |
| `pub` | — | declaration | yes | before a definition: the files that import this one see it. with no pub it belongs to its file alone:  pub func area(s Shape) f64:   pub struct   pub enum   pub const   pub errors:   (since 0.23.0) |
| `take` | — | declaration | yes | before the type of a parameter: the function takes the value over, and the caller's name is empty after the call:  func add(units &dynlist[Unit], unit take Unit):   (since 0.25.0) |
| `dynlist` | — | value | yes | a list that changes:  q = dynlist(1, 2)   and an empty one names its type:  dynlist[str]()  . it has one owner and is freed by itself; free(q) is optional, to give the memory back sooner   (since 0.22.0) |
| `dynmap` | — | value | yes | a map that changes:  m = dynmap("a": 1)   and an empty one names its types:  dynmap[str, i64]()  . it has one owner and is freed by itself; free(m) is optional, to give the memory back sooner   (since 0.22.0) |
| `and` | — | logic | — | true when both sides hold (the right side is not evaluated if the left is false) |
| `not` | — | logic | — | the opposite of a boolean:  not ready  . it applies after a comparison: not a == b is not (a == b) |
| `or` | — | logic | — | true when either side holds (the right side is not evaluated if the left is true) |

## Constants

| Name | Type | Description |
|---|---|---|
| `true` | bool | the true boolean value |
| `false` | bool | the false boolean value |
| `nil` | nil | the absence of a value |
| `system` | allocator | the system allocator (malloc/free) — since 0.7.0 |
| `default` | allocator | the program's default allocator: system, with a tracker around it in a direct run (since 0.10.0) and with --debug — since 0.7.0 |

## Types

| Type | Description |
|---|---|
| `str` | text between double quotes |
| `char` | a single character between single quotes |
| `i8` | a signed 8-bit integer (-128 to 127) |
| `i16` | a signed 16-bit integer |
| `i32` | a signed 32-bit integer (int in C) |
| `i64` | a signed 64-bit integer (the type of an integer literal, and of lengths and indexes) |
| `u8` | an unsigned 8-bit integer (0 to 255), also named byte |
| `u16` | an unsigned 16-bit integer |
| `u32` | an unsigned 32-bit integer |
| `u64` | an unsigned 64-bit integer (size_t in C) |
| `f32` | a 32-bit fraction (float) |
| `f64` | a 64-bit fraction (double; the type of a fraction literal) |
| `bool` | true or false |
| `nil` | the type of the value nil |
| `map` | a map {"a": 1}, which never changes; dynmap is the one that does |
| `list` | a list [1, 2], which never changes; dynlist is the one that grows |
| `dynmap` |  |
| `dynlist` |  |
| `array` | a fixed-size array, copied on assignment:  name array[item_type, size] = [items] |
| `pointer` | a pointer to a slot on the heap, made with new(value) and freed with free(p) by hand; what is in it is read with deref(p), and its value is nil when it points at nothing:  name pointer[pointee_type] = new(value) |
| `raw_pointer` | a pointer from the C library (void *): it is stored, passed and compared with nil, and never dereferenced or freed with free |
| `allocator` | a memory allocator passed explicitly to whatever allocates (since 0.7.0): system, default, arena(parent), tracker(parent); an allocator parameter in last place may be left out and the default is passed |
| `slice` | a pointer and a length over a block it does not own (from alloc or chunk or raw_slice): indexing it is bounds-checked, and len(s) is how many items it holds:  s = alloc(byte, 16) |
| `error` | an error value by its name (error.NotFound, or a name from errors:): compared with == and printed by name and text; and it is the  err  in the block of  x = f() iferr: |

The forms of compound types:

| Form | Example |
|---|---|
| `list[item_type]` | `names list[str] = []` |
| `map[key_type, value_type]` | `ages map[str, i64] = {}` |
| `array[item_type, size]` | `table array[i64, 3] = [1, 2, 3]` |
| `pointer[pointee_type]` | `p pointer[i64] = new(42)` |
| `func(parameter_types) return_type` | `f func(i64) i64 = double` |

The types of `extern` signatures and what they are in C:

| Type | C |
|---|---|
| `bool` | bool |
| `char` | uint32_t (a code point) |
| `str` | const char * (UTF-8, copied on return; never NULL) |
| `str?` | const char * accepting NULL (nil) |
| `owned_str` | char * copied and then freed with free (on return) |
| `raw_pointer` | void * |
| `c_str` | char * ending in a zero, passed as it is (no copy) |
| `i8` | int8_t |
| `i16` | int16_t |
| `i32` | int32_t (int) |
| `i64` | int64_t (long on Linux x86_64 only; long on Windows is 4 bytes: i32) |
| `u8` | uint8_t |
| `u16` | uint16_t |
| `u32` | uint32_t |
| `u64` | uint64_t (size_t) |
| `f32` | float |
| `f64` | double |
| `byte` | uint8_t |

## Operators

| Symbol | Kind | Description |
|---|---|---|
| `+=` | assignment | add to a number, or append a str to a str |
| `-=` | assignment | subtract and assign |
| `*=` | assignment | multiply and assign |
| `/=` | assignment | divide and assign |
| `%=` | assignment | take the remainder and assign |
| `==` | comparison | equal to |
| `!=` | comparison | not equal to |
| `<=` | comparison | less than or equal to |
| `>=` | comparison | greater than or equal to |
| `+` | arithmetic | add two numbers, or join two strings into a new str (it does not add two different types) |
| `-` | arithmetic | subtract, or negate |
| `*` | arithmetic | multiply |
| `/` | arithmetic | divide |
| `%` | arithmetic | the remainder of a division |
| `<` | comparison | less than |
| `>` | comparison | greater than |
| `=` | assignment | assignment |
| `&` | bitwise | bitwise and |
| `\|` | bitwise | bitwise or |
| `^` | bitwise | bitwise exclusive or |
| `~` | bitwise | bitwise not |
| `<<` | bitwise | shift left (by 0 to the type's width minus one; what leaves is dropped) |
| `>>` | bitwise | arithmetic shift right, keeping the sign (by 0 to the type's width minus one) |
| `and` | logical | true when both sides hold (the right side is not evaluated if the left is false) |
| `not` | logical | the opposite of a boolean:  not ready  . it applies after a comparison: not a == b is not (a == b) |
| `or` | logical | true when either side holds (the right side is not evaluated if the left is true) |

Punctuation: `[` `]` `{` `}` `,` `:` `.` `?` `(` `)`.

## Standard errors

Defined in every program, with no `errors:` block (`error.NotFound`):

| Name | Meaning |
|---|---|
| `NotFound` | there is nothing by this name (a file, a directory, a variable) |
| `PermissionDenied` | the system refused access |
| `AlreadyExists` | something by this name is already there |
| `NotAFile` | the path is a directory, and a file is needed |
| `NotADirectory` | the path is not a directory |
| `NotText` | the bytes are not UTF-8 text, or hold a zero byte |
| `TooLarge` | the content is bigger than what is accepted |
| `InvalidFormat` | the text is not in the expected form (parse) |
| `OutOfRange` | the value does not fit in the range (parse) |
| `OutOfMemory` | an allocation failed (try_alloc) |
| `SystemFailure` | another system error; errno(e) gives its number |

The builtins are in [../stdlib/builtins.md](../stdlib/builtins.md).
