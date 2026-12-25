---
tags:
  - pandas
  - Python for ML
---

# Performance & Copy-on-Write

!!! abstract "الدرس ده في 30 ثانية"
    - **Copy-on-Write**: كل نتيجة كأنها نسخة. تعدّلها، الأصل زي ما هو.
    - أسرع حاجة: عمليات أعمدة. أبطأ حاجة: `iterrows`.
    - نص متكرر؟ **`category`**. أرقام صغيرة؟ `downcast`.
    - اقرا اللي محتاجه بس: `usecols` / `columns`.
    - أكبر من الـ RAM؟ **DuckDB** أو **Polars**.

## 1. Copy-on-Write

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Copy-on-Write">
<marker id="m101" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="50" width="130" height="60" rx="3"/><text class="vz-label" x="105" y="85" text-anchor="middle">df</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="290" y="110" width="160" height="60" rx="3"/><text class="vz-label" x="370" y="145" text-anchor="middle">data in memory</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="170,85 287,130" marker-end="url(#m101)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="40" y="170" width="130" height="60" rx="3"/><text class="vz-label" x="105" y="205" text-anchor="middle">subset</text></g>
<g data-only="2"><polyline class="vz-arrow" points="170,195 287,150" marker-end="url(#m101)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="140" text-anchor="middle">shared, no copy yet</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="290" y="200" width="160" height="50" rx="3"/><text class="vz-label" x="370" y="230" text-anchor="middle">copied data</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="170,205 287,222" marker-end="url(#m101)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="225" text-anchor="middle">subset changed: copy now</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="140" text-anchor="middle">df is untouched</text></g>
</svg>
<ol class="mld-captions">
<li>df والداتا بتاعته.</li>
<li><code>subset = df[...]</code>: بيشاركوا نفس الداتا. مفيش نسخ، سريع.</li>
<li>غيّرت في subset؟ <b>دلوقتي بس</b> بيتنسخ.</li>
<li>و df في أمان. عمرك ما هتشوف SettingWithCopyWarning تاني.</li>
</ol>
</div>

```python
import pandas as pd

df = pd.DataFrame({"a": [1, 2, 3], "b": [10, 20, 30]})

subset = df[df["a"] > 1]
subset.loc[:, "b"] = 0          # modifies only `subset` — no SettingWithCopyWarning
df["b"].tolist()                # -> [10, 20, 30]   original untouched

col = df["a"]
col.iloc[0] = 100               # modifies the Series object only
df["a"].tolist()                # -> [1, 2, 3]

df["a"][0] = 999                # chained assignment: NEVER updates df (ChainedAssignmentError warning)  # warns
df.loc[0, "a"] = 999            # correct: one indexing call on the object you want to change
df["a"].tolist()                # -> [999, 2, 3]
```

| Before (pandas ≤ 2) | pandas 3 |
|---|---|
| Some results were views, some copies — unpredictable | Results always behave as copies |
| `SettingWithCopyWarning` | Removed |
| Defensive `.copy()` everywhere | Not needed (still fine for explicit intent) |
| Chained assignment sometimes worked | Never works (warns with `ChainedAssignmentError`) |
| Many methods copied data | Methods like `rename`, `reset_index`, `set_index`, `drop` avoid copies until needed |

## 2. Vectorise

```python
import pandas as pd
import numpy as np
import time

df = pd.DataFrame({"a": np.random.default_rng(0).random(200_000), "b": 2.0})

t = time.perf_counter(); slow = df.apply(lambda r: r["a"] * r["b"], axis=1); t_apply = time.perf_counter() - t
t = time.perf_counter(); fast = df["a"] * df["b"]; t_vec = time.perf_counter() - t
bool(np.allclose(slow, fast))       # -> True
t_apply > t_vec                     # -> True   typically 100x+ faster
```

الترتيب من الأسرع: عمليات أعمدة ← `.str` / `.dt` ← `map(dict)` ← `map(func)` ← `apply(axis=1)` ← `iterrows`.

مضطر تلف؟ `itertuples()`.

## 3. الأنواع

```python
import pandas as pd
import numpy as np

n = 100_000
rng = np.random.default_rng(0)
df = pd.DataFrame({
    "country": rng.choice(["EG", "DE", "US", "IN"], n),
    "clicks": rng.integers(0, 100, n),
    "ratio": rng.random(n),
})
before = df.memory_usage(deep=True).sum()

df["country"] = df["country"].astype("category")             # few distinct strings
df["clicks"] = pd.to_numeric(df["clicks"], downcast="unsigned")
df["ratio"] = df["ratio"].astype("float32")
after = df.memory_usage(deep=True).sum()
after < before / 3                                            # -> np.True_
df.dtypes.astype(str).to_dict()   # -> {'country': 'category', 'clicks': 'uint8', 'ratio': 'float32'}
```

| Column type | Efficient choice |
|---|---|
| Low-cardinality text | `category` |
| Free text | `str` (Arrow-backed with PyArrow) |
| Small integers | `int8`/`int16`/`uint8` (`downcast=`) |
| Floats for ML | `float32` |
| Integers with missing | `Int64` (nullable) instead of float |

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 230" role="img" aria-label="How category stores text">
<marker id="m102" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><text class="vz-sub" x="100" y="40" text-anchor="middle">str</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="55" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="77" text-anchor="middle">Cairo</text><rect class="vz-box vz-hw" x="40" y="92" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="114" text-anchor="middle">Giza</text><rect class="vz-box vz-hw" x="40" y="129" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="151" text-anchor="middle">Cairo</text><rect class="vz-box vz-hw" x="40" y="166" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="188" text-anchor="middle">Cairo</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="350" y="40" text-anchor="middle">codes</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="320" y="55" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="350" y="77" text-anchor="middle">0</text><rect class="vz-box vz-app" x="320" y="92" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="350" y="114" text-anchor="middle">1</text><rect class="vz-box vz-app" x="320" y="129" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="350" y="151" text-anchor="middle">0</text><rect class="vz-box vz-app" x="320" y="166" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="350" y="188" text-anchor="middle">0</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="540" y="40" text-anchor="middle">categories</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="470" y="55" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="490" y="77" text-anchor="middle">0</text><rect class="vz-box vz-shell" x="470" y="92" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="490" y="114" text-anchor="middle">1</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="513" y="55" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="568" y="77" text-anchor="middle">Cairo</text><rect class="vz-box vz-shell" x="513" y="92" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="568" y="114" text-anchor="middle">Giza</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="500" y="185" text-anchor="middle">text stored once</text></g>
</svg>
<ol class="mld-captions">
<li>النص متكرر في كل صف.</li>
<li><b>category</b>: كل صف رقم صغير.</li>
<li>والنصوص متخزنة <b>مرة</b> واحدة.</li>
</ol>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عمود user_id فيه مليون قيمة كلهم مختلفين. <code>category</code>؟</p>
<button>أيوه</button>
<button>لأ</button>
<p class="why">هيخزن المليون نص + الأرقام. بيفيد بس مع قيم قليلة متكررة.</p>
</div>

## 4. PyArrow

```python
import pandas as pd
from io import StringIO

csv = StringIO("id,name,score\n1,Ana,9.5\n2,Ben,\n")
df = pd.read_csv(csv, engine="pyarrow", dtype_backend="pyarrow")
df.dtypes.astype(str).to_dict()   # -> {'id': 'int64[pyarrow]', 'name': 'string[pyarrow]', 'score': 'double[pyarrow]'}
```

كل نوع بيشيل NA عادي، والنصوص أصغر، والتبادل مع Polars و DuckDB من غير نسخ.

## 5. `eval` و `query`

```python
import pandas as pd
import numpy as np

df = pd.DataFrame(np.random.default_rng(1).random((100_000, 3)), columns=["a", "b", "c"])
r1 = df.eval("a + b * c")                  # uses numexpr if installed — fewer temporaries
r2 = df["a"] + df["b"] * df["c"]
bool(np.allclose(r1, r2))                  # -> True
len(df.query("a > 0.5 and b < 0.5")) > 0   # -> True
```

## 6. groupby أسرع

- على `category` مع `observed=True`.
- `"mean"` مش `lambda s: s.mean()`.
- `transform` بدل `apply`.
- `sort=False` لو الترتيب مش مهم.

## 7. لما pandas مايكفيش

| Tool | When |
|---|---|
| `chunksize=` in `read_csv`/`read_sql` | Stream and aggregate pieces |
| Parquet + `columns=` / `filters=` | Read only needed data |
| **DuckDB** | SQL on Parquet/CSV/DataFrames, out-of-core |
| **Polars** | Fast multi-threaded DataFrames (lazy API) |
| **Dask** / **Modin** | pandas-like API on partitions / clusters |
| **Spark** (pandas API on Spark) | Cluster scale |
| `engine="numba"` (rolling/groupby) | JIT-compiled custom functions |

```python
# no-run
import duckdb
duckdb.sql("SELECT country, avg(spend) FROM 'data/*.parquet' GROUP BY 1").df()
```

سطر واحد، على ملفات أكبر من الـ RAM، ويرجعلك DataFrame.

## 8. قيس

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({"x": np.arange(1_000)})
df.info(memory_usage="deep")      # memory per DataFrame
# In Jupyter: %timeit df["x"].sum()   ·   %prun   ·   %memit (memory_profiler)
```

<div class="mld-quiz" data-answer="1">
<p class="q">السكريبت بياخد 10 دقايق. أول خطوة؟</p>
<button>تكتبه Polars</button>
<button>تعرف أنهي سطر بطيء (<code>%prun</code>)</button>
<button>جهاز أكبر</button>
<p class="why">غالباً سطر واحد فيه <code>apply</code> أو <code>iterrows</code> واخد 90% من الوقت.</p>
</div>

## Exercises

??? question "1. سرّع: `for i, r in df.iterrows(): df.loc[i, 'c'] = r.a + r.b`."
    `df["c"] = df["a"] + df["b"]`

??? question "2. CSV حجمه 5 GB بيقع. محتاج 3 أعمدة، منهم city."
    `pd.read_csv(f, usecols=["city", "x", "y"], dtype={"city": "category", "x": "float32"})`، وبعدين احفظه Parquet.

## Quick recap

- [x] CoW: كل حاجة كأنها نسخة.
- [x] مفيش `iterrows`.
- [x] category و downcast.
- [x] usecols / columns.
- [x] DuckDB / Polars للكبير.

## Resources

- [Enhancing performance](https://pandas.pydata.org/docs/user_guide/enhancingperf.html) · [Copy-on-Write](https://pandas.pydata.org/docs/user_guide/copy_on_write.html)
