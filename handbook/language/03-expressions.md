# Expressions

**The rule.** Precedence from the weakest: `or`, `and`, `not`, comparisons, `|`, `^`, `&`, `<<` `>>`, `+` `-`, `*` `/` `%`, and then
the unary `-` `~`. All group from the left. `not` comes after a comparison, so `not a == b` is `not (a == b)` (since 0.22.0, in place of `!`). Comparisons do not chain. `and` and `or` stop at the first value that decides. The table and its details are in
[../../semantics.md](../../semantics.md).

- `/` between two integers cuts toward zero, and `%` takes the sign of the dividend. Dividing by zero is a runtime error.
- `+` between two texts joins them; a text with anything else is a compile error: `"x = " + str(3)`, or `print("x =", 3)`, which puts a space between two values.
- `==` and `!=` work on integers, fractions, texts, characters, booleans and pointers; `<` on texts goes by code point. **Comparing
  lists, arrays and maps directly is a compile error** (`E0147`): compare their items. **For a struct `==` and `<` are derived**
  field by field with no declaration (since 0.20.0, [14-generics.md](14-generics.md)), and for a tagged union `==` alone.
- Bitwise operations are for integers only (`i64` and its siblings, and `u8`..`u64`), and they always wrap.
- Indexing `q[i]` starts at 0; outside the bounds is a runtime error. `map[key]` for a missing key is a runtime error (check with `contains`).

```meem
func main():
    print(2 + 3 * 4, -7 / 2, -7 % 2, 1 / 2.0)
    print("a" + "b", "b" > "a", 6 & 3, 1 << 4, not 1 > 2)
    q = {"a": 1}
    print(contains(q, "b") or q["a"] == 1)
```

```output
14 -3 -1 0.5
ab true 2 16 true
true
```



**An expression over several lines** (since 0.11.0). While a bracket `(`, `[` or `{` is open, the end of a line does not end the
statement if the next line continues it: it is indented deeper than the line that opened the bracket, or starts with a closing
bracket. How deep it is indented has no other meaning, and a comment at the end of a line is fine. A line that does not continue
an open bracket means a forgotten bracket, and it is reported on its own line. A list and a map take a last comma before the
closing bracket. A bracket that is still open at the end of the file is an error at its position (`E0434`).

```meem
func main():
    prices = {
        "bread": 2,      // in riyals
        "dates": 30,
    }
    print(prices["bread"] + prices["dates"], "riyals")
```

```output
32 riyals
```

**Known limits.** There is no power operator (`math.pow`) and no conditional expression. `1 < x < 3` is a compile error.
Containers are not compared directly.
**Texts are ordered by code point** (`<` and `sort`), not alphabetically: letters follow the Unicode table, so Latin capitals
come before small letters, and accented or non-Latin letters are not where a dictionary puts them. This is a known limit
before 1.0; for another order use `sort_by` with your own comparison.

**Likely errors.**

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
  hint: convert the value explicitly so both sides are strings: "the number " + str(5)   or separate the values with a comma inside print: print("the number", 5)
```


```meem
func main():
    q = [1, 2]
    print(q[5])
```

```error
exit code: 3
--- stdout ---
--- stderr ---
[runtime error E0321] line 3:12 - the index 5 is out of bounds (the size is 2)
      print(q[5])
```

