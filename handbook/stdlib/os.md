# The module `os`

**Generated** from the doc comments in `stdlib/os.me` (`meem --list-module os --json`). It is imported with
`import os`, and its functions are called `os.fn(...)`. A longer explanation is in [../../stdlib.md](../../stdlib.md).

## `args`

`func args(a allocator) list[str]`

The command-line arguments given to the program, without the program's name. An empty list when
nothing was given.
The strings are views over the arguments themselves (not copied, not freed); the list comes from
the allocator `a` if passed, otherwise from the default.
In a direct run they are what follows "--":  meem run program.me -- a b   and in a built file:
./program a b
An argument that is not UTF-8 text ends the program with a runtime error (since 0.22.1: a str
always is UTF-8).

The last allocator is optional: if it is left out, the default one is used.

```meem
import os

func main():
    print(len(os.args()))
```

```output
0
```

## `env`

`func env(name str) str?`

The value of an environment variable, or nil when it is not defined. A variable defined with an
empty value gives an empty string, not nil.
The string is a view over the process's own environment (not copied, not freed). A value that is
not UTF-8 text ends the program with a runtime error (since 0.22.1).

```meem
import os

func main():
    print(os.env("NO_SUCH_VARIABLE_AT_ALL") == nil)
```

```output
true
```

## `exit`

`func exit(code i64)`

Ends the program at once with the given exit code (0 is success). The code is between 0 and 255;
anything else is a runtime error.
Everything printed before it is written out. A --debug-mem report is not printed after such an end.
usage: os.exit(2)

```meem
import os

func main():
    print("before exiting")
    os.exit(4)
    print("not printed")
```

```error
exit code: 4
--- stdout ---
before exiting
--- stderr ---
```

## `time`

`func time() f64`

The time now: the seconds since the start of 1970 (UTC) with their fraction. A wall clock: it may
be adjusted and jump, so to measure a duration use monotonic.

```meem
import os

func main():
    print(os.time() > 1700000000.0)
```

```output
true
```

## `monotonic`

`func monotonic() f64`

A steady clock in seconds for measuring durations: it never goes backwards and is not affected by
adjusting the system clock. Its value alone means nothing; the meaning is in the difference
between two readings:  start = monotonic()  then  monotonic() - start

```meem
import os

func main():
    print(os.monotonic() >= 0.0)
```

```output
true
```

## `now`

`func now() DateTime`

The date now in the machine's local time (the zone from the TZ environment variable, otherwise
from the system setting). The Gregorian calendar.

```meem
import os

func main():
    print(os.now().year >= 2026)
```

```output
true
```

## `format_date`

`func format_date(d DateTime, a allocator) str`

The date as text in local ISO 8601 with no time zone: year-month-day then T and
hour:minute:second, two digits for every part after the year (since 0.8.0). The text comes from
the allocator `a` if passed, otherwise from the default.

The last allocator is optional: if it is left out, the default one is used.

```meem
import os

func main():
    print(os.format_date(os.DateTime(2026, 3, 7, 9, 5, 0)))
```

```output
2026-03-07T09:05:00
```

## `sleep`

`func sleep(milliseconds i64)`

Waits for a duration in milliseconds and then the program carries on (since 0.8.0). 0 does not
wait; a negative duration is a runtime error. A signal that interrupts the wait does not shorten
it: what is left of it is waited out.
usage: os.sleep(250)

```meem
import os

func main():
    start = os.monotonic()
    os.sleep(50)
    print(os.monotonic() - start >= 0.05)
```

```output
true
```

## `last_error`

`func last_error() error`

The standard error matching the last error from a C function (errno), with the system's number
and its description (read with errno(e)), since 0.14.0:
NotFound, PermissionDenied, AlreadyExists, NotAFile, NotADirectory, OutOfMemory, and anything
else is SystemFailure. Call it right after an `extern` function failed, before any print or
allocation (either may overwrite errno).
usage: f = fopen(path, "r")  then  if f == nil: return os.last_error() with "fopen ", path

## `DateTime` (struct)

`year i64`, `month i64`, `day i64`, `hour i64`, `minute i64`, `second i64`

The local date and time in parts: the year (2026), the month (1 to 12), the day (1 to 31), the
hour (0 to 23), the minute (0 to 59), and the second (0 to 60, sixty for a leap second).

```meem
import os

func main():
    tt = os.now()
    print(tt.month >= 1 and tt.month <= 12, tt.day >= 1 and tt.day <= 31, tt.hour < 24, tt.minute < 60)
```

```output
true true true true
```
