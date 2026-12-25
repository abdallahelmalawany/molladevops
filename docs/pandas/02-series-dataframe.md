---
tags:
  - pandas
  - Python for ML
---

# Series, DataFrame & dtypes

!!! abstract "الدرس ده في 30 ثانية"
    - أول 4 أوامر مع أي داتا: **`shape` · `info()` · `describe()` · `isna().sum()`**.
    - الحساب بين حاجتين بيمشي على **الـ label مش الترتيب**. مفيش مقابل = NaN.
    - عمود أرقام طلع `str`؟ فيه نص مستخبي. `pd.to_numeric(..., errors="coerce")`.
    - اكتب `df["col"]` مش `df.col`.

## 1. Series

```python
import pandas as pd
import numpy as np

s = pd.Series([10, 20, 30])                       # default RangeIndex 0..n-1
s.index                                           # -> RangeIndex(start=0, stop=3, step=1)
s.dtype                                           # -> dtype('int64')

prices = pd.Series({"apple": 1.2, "pear": 0.8, "kiwi": 2.5}, name="price")
prices["pear"]                                    # -> np.float64(0.8)
prices.index.tolist()                             # -> ['apple', 'pear', 'kiwi']

pd.Series(5, index=["a", "b"]).tolist()           # -> [5, 5]   scalar broadcast
pd.Series(np.arange(3), index=list("xyz")).to_dict()   # -> {'x': 0, 'y': 1, 'z': 2}
```

### المحاذاة بالأسماء

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="Series align on labels, not positions">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><text class="vz-sub" x="90" y="40" text-anchor="middle">a</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="55" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="77" text-anchor="middle">x</text><rect class="vz-box vz-app" x="93" y="55" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="77" text-anchor="middle">1</text><rect class="vz-box vz-app" x="40" y="92" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="114" text-anchor="middle">y</text><rect class="vz-box vz-app" x="93" y="92" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="114" text-anchor="middle">2</text><rect class="vz-box vz-app" x="40" y="129" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="151" text-anchor="middle">z</text><rect class="vz-box vz-app" x="93" y="129" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="151" text-anchor="middle">3</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="260" y="40" text-anchor="middle">b</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="210" y="55" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="235" y="77" text-anchor="middle">y</text><rect class="vz-box vz-shell" x="263" y="55" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="288" y="77" text-anchor="middle">10</text><rect class="vz-box vz-shell" x="210" y="92" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="235" y="114" text-anchor="middle">z</text><rect class="vz-box vz-shell" x="263" y="92" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="288" y="114" text-anchor="middle">20</text><rect class="vz-box vz-shell" x="210" y="129" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="235" y="151" text-anchor="middle">w</text><rect class="vz-box vz-shell" x="263" y="129" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="288" y="151" text-anchor="middle">30</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="520" y="40" text-anchor="middle">a + b</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="450" y="55" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="485" y="77" text-anchor="middle">w</text><rect class="vz-box vz-kernel" x="523" y="55" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="558" y="77" text-anchor="middle">NaN</text><rect class="vz-box vz-kernel" x="450" y="92" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="485" y="114" text-anchor="middle">x</text><rect class="vz-box vz-kernel" x="523" y="92" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="558" y="114" text-anchor="middle">NaN</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="250" y="215" text-anchor="middle">w and x exist on one side only</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="450" y="129" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="485" y="151" text-anchor="middle">y</text><rect class="vz-box vz-app" x="523" y="129" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="558" y="151" text-anchor="middle">12</text><rect class="vz-box vz-app" x="450" y="166" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="485" y="188" text-anchor="middle">z</text><rect class="vz-box vz-app" x="523" y="166" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="558" y="188" text-anchor="middle">23</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="250" y="215" text-anchor="middle">y: 2 + 10,  z: 3 + 20</text></g>
</svg>
<ol class="mld-captions">
<li><code>a</code> فيها x y z، و <code>b</code> فيها y z w.</li>
<li>w و x موجودين في ناحية واحدة ← <b>NaN</b>.</li>
<li>y مع y، و z مع z. الترتيب مالوش علاقة.</li>
</ol>
</div>

