# What a Meem program can do on your machine

**The rule.** A Meem program runs **with all the permissions of whoever runs it, and no isolation**, like any program. Do not run
a program from a source you do not trust. (The full record is in [../../v1-readiness.md](../../v1-readiness.md), section 5.)

| Ability | Through | What forbids it today |
|---|---|---|
| reading, writing and deleting files, creating and listing directories | `fs` | `--no-system` (since 0.7.0) |
| reading environment variables and arguments | `os` | `--no-system` (since 0.7.0) |
| any C function in any library (network, running commands...) | `extern` | `--no-ffi` (for a user program) |
| corrupting memory, and undefined behaviour | `danger`, `unchecked` | `--no-unsafe` |
| using the processor and memory without limit | a loop | only the operating system's limits |
| writing control codes to the terminal | `print` | nothing |

`--no-ffi` and `--no-unsafe` forbid with a compile error, before anything runs:

```meem
func main():
    danger:
        _ = alloc_raw(i64, 1)
```

```output
```


The example above works without the two options and prints nothing. With `--no-unsafe` the compiler refuses it with exit code 2:

```
[semantic error E0415] line 2:5 - a 'danger' region is refused by the --no-unsafe option
```

An `extern` declaration with `--no-ffi`:

```
[semantic error E0183] line 1:1 - an 'extern' declaration is refused by the --no-ffi option
```

`import fs` or `import os` with `--no-system`, in the main file or in one it imports:

```
[semantic error E0170] myprogram.me:1:1 - the module 'fs' is refused by the --no-system option
```

**Known limits.** The three options are for the user program, not for the standard library. Nothing in the compiler limits the
processor or memory: the playground limits them with a container ([../../playground.md](../../playground.md)).

## In the playground

The playground runs the program on a server with the real compiler, in a new container for each run. The limits are final, and
the whole contract of its interface is in [../../playground-api.md](../../playground-api.md):

| Limit | Value |
|---|---|
| compiler options | `--no-unsafe --no-ffi --no-system --debug-mem`, always |
| modules | only `math` and `random` (`--no-system` refuses `fs` and `os` with a compile error); a program of one file |
| time | 5 seconds of processor time, and 8 seconds of wall time from the container's start (starting it and compiling take about half a second) |
| output | 64 KB for each of stdout and stderr; there it is cut and the program is stopped |
| memory | 512 MB with no swap |
| processes | 64 |
| network | none |
| source size | 64 KB (anything bigger is refused) |
| request body | 96 KB (anything bigger is 413) |
| rate for each address | 5 runs in a row, then 20 a minute (429) |
| concurrency and queue | shared by the whole service (2 and 8 by default; 4 and 16 on the server); anything more is 503 |

No input (stdin is closed), no arguments and no environment variables. **Status:** the service is finished and tested, and is not deployed yet.
