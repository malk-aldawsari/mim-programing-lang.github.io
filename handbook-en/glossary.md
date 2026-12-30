# Glossary

The terms this book and the compiler's messages use, and what they mean in Meem. The keywords and types are listed in
[language/01-lexicon.md](language/01-lexicon.md).

| Term | Meaning in Meem |
|---|---|
| compiler | `meem`: it compiles a program and runs it (`meem run b.me`), or builds it into an executable (`meem build`) |
| direct run | compiling in memory and running at once |
| build | a standalone executable |
| compile error | found before the program runs; exit code 2 |
| runtime error | found while the program runs; exit code 3 |
| warning | it does not stop the program, and becomes an error with `--strict`. A proven problem is a compile error, not a warning (since 0.17.0) |
| advisory warning | it stays a warning even with `--strict` |
| removed form | an old form that became a compile error in 0.8.0; `--fix` writes its replacement |
| lexer, parser, semantic analyzer | the stages of compilation, by the names the messages use |
| diagnostic | an error or a warning with its position; `--check --json` prints them |
| tools contract | what the JSON output and the exit codes promise to editors and tools ([tools/contract-4.md](tools/contract-4.md)) |
| module | a `.me` file that is imported |
| standard library | the modules that come with the compiler |
| builtin | a function the compiler knows without an import |
| allocator | what memory is taken from and returned to |
| default allocator | the one used when no allocator is named |
| arena | an allocator that returns everything taken from it at once, with `reset` |
| tracker | an allocator that reports leaks and misuse |
| leak | memory that was not freed before the program ended |
| owner | the one variable, field or item that a dynlist or a dynmap belongs to; when it ends, the value is freed (since 0.21.0) |
| free | returning memory to its allocator; for lists, maps and texts it happens by itself |
| closure | a statement put off until the block is left (`closure`); other languages call it defer |
| danger block | `danger:`, where raw memory operations are allowed |
| slice | a pointer and a length, passed by value; it does not own its items |
| pointer | the address of a slot or a block |
| raw pointer | `void *` from C |
| sized type | `i32`, `byte` and the rest: a number with a fixed width, a full value type since 0.12.0 |
| view | a text over the bytes of another text, with no copy (`sub`, `trim`), inside one statement; given a name, it is a copy (since 0.21.0) |
| code point | the unit texts are counted in |
| FFI | calling a C function through `extern` |
| callback | a Meem function that C calls |
| function pointer | a value of a `func(...)` type |
| C struct | a struct with C's layout, `cstruct` |
| function instance | a copy of a generic function for particular argument types |
| generic type | a type with type parameters: `struct pair[a, b]`, `enum result[n]` (since 0.16.0) |
| type parameter | the name between `[` and `]` in a definition; it stands for a type given at the use |
| monomorphized instance | the type or function generated for one combination of types (`pair[str,i64]`) |
| derivation | the compiler writes `==` and `<` field by field for a struct whose own functions for them are not written |
| tagged union | an enum whose members carry fields (`member(name type)`, since 0.15.0) |
| playground | running a small program on the website ([../playground.md](../playground.md)) |
