---
tags:
  - pandas
  - Python for ML
---

# Transforming Data

!!! abstract "الدرس ده في 30 ثانية"
    - عمود جديد: `df["total"] = df["qty"] * df["price"]`. من غير loop.
    - `apply(axis=1)` = **آخر** حل. بطيء جداً.
    - `cut` = حدود إنت اللي بتحطها. `qcut` = أعداد متساوية.
    - `shift(1)` = القيمة اللي قبلها.
    - اكتب خطواتك **chain** واحد يتقرا من فوق لتحت.

## 1. أعمدة جديدة

```python
import pandas as pd

df = pd.DataFrame({"item": ["pen", "book", "bag"], "qty": [3, 1, 2], "price": [1.5, 12.0, 25.0]})

df["total"] = df["qty"] * df["price"]                         # vectorised column math
df = df.assign(
    vat=lambda d: d["total"] * 0.14,                           # callable sees the DataFrame
    total_with_vat=pd.col("total") * 1.14,                     # pandas 3 expression
)
df[["total", "vat"]].round(2).values.tolist()                 # -> [[4.5, 0.63], [12.0, 1.68], [50.0, 7.0]]
df["expensive"] = df["price"] > 10
df["expensive"].tolist()                                       # -> [False, True, True]
```

`assign` بيرجّع DataFrame جديد، وكل عمود يقدر يستخدم اللي قبله.

## 2. ابدأ بالسريع

| Need | Fastest option |
|---|---|
| Math between columns | Operators: `df["a"] * df["b"]` |
| Conditions | `np.where`, `np.select`, `Series.where`, `.clip` |
| Text | `.str` methods |
| Dates | `.dt` accessor |
| Value lookup | `Series.map(dict)` |
| Element-wise custom function | `Series.map(func)` |
| Row-wise logic across columns | `df.apply(func, axis=1)` — **slow**, last resort |
| Element-wise on whole DataFrame | `df.map(func)` |

```python
import pandas as pd

df = pd.DataFrame({"first": ["ana", "ben"], "last": ["ali", "omar"], "score": [81, 67]})

df["score"].map(lambda x: "pass" if x >= 70 else "fail").tolist()   # -> ['pass', 'fail']
df["first"].map({"ana": "A", "ben": "B"}).tolist()                  # -> ['A', 'B']
df.apply(lambda r: f"{r['first'].title()} {r['last'].title()}", axis=1).tolist()   # -> ['Ana Ali', 'Ben Omar']
(df["first"].str.title() + " " + df["last"].str.title()).tolist()   # -> ['Ana Ali', 'Ben Omar']   vectorised, faster
df[["score"]].map(lambda x: x * 2)["score"].tolist()                # -> [162, 134]
df["score"].apply(lambda x: x + 1).tolist()                         # -> [82, 68]
```

`applymap` اتشالت ← `df.map(f)`.

<div class="mld-quiz" data-answer="1">
<p class="q">عايز "عالي" لو price > 100 وإلا "عادي"، على 5 مليون صف.</p>
<button><code>df.apply(lambda r: ..., axis=1)</code></button>
<button><code>np.where(df["price"] &gt; 100, "عالي", "عادي")</code></button>
<button><code>for</code> مع <code>iterrows</code></button>
<p class="why">ممكن تفرق 100 مرة.</p>
</div>

## 3. ترتيب و rank

```python
import pandas as pd

df = pd.DataFrame({"name": ["Ana", "Ben", "Cy", "Dee"], "team": ["b", "a", "b", "a"], "score": [88, 92, 88, 75]})

df.sort_values("score", ascending=False)["name"].tolist()            # -> ['Ben', 'Ana', 'Cy', 'Dee']
df.sort_values(["team", "score"], ascending=[True, False])["name"].tolist()   # -> ['Ben', 'Dee', 'Ana', 'Cy']
df.sort_values("name", key=lambda s: s.str.len())["name"].tolist()   # -> ['Cy', 'Ana', 'Ben', 'Dee']
df.sort_index(ascending=False).index.tolist()                         # -> [3, 2, 1, 0]

df["score"].rank(ascending=False).tolist()                 # -> [2.5, 1.0, 2.5, 4.0]   ties averaged
df["score"].rank(ascending=False, method="dense").tolist() # -> [2.0, 1.0, 2.0, 3.0]
df["score"].rank(pct=True).round(2).tolist()               # -> [0.62, 1.0, 0.62, 0.25]
```