```python
import pandas as pd

a = pd.Series([1, 2, 3], index=["x", "y", "z"])
b = pd.Series([10, 20, 30], index=["y", "z", "w"])
(a + b).to_dict()       # -> {'w': nan, 'x': nan, 'y': 12.0, 'z': 23.0}
a.add(b, fill_value=0).to_dict()   # -> {'w': 30.0, 'x': 1.0, 'y': 12.0, 'z': 23.0}
```

ده بيحميك (مابتجمعش مرتب أحمد على منى)، بس بيفاجئك بـ NaN لو الـ index مختلف.

## 2. DataFrame

```python
import pandas as pd
import numpy as np

# From a dict of columns (most common)
df = pd.DataFrame({
    "name": ["Ana", "Ben", "Cy", "Dee"],
    "age": [25, 32, 41, 29],
    "salary": [3200.0, 4100.0, np.nan, 3900.0],
    "team": ["ops", "ml", "ops", "ml"],
})

# From a list of dicts (rows), e.g. JSON records
rows = [{"id": 1, "ok": True}, {"id": 2, "ok": False}]
pd.DataFrame(rows).shape                          # -> (2, 2)

# From a NumPy array
arr = np.arange(6).reshape(3, 2)
pd.DataFrame(arr, columns=["a", "b"], index=["r1", "r2", "r3"]).loc["r2", "b"]   # -> np.int64(3)

# From a list of lists
pd.DataFrame([[1, "x"], [2, "y"]], columns=["n", "c"]).columns.tolist()   # -> ['n', 'c']
```

## 3. اتعرف على الداتا

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({
    "name": ["Ana", "Ben", "Cy", "Dee"],
    "age": [25, 32, 41, 29],
    "salary": [3200.0, 4100.0, np.nan, 3900.0],
    "team": ["ops", "ml", "ops", "ml"],
})

df.shape                 # -> (4, 4)
len(df)                  # -> 4
df.columns.tolist()      # -> ['name', 'age', 'salary', 'team']
df.index                 # -> RangeIndex(start=0, stop=4, step=1)
df.head(2)               # first n rows (default 5); df.tail(2) for last rows
df.sample(2, random_state=0)   # random rows
df.info()                # dtypes, non-null counts, memory
df.describe()            # count/mean/std/min/quartiles/max for numeric columns
df.describe(include="all")     # also text columns (count/unique/top/freq)
df.dtypes.astype(str).to_dict()
# -> {'name': 'str', 'age': 'int64', 'salary': 'float64', 'team': 'str'}
df["team"].value_counts().to_dict()   # -> {'ops': 2, 'ml': 2}
df["team"].nunique()     # -> 2
df.isna().sum().to_dict()   # -> {'name': 0, 'age': 0, 'salary': 1, 'team': 0}
df.memory_usage(deep=True).sum() > 0   # -> np.True_
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>df.info()</code> بتقول: 1000 entries، و <code>age 812 non-null</code>. يعني؟</p>
<button>812 صف في الجدول</button>
<button>188 قيمة age ناقصة</button>
<button>age فيه 812 قيمة مختلفة</button>
<p class="why">1000 − 812. ده أسرع طريق تشوف الناقص.</p>
</div>

## 4. الـ dtypes

| Kind | dtype | Notes |
|---|---|---|
| Integers | `int64`, `int32`, … | NumPy; **no missing values** |
| Nullable integers | `Int64`, `Int32`, … (capital I) | Allow `pd.NA` |
| Floats | `float64`, `float32` / `Float64` | `NaN` for missing |
| Booleans | `bool` / nullable `boolean` | |
| Text | **`str`** (default in pandas 3) | Arrow-backed if PyArrow installed; missing = `NaN` |
| Categorical | `category` | Few distinct values → big memory savings |
| Datetimes | `datetime64[us]`, `datetime64[ns, UTC]` | Default resolution **microseconds** in pandas 3 |
| Timedeltas | `timedelta64[us]` | Durations |
| Periods / intervals | `period[M]`, `interval` | |
| Arrow types | `int64[pyarrow]`, `string[pyarrow]`, … | Full Arrow type system |
| Mixed / Python objects | `object` | Slowest — avoid when possible |

