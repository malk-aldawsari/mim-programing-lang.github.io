# What Meem guarantees about memory, and what it does not

This page is for honesty first. Outside `danger`, a program does not read or write memory that is not its own. Three things keep that
promise: some mistakes are **refused** by the compiler, some **stop the program** with a message before any harm, and the rest cannot be
written. What is not on this page is not promised. The rules themselves are in [08-memory.md](08-memory.md).

## Refused when the program is compiled

| The mistake | The message |
|---|---|
| using a value after `free`, or after it moved, on any path that may happen | `E0616`, `E0627`, and `E0636` in a loop |
| freeing twice, or freeing what moved | `E0613`, `E0617` |
| freeing what is not yours: a parameter, an item, a part | `E0605`, `E0614` |
| taking an item out of its list without `copy` | `E0618` |
| changing a list or a map while a loop goes over it | `E0608` |
| changing a `list`, a `map` or a tuple, which never change | `E0610`, `E0611`, `E0609` |
| lending a value with `&` and using it again in the same statement | `E0598` |
| using what may be `nil` without a check | `E0440` |
| a pointer, an allocator, or a C function that takes a text, outside `danger` | `E0604` |

The check looks at one function at a time and keeps to what it can see, so it may refuse a correct program. Then write `copy`, or split the
statement in two.

## Stopped by a message while the program runs

These cannot be known before the program runs. Each ends the program at once with its line and exit code 3, before anything is damaged, in
every mode, the built file and `--fast` included:

| The mistake | The message |
|---|---|
| an index outside a list, an array or a text, or a key that is not in the map | "the index 5 is out of bounds (the size is 2)" |
| recursion that never ends | "the stack overflowed" |
| no memory left | "out of memory" |
| a number too large for its type, or a division by zero | with `--fast` a number wraps instead; that is not a memory mistake |

A runtime error cannot be handled, and `closure` statements do not run after it, so a temporary file stays on the disk. The exception is
`try_alloc`, inside `danger`, which returns an error when there is no memory.

## Nothing is left behind

Every dynamic value is freed when its owner ends, on every path. At the end of a program nothing is left, apart from a file you never
closed, and `--debug-mem` reports that one. It says nothing about the **peak**: a big list in `main` stays until `main` ends unless you `free`
it.

## Not guaranteed

**Inside `danger`**, and what a mistake there can break outside it:

- Pointers, slices and allocators are not followed. A use after `free` through another pointer, a use after `reset`, and a slot that
  was never freed are your mistakes. The tracker catches them in a direct run, and `build` without `--debug` does not.
- `unchecked`, raw pointer indexing and `convert` have no checks.
- A value built with an allocator of its own (`copy(x, m)`) is not freed for you.

**With C:**

- C may keep the address of a text after it returns (`putenv`). Keep the text in a name of yours for as long as C uses it.
- The language has no threads. Through `extern` they work, but the count of a shared text or list, the error context, `random` and the
  tracker are not safe between threads: give a thread its own copy.

**Anywhere:**

- Values nested very deeply are freed and copied by recursion. A million levels were tried; past the stack it is a runtime error.
- This is a tested compiler and not a proven one. Two releases, 0.21.0 and 0.21.1, had holes in these promises, and their notes say which.

## How it is tested

- `tests/programs/memory3/` holds the programs that were once unsafe. Each is refused, or runs correctly, and gives the same answer in a
  direct run, in a built file, and with `--fast`.
- `tests/fuzz_life.py` writes random programs with moves, frees, loops, branches, early exits, texts and tuples, and then damages copies of
  them at random. What the compiler accepts must print what a reference prints, leave no block, and touch no freed memory under Valgrind.
  Five hundred of them, with four damaged copies each, run before every release.
