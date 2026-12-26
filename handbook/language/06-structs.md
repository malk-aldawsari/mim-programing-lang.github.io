# الهياكل

**القاعدة.** `struct name:` ثم حقل في كل سطر: `الاسم النوع` أو `name type = value_default` (ذوات القيم الافتراضية في
الآخر). الإنشاء `name(values baltrtyb)` أو بالأسماء `name(field = value)`. الهيكل **بالقيمة**: الإسناد والتمرير ينسخانه.
والحقل `x.field` يُقرأ ويُسند إليه. `cstruct` هيكل بتخطيط C ([10-ffi.md](10-ffi.md)).

```ميم
struct point:
    x i64
    y i64 = 0

func main():
    a = point(3, 4)
    b = a
    b.x = 10
    c = point(y = 7, x = 1)
    print(a, " ", b.x, " ", c, " ", point(5))
```

```الناتج
point { x: 3, y: 4 } 10 point { x: 1, y: 7 } point { x: 5, y: 0 }
```


**الهياكل المعمَّمة** (`struct pair[a, b]:`) و**اشتقاق `==` و`<`** لكل هيكل (منذ 0.20.0، بلا أي إعلان) في
[14-generics.md](14-generics.md).

**القيود المعروفة.** لا دوال داخل الهيكل (اكتب دوالاً تأخذه معاملاً؛ ودوال السمة دوال عادية). هيكل يحوي نفسه بالقيمة خطأ؛ عبر `pointer[...]` أو
`list[...]` يصح. الحقل بلا نوع خطأ ترجمة (منذ 0.8.0؛ و`--fix` يكتب نوعه).

**أخطاء محتملة.**

```ميم
struct point:
    x i64

func main():
    a = point(1, 2)
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[semantic error E0425] line 5:9 - the struct 'point' has only 1 field, got 2 values
   5 |     a = point(1, 2)
     |         ^~~~~
  hint: the fields: x
```

