# What Meem guarantees about memory, and what it does not

This page is for honesty first. What it promises is tested in the compiler's own tests; what is not listed is not promised. The
rule itself is in [08-memory.md](08-memory.md).

## Outside `danger`: guaranteed

| The mistake | What happens |
|---|---|
| using a value after it was freed | cannot be written: a compile error (`E0593`, `E0599`), or the value is still there because its owner is |
| freeing twice | a compile error (`E0600`) |
| two names for one list, where one changes and the other does not know | a compile error (`E0588`) |
| changing a list or a map while a loop goes over it | a compile error (`E0594`) |
| memory that is never given back | none is left at the end, except the 32 bytes of each file opened with `fs.open_read` and the like |
| a list or a map copied without being written | none: a copy is the word `copy` |
| an index out of bounds, an overflow, a division by zero | a runtime error with its line (exit code 3), in every mode except `--fast`, which removes the bounds check and lets numbers wrap |

A compile error may refuse a program that is correct: the check looks at one function at a time and keeps to what it can see. Then
write `copy`, or split the statement in two.

## Inside `danger`: yours

- Pointers, slices and allocators are not followed. A use after `free` through another pointer, a use after `reset`, and a slot that
  was never freed are your mistakes; the tracker catches them in a direct run, and `build` without `--debug` does not.
- `unchecked`, raw pointer indexing and `convert` have no checks.
- A value built with an allocator of its own (`copy(x, m)`) is not freed for you.
- C may keep the address of a text after it returns (`putenv`). Keep the text in a name of yours for as long as C uses it.

A mistake inside `danger` can break what is outside it.

## Not guaranteed anywhere

- **Running out of memory** ends the program with a runtime error; it cannot be handled, except with `try_alloc`.
- **A runtime error ends the program at once**: `closure` statements do not run, so a temporary file stays on the disk.
- **A memory peak.** Memory goes back when its owner ends, so a big list in `main` stays until the end unless you `free` it.
- **Threads.** The language has none. Through `extern` they work, but the count of a shared text, the error context, `random` and the
  tracker are not safe between threads: give a thread its own copy (`copy` of a text is always a copy of its bytes).
- **Values nested very deeply** are freed and copied by recursion. A million levels were tried; past the stack it is a runtime error.
- **A bug in the compiler.** This is a tested compiler and not a proven one.

## How it is tested

- `tests/programs/ownership/` holds the programs that were unsafe in 0.20, and each of them is refused, or runs correctly.
- `tests/fuzz_own.py` writes random programs with aliases, loops, branches and `&`. Each accepted one must print what a reference with
  value semantics prints, leave no block, and touch no freed memory under Valgrind. Five hundred of them run before every release.