## 4. فئات

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 260" role="img" aria-label="cut versus qcut">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-hw" x="60" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="62" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="143" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="183" y="62" text-anchor="middle">17</text><rect class="vz-box vz-hw" x="226" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="266" y="62" text-anchor="middle">25</text><rect class="vz-box vz-hw" x="309" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="349" y="62" text-anchor="middle">42</text><rect class="vz-box vz-hw" x="392" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="432" y="62" text-anchor="middle">67</text><rect class="vz-box vz-hw" x="475" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="515" y="62" text-anchor="middle">90</text></g>
<g><text class="vz-sub" x="610" y="62" text-anchor="start">ages</text></g>
<g data-only="1"><rect x="55" y="32" width="170" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="65" y="50"></text></g>
<g data-only="1"><text class="vz-label" x="140" y="105" text-anchor="middle">child</text></g>
<g data-only="1"><rect x="221" y="32" width="170" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="231" y="50"></text></g>
<g data-only="1"><text class="vz-label" x="306" y="105" text-anchor="middle">adult</text></g>
<g data-only="1"><rect x="387" y="32" width="170" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="397" y="50"></text></g>
<g data-only="1"><text class="vz-label" x="472" y="105" text-anchor="middle">senior</text></g>
<g data-only="1"><text class="vz-label vz-mono" x="60" y="150" text-anchor="start">pd.cut(ages, [0, 17, 64, 120])</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="60" y="185" text-anchor="start">you choose the edges</text></g>
<g data-only="2"><rect x="55" y="32" width="253" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="65" y="50"></text></g>
<g data-only="2"><text class="vz-label" x="181" y="105" text-anchor="middle">low</text></g>
<g data-only="2"><rect x="304" y="32" width="253" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="314" y="50"></text></g>
<g data-only="2"><text class="vz-label" x="430" y="105" text-anchor="middle">high</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="60" y="150" text-anchor="start">pd.qcut(ages, q=2)</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="60" y="185" text-anchor="start">same number of rows in each</text></g>
</svg>
<ol class="mld-captions">
<li><b>cut</b>: الحدود ليها معنى عندك (طفل / بالغ / كبير).</li>
<li><b>qcut</b>: "أقل نص وأعلى نص". مفيد لتقسيم العملاء لشرايح متساوية.</li>
</ol>
</div>

```python
import pandas as pd

ages = pd.Series([5, 17, 25, 42, 67, 90])

pd.cut(ages, bins=[0, 17, 64, 120], labels=["child", "adult", "senior"]).tolist()
# -> ['child', 'child', 'adult', 'adult', 'senior', 'senior']
pd.cut(ages, bins=3).cat.categories.size     # -> 3             equal-width bins
pd.qcut(ages, q=2, labels=["low", "high"]).tolist()   # -> ['low', 'low', 'low', 'high', 'high', 'high']
```

## 5. حساب بالعرض

```python
import pandas as pd

df = pd.DataFrame({"q1": [10, 20], "q2": [30, 5], "q3": [20, 15]})

df.sum(axis=1).tolist()                    # -> [60, 40]      row totals
df.max(axis=1).tolist()                    # -> [30, 20]
df.idxmax(axis=1).tolist()                 # -> ['q2', 'q1']  column of the max
df.div(df.sum(axis=1), axis=0).round(2).values.tolist()   # -> [[0.17, 0.5, 0.33], [0.5, 0.12, 0.38]]
df.cumsum(axis=1)["q3"].tolist()           # -> [60, 40]
df.pct_change(axis=1)["q2"].round(2).tolist()   # -> [2.0, -0.75]
```

