# العبارات

**القاعدة.** عبارة في كل سطر. الكتلة تبدأ بعد `:` بمسافة بادئة. **النطاق نطاق دالة**: `if` و`loop` لا تنشئ
نطاقاً ([../../semantics.md](../../semantics.md)).

| العبارة | الصيغة |
|---|---|
| إسناد | `x = value`، وبنوع `x i64 = value`، ومركّب `+=` `-=` `*=` `/=` `%=` |
| إهمال قيمة | `_ = value` (منذ 0.20.0: لأي قيمة، لا للأخطاء وحدها) |
| ثابت | `const limit = 10` (لا يُسند إليه بعد) |
| شرط | `if ...:` ثم `elif ...:` ثم `else:` |
| حلقة | `loop ...:` بشرط، و`loop:` بلا نهاية (منذ 0.20.0: `while` و`for` حُذفتا) |
| حلقة على عناصر | `loop z in range(from, to)` أو قائمة أو مصفوفة أو نص (رموزه) أو قاموس (مفاتيحه) أو شريحة |
| الخروج والتخطي | `stop`، `skip` |
| مطابقة | `match value:` ثم `case a:` أو `case a or b:` أو `case _:` |
| تأجيل | `closure sentence`: تُنفَّذ عند الخروج من الكتلة، بعكس الترتيب |
| بدء البرنامج | `func main():` — وخارج الدوال التعريفات وحدها (منذ 0.20.0: `global` حُذفت) |

```ميم
func count():
    closure print("second")
    print("first")

func main():
    total = 0
    loop z in range(1, 6):
        if z == 3:
            skip
        total += z
    match total:
        case 0:
            print("zero")
        case 12 or 13:
            print("sum = ", total)
        case _:
            print("else")
    loop key in {"b": 2, "a": 1}:
        print(key)
    count()
```

```الناتج
sum = 12
b
a
first
second
```


**المتغير يُقرأ** (منذ 0.20.0، البند 3): متغيرٌ يُسنَد إليه ولا يُقرأ أبداً **خطأ ترجمة** (`E0577`)، وفيه اقتراح
الاسم القريب (`totl` بدل `total`). ومن أراد قيمةً تُهمَل كتب `_ = value` صراحةً: القيمة تُحسب (فالنداء يعمل) ولا
تُسمَّى. والمستثنى من القاعدة: معاملات الدوال، ومتغير الحلقة، وحقول الهياكل، والثوابت، والاسم `_`، والمتغير الذي
يُقرأ في وحدة أخرى. و`:=` ليست من اللغة أصلاً: الإسناد `=` وحده.

```ميم
func cost(x i64) i64:
    _ = x * 2                  // قيمة مُهمَلة صراحةً
    return x + 1

func main():
    print(cost(1))
```

```الناتج
2
```

**القيود المعروفة.** `range(end)` و`range(start, end)` و`range(start, end, step)` لا تشمل النهاية، وهي
لرأس `loop` وحده. ولا حلقة بفهرس وعنصر معاً.

**أخطاء محتملة.**

```ميم
    print(1)

func main():
    if true
```

```خطأ
رمز الخروج: 2
--- stdout ---
--- stderr ---

[syntax error E0019] line 4:12 - the line ended abruptly: expected ':'
   4 |     if true
     |            ^
  hint: did you forget the ':' at the end of the condition line?
```

