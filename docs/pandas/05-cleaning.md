---
tags:
  - pandas
  - Python for ML
---

# Cleaning Data

!!! abstract "الدرس ده في 30 ثانية"
    - الترتيب: **شوف ← أنواع ← ناقص ← مكرر ← نصوص ← اتأكد**.
    - ناقص؟ اسأل **ليه** ناقص قبل ما تملا أو تمسح.
    - `fillna` بالـ median للأرقام، و `ffill` للوقت.
    - `map` بيخلي اللي مش موجود NaN، و `replace` بيسيبه.
    - لمّ التنضيف كله في **function واحدة**.

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 220" role="img" aria-label="The cleaning pipeline">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="20" y="70" width="120" height="70" rx="3"/><text class="vz-label" x="80" y="101.5" text-anchor="middle">raw</text><text class="vz-sub" x="80" y="119.5" text-anchor="middle">messy</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="170" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="225" y="101.5" text-anchor="middle">types</text><text class="vz-sub" x="225" y="119.5" text-anchor="middle">to_numeric</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="140,105 167,105" marker-end="url(#m051)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="310" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="365" y="101.5" text-anchor="middle">missing</text><text class="vz-sub" x="365" y="119.5" text-anchor="middle">fillna</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="280,105 307,105" marker-end="url(#m051)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="450" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="505" y="101.5" text-anchor="middle">duplicates</text><text class="vz-sub" x="505" y="119.5" text-anchor="middle">drop</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="420,105 447,105" marker-end="url(#m051)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="590" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="645" y="101.5" text-anchor="middle">clean</text><text class="vz-sub" x="645" y="119.5" text-anchor="middle">+ checks</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="560,105 587,105" marker-end="url(#m051)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="185" text-anchor="middle">count the rows after every step</text></g>
</svg>
<ol class="mld-captions">
<li>داتا خام.</li>
<li>الأنواع الأول: "12" لازم تبقى 12.</li>
<li>الناقص.</li>
<li>المكرر.</li>
<li>وفي الآخر اتأكد. وعدّ الصفوف بعد كل خطوة علشان ماتضيعش نص الداتا وإنت مش واخد بالك.</li>
</ol>
</div>

## 1. الناقص

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({
    "city": ["Cairo", None, "Giza", "Cairo"],
    "temp": [31.0, np.nan, 29.5, np.nan],
    "rain": [0, 1, np.nan, 0],
})

df.isna().sum().to_dict()          # -> {'city': 1, 'temp': 2, 'rain': 1}
df.isna().any(axis=1).tolist()     # -> [False, True, True, True]   rows with any missing
df.notna().all(axis=1).sum()       # -> np.int64(1)                complete rows
round(df["temp"].isna().mean(), 2) # -> 0.5                        share missing
```

### تمسح

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({"a": [1, np.nan, 3], "b": [np.nan, np.nan, 6], "c": [7, 8, 9]})

df.dropna().index.tolist()                  # -> [2]        rows with no missing values
df.dropna(subset=["a"]).index.tolist()      # -> [0, 2]     only check column a
df.dropna(how="all", axis=1).shape          # -> (3, 3)     drop columns that are all missing
df.dropna(thresh=2).index.tolist()          # -> [0, 2]     keep rows with >= 2 non-missing
```

### تملا

```python
import pandas as pd
import numpy as np

s = pd.Series([1.0, np.nan, np.nan, 4.0, np.nan])

s.fillna(0).tolist()                 # -> [1.0, 0.0, 0.0, 4.0, 0.0]
s.fillna(s.mean()).tolist()          # -> [1.0, 2.5, 2.5, 4.0, 2.5]
s.ffill().tolist()                   # -> [1.0, 1.0, 1.0, 4.0, 4.0]   forward fill
s.bfill().tolist()                   # -> [1.0, 4.0, 4.0, 4.0, nan]   backward fill
s.ffill(limit=1).tolist()            # -> [1.0, 1.0, nan, 4.0, 4.0]
s.interpolate().tolist()             # -> [1.0, 2.0, 3.0, 4.0, 4.0]   linear

df = pd.DataFrame({"team": ["a", "a", "b", "b"], "score": [10, np.nan, 30, np.nan]})
df["score"] = df["score"].fillna(df.groupby("team")["score"].transform("mean"))
df["score"].tolist()                 # -> [10.0, 10.0, 30.0, 30.0]   fill with group mean

pd.DataFrame({"a": [np.nan], "b": [np.nan]}).fillna({"a": 0, "b": -1}).iloc[0].tolist()   # -> [0.0, -1.0]
```

| الحالة | اعمل إيه |
|---|---|
| أقل من 1–2% ناقص عشوائي | امسح الصفوف |
| أرقام فيها outliers | **median** (مش mean) |
| قراءات أو أسعار عبر الوقت | `ffill` أو `interpolate` |
| "ناقص" له معنى (مفيش كلب ← اسم الكلب فاضي) | قيمة `"none"` + عمود `is_missing` |
| 60%+ ناقص | امسح العمود غالباً |

!!! warning "اتشالت"
    `fillna(method="ffill")` ← `df.ffill()`.

<div class="mld-quiz" data-answer="1">
<p class="q">مرتبات فيها كام مليونير. تملا الناقص بإيه؟</p>
<button>mean</button>
<button>median</button>
<button>0</button>
<p class="why">المليونير بيشد الـ mean لفوق. الـ median مش بيتأثر.</p>
</div>

## 2. المكرر

```python
import pandas as pd

df = pd.DataFrame({"id": [1, 2, 2, 3, 3], "val": ["a", "b", "b", "c", "d"]})

df.duplicated().tolist()                          # -> [False, False, True, False, False]
int(df.duplicated().sum())                        # -> 1
df.drop_duplicates().shape                        # -> (4, 2)
df.drop_duplicates(subset=["id"], keep="last")["val"].tolist()   # -> ['a', 'b', 'd']
df["id"].is_unique                                # -> False
```

قبل ما تمسح: مكرر **بأنهي مفتاح**؟ نفس العميل بـ order مختلف مش مكرر.

## 3. الأسماء

```python
import pandas as pd

df = pd.DataFrame({"First Name": ["Ana"], "AGE ": [25], "tmp": [0]})

df = df.rename(columns={"First Name": "first_name"})
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")   # normalise all names
df = df.drop(columns=["tmp"])
df.columns.tolist()                               # -> ['first_name', 'age']
df.drop(index=[0]).shape                          # -> (0, 2)
```

## 4. تبديل قيم

```python
import pandas as pd
import numpy as np

s = pd.Series(["yes", "no", "Y", "N", "n/a"])
s.replace({"Y": "yes", "N": "no", "n/a": np.nan}).tolist()   # -> ['yes', 'no', 'yes', 'no', nan]
s.map({"yes": 1, "no": 0}).tolist()                       # -> [1.0, 0.0, nan, nan, nan]
pd.Series([-999, 5, -999]).replace(-999, pd.NA).isna().tolist()   # -> [True, False, True]
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>s.map({"m": "male"})</code> على عمود فيه "m" و "f"؟</p>
<button><code>male</code> و <code>f</code></button>
<button><code>male</code> و <code>NaN</code></button>
<p class="why">عايز تسيب الباقي؟ <code>replace</code>.</p>
</div>

## 5. نصوص

```python
import pandas as pd

s = pd.Series(["  Ana Ali ", "BEN  smith", None, "cy-o'neil"])

s.str.strip().tolist()                  # -> ['Ana Ali', 'BEN  smith', nan, "cy-o'neil"]
s.str.strip().str.title().tolist()      # -> ['Ana Ali', 'Ben  Smith', nan, "Cy-O'Neil"]
s.str.lower().str.contains("smith").tolist()        # -> [False, True, False, False]   missing -> False with the str dtype
s.str.contains("smith", case=False, na=False).tolist()   # -> [False, True, False, False]
s.str.replace(r"\s+", " ", regex=True).str.strip().tolist()   # -> ['Ana Ali', 'BEN smith', nan, "cy-o'neil"]
s.str.len().tolist()                    # -> [10.0, 10.0, nan, 9.0]

emails = pd.Series(["ana@x.com", "ben@y.org"])
emails.str.split("@").str[1].tolist()   # -> ['x.com', 'y.org']
emails.str.extract(r"@(\w+)\.(\w+)").values.tolist()   # -> [['x', 'com'], ['y', 'org']]
pd.Series(["a,b", "c"]).str.split(",", expand=True).shape   # -> (2, 2)
pd.Series(["red|blue", "blue"]).str.get_dummies("|").columns.tolist()   # -> ['blue', 'red']
```

عربي؟ وحّد الألف والتا مربوطة قبل أي مقارنة:

```python
import pandas as pd
s = pd.Series(["أحمد", "احمد ", "إحمد"])
s.str.strip().str.replace("[أإآ]", "ا", regex=True).nunique()   # -> 1
```

## 6. Categories

```python
import pandas as pd

sizes = pd.Series(["M", "S", "L", "M", "S"])
cat = sizes.astype(pd.CategoricalDtype(["S", "M", "L"], ordered=True))

cat.cat.codes.tolist()           # -> [1, 0, 2, 1, 0]
(cat > "S").tolist()             # -> [True, False, True, True, False]   ordered comparison
cat.sort_values().tolist()       # -> ['S', 'S', 'M', 'M', 'L']
cat.value_counts(sort=False).to_dict()   # -> {'S': 2, 'M': 2, 'L': 1}
```

مليون صف فيهم 5 مدن بس؟ `category` بيخزن أرقام بدل النص. توفير ضخم.

## 7. Outliers والتأكد

```python
import pandas as pd

s = pd.Series([10, 12, 11, 13, 95, 12])
q1, q3 = s.quantile([0.25, 0.75])
iqr = q3 - q1
outliers = s[(s < q1 - 1.5 * iqr) | (s > q3 + 1.5 * iqr)]
outliers.tolist()                         # -> [95]
s.clip(upper=s.quantile(0.95)).max() < 95 # -> np.True_    winsorise

df = pd.DataFrame({"age": [25, -3, 41], "email": ["a@x.com", "bad", "c@y.org"]})
problems = df[(~df["age"].between(0, 120)) | (~df["email"].str.contains("@"))]
problems.index.tolist()                   # -> [1]
```

## 8. كله في function

```python
import pandas as pd
import numpy as np

def clean(df: pd.DataFrame) -> pd.DataFrame:
    return (
        df
        .rename(columns=lambda c: c.strip().lower().replace(" ", "_"))
        .drop_duplicates()
        .assign(
            city=lambda d: d["city"].str.strip().str.title(),
            temp=lambda d: pd.to_numeric(d["temp"], errors="coerce"),
        )
        .dropna(subset=["city"])
        .reset_index(drop=True)
    )

raw = pd.DataFrame({" City ": [" cairo", "giza ", None, " cairo"], "Temp": ["31", "x", "29", "31"]})
clean(raw).to_dict("list")    # -> {'city': ['Cairo', 'Giza'], 'temp': [31.0, nan]}
```

ليه function؟ الشهر الجاي هييجي ملف جديد بنفس المشاكل.

## Exercises

??? question "1. امسح الصفوف اللي ناقص فيها email، واملا city بـ 'unknown'."
    ```python
    import pandas as pd
    df = pd.DataFrame({"email": ["a@x", None, "c@x"], "city": ["Cairo", "Giza", None]})
    df = df.dropna(subset=["email"]).fillna({"city": "unknown"})
    df["city"].tolist()        # -> ['Cairo', 'unknown']
    ```

??? question "2. عمود فيه 'Cairo', 'cairo ', 'CAIRO'. كام مدينة؟"
    `s.str.strip().str.lower().nunique()` ← واحدة.

## Quick recap

- [x] `isna().sum()` · `dropna(subset=)` · `fillna` · `ffill`.
- [x] `drop_duplicates(subset=, keep=)`.
- [x] `replace` ضد `map`.
- [x] `.str` · `category`.
- [x] function واحدة + checks.

## Resources

- [Missing data](https://pandas.pydata.org/docs/user_guide/missing_data.html) · [Text data](https://pandas.pydata.org/docs/user_guide/text.html)