## 6. القيمة اللي قبلها

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 250" role="img" aria-label="shift moves values down one row">
<marker id="m062" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="60" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="62" text-anchor="middle">price</text><rect class="vz-box vz-app" x="60" y="77" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="99" text-anchor="middle">100</text><rect class="vz-box vz-app" x="60" y="114" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="136" text-anchor="middle">110</text><rect class="vz-box vz-app" x="60" y="151" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="173" text-anchor="middle">99</text><rect class="vz-box vz-app" x="60" y="188" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="210" text-anchor="middle">120</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="200" y="40" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="250" y="62" text-anchor="middle">shift(1)</text><rect class="vz-box vz-shell" x="200" y="77" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="250" y="99" text-anchor="middle">NaN</text><rect class="vz-box vz-shell" x="200" y="114" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="250" y="136" text-anchor="middle">100</text><rect class="vz-box vz-shell" x="200" y="151" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="250" y="173" text-anchor="middle">110</text><rect class="vz-box vz-shell" x="200" y="188" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="250" y="210" text-anchor="middle">99</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="143,96 197,130" marker-end="url(#m062)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="360" y="40" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="410" y="62" text-anchor="middle">diff()</text><rect class="vz-box vz-hw" x="360" y="77" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="410" y="99" text-anchor="middle">NaN</text><rect class="vz-box vz-hw" x="360" y="114" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="410" y="136" text-anchor="middle">10</text><rect class="vz-box vz-hw" x="360" y="151" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="410" y="173" text-anchor="middle">-11</text><rect class="vz-box vz-hw" x="360" y="188" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="410" y="210" text-anchor="middle">21</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="130" text-anchor="middle">price - shift(1)</text></g>
</svg>
<ol class="mld-captions">
<li>أسعار 4 أيام.</li>
<li><code>shift(1)</code>: كل صف شايف <b>إمبارح</b>. أول يوم مالوش إمبارح.</li>
<li>اطرحهم = التغيير اليومي.</li>
</ol>
</div>

```python
import pandas as pd

s = pd.Series([100, 110, 99, 120])
s.shift(1).tolist()                 # -> [nan, 100.0, 110.0, 99.0]   previous value
s.diff().tolist()                   # -> [nan, 10.0, -11.0, 21.0]
s.pct_change().round(3).tolist()    # -> [nan, 0.1, -0.1, 0.212]
s.cumsum().tolist()                 # -> [100, 210, 309, 429]
s.cummax().tolist()                 # -> [100, 110, 110, 120]
```

## 7. الـ chain

```python
import pandas as pd

def add_margin(df, rate):
    return df.assign(margin=df["revenue"] * rate)

raw = pd.DataFrame({
    "region": ["N", "S", "N", "E"],
    "revenue": [100, 80, 120, 60],
    "cost": [70, 50, 90, 55],
})

report = (
    raw
    .assign(profit=pd.col("revenue") - pd.col("cost"))
    .loc[pd.col("profit") > 10]
    .pipe(add_margin, rate=0.1)                 # call your own function in the chain
    .groupby("region", as_index=False)
    .agg(profit=("profit", "sum"), margin=("margin", "sum"))
    .sort_values("profit", ascending=False)
    .reset_index(drop=True)
)
report.to_dict("list")      # -> {'region': ['N', 'S'], 'profit': [60, 30], 'margin': [22.0, 8.0]}
```

اقراه بصوت: زوّد profit ← سيب اللي فوق 10 ← margin ← جمّع ← رتّب. كل سطر خطوة. عايز تـ debug؟ علّق على آخر سطر.

!!! tip "انسى `inplace=True`"
    Deprecated في 3.1 على methods كتير، وعمره ما كان بيوفر memory فعلاً. اكتب `df = df.drop(...)`.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>df.sort_values("price")</code> وبعدين <code>df.head()</code> لقيته مش مترتب.</p>
<button>bug</button>
<button>لازم <code>df = df.sort_values("price")</code></button>
<button>محتاج <code>reset_index</code></button>
<p class="why">كل الـ methods بترجّع جديد ومابتلمسش الأصل.</p>
</div>

## Exercises

??? question "1. نسبة كل منتج من إجمالي المبيعات."
    `df["share"] = df["sales"] / df["sales"].sum()`

??? question "2. قسّم العملاء 4 شرايح بالإنفاق: Q1 لـ Q4."
    `pd.qcut(df["spend"], 4, labels=["Q1", "Q2", "Q3", "Q4"])`

## Quick recap

- [x] عمليات أعمدة ← `np.where` ← `.str` / `.dt` ← `map` ← وآخر حاجة `apply`.
- [x] `cut` حدود، `qcut` أعداد.
- [x] `shift` `diff` `pct_change` `cumsum`.
- [x] chain مع `assign` و `pipe`.

## Resources

- [Essential basic functionality](https://pandas.pydata.org/docs/user_guide/basics.html)