```python
import pandas as pd

pd.Series(["a", "b"]).dtype                     # -> <StringDtype(na_value=nan)>
str(pd.Series(["a", "b"]).dtype)                # -> 'str'
pd.Series([1, None]).dtype                      # -> dtype('float64')   int + missing -> float
pd.Series([1, None], dtype="Int64").tolist()    # -> [1, <NA>]
pd.Series([True, None], dtype="boolean").isna().tolist()   # -> [False, True]
pd.Series(["low", "high", "low"], dtype="category").cat.categories.tolist()   # -> ['high', 'low']
pd.to_datetime(pd.Series(["2026-01-01"])).dtype # -> dtype('<M8[us]')
```

!!! warning "integers بقت كسور فجأة؟"
    `int64` مابيشيلش NaN. قيمة واحدة ناقصة ← العمود كله `float64`. الـ IDs بقت `101.0`؟ استخدم **`Int64`** (I كبيرة).

### التحويل

```python
import pandas as pd

df = pd.DataFrame({"qty": ["1", "2", "x"], "price": ["1.5", "2.0", "3.25"], "flag": [1, 0, 1]})

df["price"] = df["price"].astype("float64")
df["qty"] = pd.to_numeric(df["qty"], errors="coerce")    # invalid -> NaN
df["flag"] = df["flag"].astype(bool)
df.dtypes.astype(str).to_dict()   # -> {'qty': 'float64', 'price': 'float64', 'flag': 'bool'}

df2 = df.convert_dtypes()         # best nullable dtypes (Int64, Float64, boolean, string)
str(df2["qty"].dtype)             # -> 'Int64'

df.astype({"price": "float32"}).dtypes["price"]   # -> dtype('float32')
```

`errors="coerce"`: اللي مش رقم يبقى NaN بدل ما الكود يقع. وبعدها **عدّ** كام واحد بقى NaN.

## 5. الـ index

```python
import pandas as pd

df = pd.DataFrame({"id": [101, 102, 103], "score": [88, 92, 75]})

df_i = df.set_index("id")             # column -> index (returns new DataFrame)
df_i.loc[102, "score"]                # -> np.int64(92)
df_i.index.name                       # -> 'id'
df_i.reset_index().columns.tolist()   # -> ['id', 'score']   index -> column
df_i.index.is_unique                  # -> True
df.set_index("id").sort_index(ascending=False).index.tolist()   # -> [103, 102, 101]
```

الـ index زي الـ primary key. وممكن يبقى كذا مستوى ([MultiIndex](07-groupby.md#multiindex-results)).

## 6. `df["col"]` ولا `df.col`؟

```python
import pandas as pd

df = pd.DataFrame({"age": [25, 32], "first name": ["Ana", "Ben"]})
df.age.tolist()                 # -> [25, 32]   attribute access works for simple names...
df["first name"].tolist()       # -> ['Ana', 'Ben']   ...but brackets always work
```

`df.count` أو `df.size`؟ هتجيب الـ method مش العمود. الأقواس دايماً آمنة.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>df.new = 5</code> زوّدت عمود اسمه new؟</p>
<button>أيوه</button>
<button>لأ، ده attribute على الـ object</button>
<p class="why">أعمدة جديدة لازم <code>df["new"] = 5</code>.</p>
</div>

## Exercises

??? question "1. عمود price فيه '1,200' و 'free'. خليه أرقام."
    ```python
    import pandas as pd
    s = pd.Series(["1,200", "free", "50"])
    pd.to_numeric(s.str.replace(",", ""), errors="coerce").tolist()   # -> [1200.0, nan, 50.0]
    ```

??? question "2. إيه أكتر 3 مدن متكررة ونسبتهم؟"
    `df["city"].value_counts(normalize=True).head(3)`

## Quick recap

- [x] الحساب بالـ labels.
- [x] shape, info, describe, isna().sum(), value_counts.
- [x] `str` · `Int64` · `category` · `datetime64[us]`.
- [x] `df["col"]` دايماً.

## Resources

- [Intro to data structures](https://pandas.pydata.org/docs/user_guide/dsintro.html) · [dtypes](https://pandas.pydata.org/docs/user_guide/basics.html#dtypes)
