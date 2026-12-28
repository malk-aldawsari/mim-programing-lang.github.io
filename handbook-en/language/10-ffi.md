# Calling C (FFI)

**The rule.** `extern "library" func name(param C_type, ...) C_type as "name_in_C"` at the top level declares a function from a C
library; with no library it comes from the C library itself. The types in the signature are C types (their table is in
[01-lexicon.md](01-lexicon.md)). The symbol is looked for before the program runs: a missing one is a compile error with exit
code 2. `--no-ffi` forbids `extern` in a user program (not in the standard library). The details are in
[../../stdlib-design.md](../../stdlib-design.md) and [../../low-level.md](../../low-level.md).

- A `str` is passed ending in a zero; a text that C returns is copied (`owned_str`: copied, and the original freed with `free`).
  A `str` is never NULL: C returning NULL for one is a runtime error (`E0443`). `str?` (since 0.11.0) takes NULL as a
  parameter and a return value, and is then nil.
- Numbers go by width: a value outside the range of `i32` is a runtime error at the call.
- Since 0.7.0: `cstruct` (C's layout; `size_of` equals `sizeof`) and `pointer[cstruct]` in the signature, `c_str` (`char *`
  with no copy, with `c_str(n[, m])` and `from_c_str(e)`), and a Meem function passed to C by its name (a callback).
- **Threads through `extern`** (`pthread_create`, `thrd_create`) work in a direct run and in a build (since 0.12.0), but the
  runtime's state is not thread-safe and a race is undefined behaviour: what is allowed and what is not is in
  [../../memory-safety.md](../../memory-safety.md), section 6.

```meem
extern "m" func sqrt(x f64) f64 as "sqrt"
extern func length_c(n str) u64 as "strlen"
cstruct head:
    kind u8
    len i32

func main():
    danger:
        print(sqrt(2.0), " ", length_c("meem"), " ", size_of(head))
```

```output
1.4142135623730951 4 8
```


**An opaque handle** (since 0.14.0): `cstruct name` with no colon and no fields is an opaque C type (like `struct FILE;` in C). It is used only as `pointer[name]`, so a file handle and a window handle are two types that do not mix; by value, with `deref` or with `size_of` it is the error `E0478`.

```meem
cstruct file_c
extern func open(path str, mode str) pointer[file_c] as "fopen"
extern func close(m pointer[file_c]) i32 as "fclose"

func main():
    danger:
        m = open("/etc/hostname", "r")
        if m != nil:
            print(close(m))
```

```output
0
```


**A struct is not passed to C by value** (since 0.14.0 this is an error with its own message, `E0477`, and not a silent wrong result): the compiler does not write the ABI rules for it yet. Pass a pointer, or write a small wrapper in C.

```meem
cstruct pair:
    a i32
    b i32
extern func section_c(a i32, b i32) pair as "div"

func main():
    print("not reached")
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[semantic error E0477] line 4:37 - the struct 'pair' by value in the return type of the extern function 'section_c': Meem does not pass structs to C by value
   4 | extern func section_c(a i32, b i32) pair as "div"
     |                                     ^~~~
  hint: pass a pointer to it: pointer[pair], with a C layout (cstruct). And if a C function takes it or returns it by value, write it a small wrapper in C that takes a pointer and writes into it.
```


**Known limits.** There are no functions with a variable number of arguments (`printf`). Lists, maps, structs and tuples are not
passed by value. C's `long` is `i64` on Linux x86_64 only (on Windows `long` is 4 bytes: `i32`). A Meem function is passed to C
by its name, not through a variable. If C keeps a pointer to a text after it returns, that is for the writer of the declaration to handle.

**Likely errors.**

```meem
extern "m" func odd(x f64) f64 as "no_such_function_xyz"

func main():
    print(odd(1.0))
```

```error
exit code: 2
--- stdout ---
--- stderr ---

[codegen error E0416] line 1:1 - the symbol 'no_such_function_xyz' is not in the library 'm' and not in the C library (the extern declaration of 'odd')
   1 | extern "m" func odd(x f64) f64 as "no_such_function_xyz"
     | ^~~~~~
  hint: check the C function's name after 'as', and the library's name after 'extern'.
```

