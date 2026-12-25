---
tags:
  - pandas
  - Python for ML
  - What's new
---

# pandas 3 Migration

!!! abstract "الدرس ده في 30 ثانية"
    - **3.0** (يناير 2026) = أكبر تغيير من سنين. كود النت القديم ممكن **يشتغل ومايعملش حاجة**.
    - 3 تغييرات كبيرة: **Copy-on-Write** · **`str` dtype** · **microseconds**.
    - الطريق: روح **2.3** الأول ← صلّح كل الـ warnings ← 3.x.
    - أخطر حاجة: `df[mask]["a"] = 1` بقت مابتعملش حاجة.

| Version | Date | Highlights |
|---|---|---|
| 2.0 | Apr 2023 | Optional PyArrow backend, non-nanosecond datetimes, `append` removed |
| 2.2 | Jan 2024 | Deprecations preparing for 3.0 (frequency aliases, `fillna(method=)`) |
| 2.3 | Jun 2025 | Warnings for upcoming 3.0 behaviour |
| **3.0** | Jan 2026 | **Copy-on-Write always on**, **`str` dtype by default**, **microsecond datetimes**, `pd.col()`, `zoneinfo`, Python ≥ 3.11 |
| **3.1** | Oct 2026 | `DataFrame.select`, `filter(cond)`, parallel `read_csv`, `inplace` deprecations |

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 200" role="img" aria-label="The safe upgrade path">
<marker id="m151" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="60" width="140" height="70" rx="3"/><text class="vz-label" x="100" y="100" text-anchor="middle">pandas 1.x / 2.x</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="220" y="60" width="140" height="70" rx="3"/><text class="vz-label" x="290" y="91.5" text-anchor="middle">pandas 2.3</text><text class="vz-sub" x="290" y="109.5" text-anchor="middle">shows warnings</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,95 217,95" marker-end="url(#m151)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="410" y="60" width="130" height="70" rx="3"/><text class="vz-label" x="475" y="91.5" text-anchor="middle">fix them all</text><text class="vz-sub" x="475" y="109.5" text-anchor="middle">-W error</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="360,95 407,95" marker-end="url(#m151)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="590" y="60" width="110" height="70" rx="3"/><text class="vz-label" x="645" y="100" text-anchor="middle">3.x</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="540,95 587,95" marker-end="url(#m151)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="175" text-anchor="middle">compare the outputs on real data</text></g>
</svg>
<ol class="mld-captions">
<li>إنت هنا.</li>
<li><b>2.3</b> لسه شغالة بالقديم، بس بتحذرك من كل حاجة هتتكسر.</li>
<li>شغّل الـ tests بـ <code>-W error::FutureWarning</code> وصلّح.</li>
<li>انقل، وقارن النتايج.</li>
</ol>
</div>

## 1. Copy-on-Write

```python
import pandas as pd

df = pd.DataFrame({"a": [1, 2, 3]})
sub = df[df["a"] > 1]
sub.loc[:, "a"] = 0            # never affects df
df["a"].tolist()               # -> [1, 2, 3]

df.loc[df["a"] > 1, "a"] = 0   # correct way to change df
df["a"].tolist()               # -> [1, 0, 0]
```

الأخطر، لأن مفيش error بيوقفك:

| كان شغال | بقى |
|---|---|
| `df["a"][0] = 1` | مابيغيّرش. `df.loc[0, "a"] = 1` |
| `df[mask]["a"] = 1` | مابيغيّرش. `df.loc[mask, "a"] = 1` |
| `df["a"].fillna(0, inplace=True)` | مابيغيّرش. `df["a"] = df["a"].fillna(0)` |

و `SettingWithCopyWarning` اتشالت، ومش محتاج `.copy()` في كل حتة.

<div class="mld-quiz" data-answer="2">
<p class="q">كود قديم: <code>df["age"].fillna(0, inplace=True)</code>. في pandas 3؟</p>
<button>بيشتغل عادي</button>
<button>error</button>
<button>الـ df مابيتغيرش</button>
<p class="why">اتعدّل Series مؤقت. دوّر على <code>inplace=True</code> في المشروع كله.</p>
</div>

## 2. Default string dtype `str` {#2-default-string-dtype-str}

```python
import pandas as pd

s = pd.Series(["a", "b", None])
str(s.dtype)                   # -> 'str'
s.isna().tolist()              # -> [False, False, True]
```

- عمود نص = **`str`**، مش `object`.
- `dtype == object` في كودك؟ ← `pd.api.types.is_string_dtype(s)`.
- `select_dtypes("object")` علشان تجيب النصوص؟ ← `select_dtypes("str")`.
- `str.contains` على ناقص بيرجّع `False`.

## 3. التواريخ

```python
import pandas as pd

str(pd.to_datetime(["2024-03-22 11:36"]).dtype)       # -> 'datetime64[us]'
str(pd.to_datetime([1_700_000_000], unit="s").dtype)  # -> 'datetime64[us]'
ts = pd.Series(pd.to_datetime(["2026-01-01"]))
int(ts.dt.as_unit("s").astype("int64").iloc[0])       # -> 1767225600   epoch seconds
```

!!! warning "أرقام أصغر 1000 مرة"
    `astype("int64")` على تاريخ بقى **microseconds**. كودك بيقسم على `1e9`؟ هيطلع سنة 1970. استخدم `.dt.as_unit("s")`.

`pytz` بقى اختياري (`zoneinfo` مكانه). و `Day` بقى يوم تقويم، مش 24 ساعة بالظبط (التوقيت الصيفي).

## 4. اتشال

| Removed | Use |
|---|---|
| `DataFrame.append`, `Series.append` | `pd.concat` |
| `DataFrame.applymap` | `DataFrame.map` |
| `fillna(method="ffill"/"bfill")` | `ffill()` / `bfill()` |
| Frequency aliases `H`, `T`, `S`, `L`, `U`, `N` | `h`, `min`, `s`, `ms`, `us`, `ns` |
| `M`, `Q`, `Y`, `A` (period-end offsets) | `ME`, `QE`, `YE` |
| `DataFrame.swapaxes` | `.T` / `transpose` |
| `Index.sort()` | `Index.sort_values()` |
| Python 2 / pre-1.0 pickles | Re-save with a supported version |
| `py.path` objects in I/O | `pathlib.Path` |

## 5. Deprecated في 3.1

| Deprecated | Use |
|---|---|
| `inplace=True` on `drop`, `rename`, `reset_index`, `set_index`, `sort_values`, `query`, … | Reassign: `df = df.drop(...)` |
| `Timestamp.dayofweek`, `.dt.dayofweek` | `day_of_week` |
| `read_parquet(engine="fastparquet")` | PyArrow engine |
| `mode.copy_on_write`, `mode.chained_assignment`, `future.infer_string` options | Remove — behaviour is fixed |
| `float_precision` in CSV readers | Default parser |

## 6. جديد

```python
import pandas as pd

df = pd.DataFrame({"first": ["Ana", "Ben"], "age": [30, 41], "salary": [3000, 4500]})

df.assign(monthly=pd.col("salary") / 12)["monthly"].tolist()     # -> [250.0, 375.0]
df.loc[pd.col("age") > 35, "first"].tolist()                     # -> ['Ben']
df.select("first", age_months=pd.col("age") * 12).columns.tolist()   # -> ['first', 'age_months']   3.1
df.filter(pd.col("salary") > 3500)["first"].tolist()             # -> ['Ben']   3.1
```

| Feature | Version |
|---|---|
| `pd.col("x")` expressions in `assign`, `loc`, getitem/setitem | 3.0 |
| `DataFrame.from_arrow` / `Series.from_arrow`, Arrow PyCapsule interface | 3.0 |
| `DataFrame.select(*cols, **named)` | 3.1 |
| `DataFrame.filter(cond)` with masks / callables / `pd.col` | 3.1 |
| Parallel `read_csv` (C engine, local files ≥ 5 MB, `mode.max_threads`) | 3.1 |
| `Rolling.nunique`, `Rolling.pipe`, `Series.str.isascii`, `Styler.to_typst` | 3.1 |

## 7. المطلوب

Python **3.11+** · NumPy **1.26+** · وسطّب PyArrow.

## Checklist

- [ ] pandas 2.3، وصلّح كل الـ warnings.
- [ ] مفيش chained assignment.
- [ ] مفيش `inplace=True`.
- [ ] `append` · `applymap` · `fillna(method=)` · `H` / `M`.
- [ ] مقارنات بـ `object`.
- [ ] تاريخ ← رقم.
- [ ] قارن النتايج.

<div class="mld-quiz" data-answer="1">
<p class="q">بعد الـ upgrade: <code>df.select_dtypes("object").columns</code> رجّعت فاضي.</p>
<button>الداتا راحت</button>
<button>النصوص بقت <code>str</code></button>
<button>bug</button>
<p class="why"><code>select_dtypes("str")</code>، أو <code>include=["object", "str"]</code> لو الكود لازم يشتغل على الاتنين.</p>
</div>

## Exercises

??? question "1. حدّث: `df = df.append(row).applymap(str); df.resample('M').sum()`"
    `df = pd.concat([df, row]).map(str)` و `df.resample("ME").sum()`.

??? question "2. دوّر على الخطر في المشروع بـ grep."
    ```bash
    grep -rnE "inplace=True|\.append\(|applymap|method=.(ffill|bfill)|freq=.[HTMQAY]." --include=*.py .
    ```

## Quick recap

- [x] CoW، `str`، microseconds.
- [x] 2.3 الأول.
- [x] الصامت أخطر من الـ error.

## Resources

- [What's new in 3.0](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html) · [String migration guide](https://pandas.pydata.org/docs/user_guide/migration-3-strings.html)
