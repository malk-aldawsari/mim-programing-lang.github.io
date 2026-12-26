# الأخطاء الشائعة: السبب والإصلاح

لكل خطأ مثال يسببه (الناتج كما يطبعه المجمّع، برمز خروجه) ومثال يصلحه؛ كلاهما يُشغَّل في `tests/test_docs.py`.
الفهرس الكامل لكل رسالة في [catalog.md](catalog.md). رمز 2: خطأ ترجمة لم يُنفَّذ معه شيء؛ رمز 3: خطأ تشغيل،
ويبقى ما طُبع قبله.

## نص مع عدد بـ`+`

**يسببه:**

```ميم
func main():
    print("age " + 30)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0226] line 2:18 - cannot add 'str' and 'i64' with '+': the two types differ and there is no automatic conversion
   2 |     print("age " + 30)
     |                  ^
  hint: convert the value explicitly so both sides are strings: "the number " + str(5)   or separate the values with a comma inside print: print("the number ", 5)
```


**يصلحه:**

```ميم
func main():
    print("age " + str(30))
    print("age ", 30)
```

```الناتج
age 30
age 30
```


## نسيان `:` بعد الشرط

**يسببه:**

```ميم
    print(x)

func main():
    x = 3
    if x > 2
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[syntax error E0019] line 5:13 - the line ended abruptly: expected ':'
   5 |     if x > 2
     |             ^
  hint: did you forget the ':' at the end of the condition line?
```


**يصلحه:**

```ميم
func main():
    x = 3
    if x > 2:
        print(x)
```

```الناتج
3
```


## مسافة بادئة لا تطابق

**يسببه:**

```ميم
func main():
    if true:
        print(1)
      print(2)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[lexical error E0006] line 4:1 - the indentation (6) does not match any earlier level
   4 |       print(2)
     | ^~~~~~
  hint: to come back to an earlier block use exactly the same number of spaces it has (the levels open now: 8 or 4 or 0).
```


**يصلحه:**

```ميم
func main():
    if true:
        print(1)
        print(2)
```

```الناتج
1
2
```


## متغير غير معرَّف (أو خطأ إملائي)

**يسببه:**

```ميم
func main():
    counter = 1
    print(counter)
    print(count_)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0138] line 4:11 - the variable 'count_' is not defined in this scope
   4 |     print(count_)
     |           ^~~~~~
  hint: did you mean 'counter'?
```


**يصلحه:**

```ميم
func main():
    counter = 1
    print(counter)
```

```الناتج
1
```


## تغيير نوع المتغير

**يسببه:**

```ميم
func main():
    x = 1
    x = "one"
    print(x)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0408] line 3:5 - cannot assign a value of type 'str' to the variable 'x' of type 'i64'
   3 |     x = "one"
     |     ^
  hint: strings are not turned into numbers on their own.
```


**يصلحه:**

```ميم
func main():
    x = 1
    describe = "one"
    print(x, " ", describe)
```

```الناتج
1 one
```


## ثابت يستدعي دالةً قبل تعريفها

منذ 0.20.0 تُحلَّل جمل `main` بعد التعريفات كلها، فتنادي أي دالة في الملف. أما الثابت في المستوى الأعلى فيُحسب
في موضعه، فلا يرى دالةً تُعرَّف بعده.

**يسببه:**

```ميم
const four = twice(2)

func twice(x i64) i64:
    return x * 2

func main():
    print(four)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0125] line 1:14 - the function or struct 'twice' is not defined
   1 | const four = twice(2)
     |              ^~~~~
  hint: did you mean 'slice'?
```



**يصلحه:**

```ميم
func twice(x i64) i64:
    return x * 2

const four = twice(2)

func main():
    print(four)
```

```الناتج
4
```


## فهرس خارج القائمة

**يسببه:**

```ميم
func main():
    q = [1, 2, 3]
    print(q[3])
```

```خطأ
رمز الخروج: 3
--- stdout ---
--- stderr ---
[runtime error E0321] line 3:12 - the index 3 is out of bounds (the size is 3)
      print(q[3])
```


**يصلحه:**

```ميم
func main():
    q = [1, 2, 3]
    print(q[len(q) - 1])
```

```الناتج
3
```


## مفتاح غائب من القاموس

**يسببه:**

```ميم
func main():
    z = {"Sarah": 30}
    print(z["Alice"])
```

```خطأ
رمز الخروج: 3
--- stdout ---
--- stderr ---
[runtime error E0337] line 3:12 - the key 'Alice' is not in the map
      print(z["Alice"])
```


**يصلحه:**

```ميم
func main():
    z = {"Sarah": 30}
    if contains(z, "Alice"):
        print(z["Alice"])
    else:
        print("no age for Alice")
```

```الناتج
no age for Alice
```


## القسمة على صفر

**يسببه:**

```ميم
func main():
    b = 0
    print(10 / b)
```

```خطأ
رمز الخروج: 3
--- stdout ---
--- stderr ---
[runtime error E0403] line 3:14 - division by zero
      print(10 / b)
```


**يصلحه:**

```ميم
func main():
    b = 0
    if b != 0:
        print(10 / b)
    else:
        print("no division by zero")
```

```الناتج
no division by zero
```


## كسر في متغير عدد صحيح

**يسببه:**

```ميم
func main():
    x i64 = 2.5
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0463] line 2:13 - the fraction literal 2.5 where an integer 'i64' is expected
   2 |     x i64 = 2.5
     |             ^
  hint: write an integer, or convert with a rounding: math.round(...)
```


**يصلحه:**

```ميم
import math

func main():
    x i64 = math.trunc(2.5)
    k f64 = 2.5
    print(x, " ", k)
```

```الناتج
2 2.5
```


## تحويل نص إلى عدد بلا معالجة الفشل

`parse(str, i64)` ترجع قيمة وخطأً: النص قد لا يكون عدداً، فيُفحص الخطأ في موضعه.

**يسببه:**

```ميم
func main():
    print(parse("three", i64) + 1)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0399] line 2:11 - 'parse(...)' returns a value and an error: take them both
   2 |     print(parse("three", i64) + 1)
     |           ^~~~~
  hint: write  value, err = parse(...)  and then  if err != nil:  (or  match err), or drop the error on purpose with  value, _ = parse(...)
```


**يصلحه:**

```ميم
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

```الناتج
1
3
```


## نتيجة دالة قد تفشل مهملة

**يسببه:**

```ميم
import fs

func main():
    fs.write_file("out.txt", "line\n")
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0397] example.me:4:8 - the result of 'fs.write_file(...)' may be an error and is dropped
   4 |     fs.write_file("out.txt", "line\n")
     |        ^~~~~~~~~~~~~
  hint: write  err = fs.write_file(...)  and then  if err != nil:  (or  match err), or drop the error on purpose with  _ = fs.write_file(...)
```


**يصلحه:**

```ميم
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

```الناتج
line
a second line

```


## `try` في دالة لا ترجع خطأ

**يسببه:**

```ميم
func aqra_count(n str) i64:
    value, err = parse(n, i64)
    if err != nil:
        return err
    return value, nil

func main():
    print(aqra_count("5"))
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0246] line 4:16 - the returned value's type 'error' does not match the declared return type 'i64' of the function 'aqra_count'
   4 |         return err
     |                ^
```


**يصلحه:**

```ميم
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

```الناتج
5 -1
```


## دالة لا ترجع في كل مسار

**يسببه:**

```ميم
func sign_text(x i64) str:
    if x > 0:
        return "positive"

func main():
    print(sign_text(-1))
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0266] line 1:1 - the function 'sign_text' may end without returning a value
   1 | func sign_text(x i64) str:
     | ^~~~~~~~~
  hint: add 'return value' at the end of the function and on every path through the conditions.
```


**يصلحه:**

```ميم
func sign_text(x i64) str:
    if x > 0:
        return "positive"
    return "not positive"

func main():
    print(sign_text(-1))
```

```الناتج
not positive
```


## مقارنة القوائم مباشرة

**يسببه:**

```ميم
func main():
    print([1, 2] == [1, 2])
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0147] line 2:18 - comparing lists, arrays, maps and structs directly is not supported
   2 |     print([1, 2] == [1, 2])
     |                  ^~
  hint: compare the items one by one (like a[0] == b[0]). the comparison of a struct is derived, and of a list, an array or a map it is not.
```


**يصلحه:**

```ميم
func main():
    a = [1, 2]
    b = [1, 2]
    mtsawytan = len(a) == len(b)
    loop f in range(0, len(a)):
        if a[f] != b[f]:
            mtsawytan = false
    print(mtsawytan)
```

```الناتج
true
```


## تحرير مرتين

**يسببه:**

```ميم
func main():
    m = new(1)
    free(m)
    free(m)
```

```خطأ
رمز الخروج: 3
--- stdout ---
--- stderr ---
[runtime error E0349] line 4:5 - freeing a pointer whose value is nil (was it freed before?)
      free(m)
```


**يصلحه:**

```ميم
func main():
    m = new(1)
    free(m)
    print(m == nil)
```

```الناتج
true
```


## عملية خطرة خارج `danger`

**يسببه:**

```ميم
func main():
    m = alloc_raw(i64, 2)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0414] line 2:9 - 'alloc_raw' is only written inside a 'danger' region
   2 |     m = alloc_raw(i64, 2)
     |         ^~~~~~~~~
  hint: put it in a  danger:  block, or in a function defined with  danger func ...
```


**يصلحه:**

```ميم
func main():
    sh = alloc(i64, 2)
    sh[1] = 5
    print(sh)
    free(sh)
```

```الناتج
[0, 5]
```

