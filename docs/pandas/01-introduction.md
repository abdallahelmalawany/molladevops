---
tags:
  - pandas
  - Python for ML
---

# Introduction & Setup

!!! abstract "الدرس ده في 30 ثانية"
    - pandas = **Excel بالكود**. جدول فيه أعمدة بأسماء، وكل عمود نوعه مختلف.
    - **`DataFrame`** = الجدول. **`Series`** = عمود واحد. **`Index`** = أسماء الصفوف.
    - سطّب معاه `pyarrow` دايماً.
    - الكورس على **pandas 3**. أغلب الشروحات على النت قديمة ([الدرس 15](15-pandas3-migration.md)).

## 1. ليه مش NumPy وخلاص؟

NumPy array نوع واحد ومن غير أسماء. الداتا الحقيقية فيها أسامي وتواريخ وأرقام وحاجات ناقصة.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 260" role="img" aria-label="Anatomy of a DataFrame">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="160" y="60" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="82" text-anchor="middle">name</text><rect class="vz-box vz-hw" x="273" y="60" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="82" text-anchor="middle">age</text><rect class="vz-box vz-hw" x="386" y="60" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="441" y="82" text-anchor="middle">city</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="160" y="98" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="120" text-anchor="middle">Ana</text><rect class="vz-box vz-app" x="273" y="98" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="120" text-anchor="middle">25</text><rect class="vz-box vz-app" x="386" y="98" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="441" y="120" text-anchor="middle">Cairo</text><rect class="vz-box vz-app" x="160" y="135" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="157" text-anchor="middle">Ben</text><rect class="vz-box vz-app" x="273" y="135" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="157" text-anchor="middle">32</text><rect class="vz-box vz-app" x="386" y="135" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="441" y="157" text-anchor="middle">Berlin</text><rect class="vz-box vz-app" x="160" y="172" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="194" text-anchor="middle">Cy</text><rect class="vz-box vz-app" x="273" y="172" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="194" text-anchor="middle">41</text><rect class="vz-box vz-app" x="386" y="172" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="441" y="194" text-anchor="middle">Cairo</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="90" y="98" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="120" y="120" text-anchor="middle">0</text><rect class="vz-box vz-shell" x="90" y="135" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="120" y="157" text-anchor="middle">1</text><rect class="vz-box vz-shell" x="90" y="172" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="120" y="194" text-anchor="middle">2</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="120" y="240" text-anchor="middle">Index</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="273" y="60" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="82" text-anchor="middle">age</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="273" y="98" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="120" text-anchor="middle">25</text><rect class="vz-box vz-kernel" x="273" y="135" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="157" text-anchor="middle">32</text><rect class="vz-box vz-kernel" x="273" y="172" width="110" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="194" text-anchor="middle">41</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="328" y="240" text-anchor="middle">one column = Series</text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="215" y="45" text-anchor="middle">str</text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="328" y="45" text-anchor="middle">int64</text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="441" y="45" text-anchor="middle">str</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="125" text-anchor="middle">each column</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="147" text-anchor="middle">has its own dtype</text></g>
</svg>
<ol class="mld-captions">
<li><b>DataFrame</b>: جدول.</li>
<li><b>Index</b>: اسم لكل صف.</li>
<li>عمود لوحده = <b>Series</b>.</li>
<li>وكل عمود متخزن لوحده وبنوعه. علشان كده العملية على عمود كامل سريعة.</li>
</ol>
</div>

| | |
|---|---|
| **What** | A library providing labelled, column-oriented data structures — **`Series`** (1-D) and **`DataFrame`** (2-D table) — plus tools to read, clean, reshape, aggregate and analyse data. |
| **Why** | Real data is tabular, messy and mixed-type (numbers, text, dates, missing values). NumPy arrays hold one dtype and have no labels; pandas adds **column names, row labels, per-column dtypes, missing-data handling, group-by, joins and time series**. |
| **How** | Each column is stored as a typed array (NumPy or Apache Arrow). Operations are **vectorised** over whole columns and **aligned by labels**. |

## 2. التسطيب

```bash
pip install pandas                 # core
pip install "pandas[performance]"  # numexpr, bottleneck, numba
pip install pyarrow                # recommended: fast strings, Parquet, Arrow interop
pip install openpyxl               # Excel files
```

pandas 3 محتاج Python **3.11+** و NumPy **1.26+**.

```python
import pandas as pd
import numpy as np

pd.__version__              # e.g. '3.1.1'
# pd.show_versions()        # full dependency report (useful in bug reports)
```

## 3. أول DataFrame

```python
import pandas as pd

s = pd.Series([25, 32, 41], index=["ana", "ben", "cy"], name="age")
s["ben"]                    # -> np.int64(32)

df = pd.DataFrame({
    "name": ["Ana", "Ben", "Cy"],
    "age": [25, 32, 41],
    "city": ["Cairo", "Berlin", "Cairo"],
})
df.shape                    # -> (3, 3)
df.columns.tolist()         # -> ['name', 'age', 'city']
df["age"].mean()            # -> np.float64(32.666666666666664)
#   name  age    city
# 0  Ana   25   Cairo
# 1  Ben   32  Berlin
# 2   Cy   41   Cairo
```

| Object | Is | Like |
|---|---|---|
| **Series** | 1-D labelled array with one dtype | A column / a NumPy array with an index |
| **DataFrame** | 2-D table of columns (Series) sharing one index | A spreadsheet / SQL table |
| **Index** | Immutable labels for rows (or columns) | Row names / primary key |

## 4. pandas ولا غيره؟

| Task | pandas | NumPy | SQL | Excel |
|---|---|---|---|---|
| Mixed column types | ✅ | ❌ one dtype | ✅ | ✅ |
| Labels | ✅ index + columns | ❌ positions only | ✅ | ✅ |
| Missing data | ✅ | NaN for floats only | ✅ NULL | blanks |
| Group / join / pivot | ✅ | ❌ | ✅ | ✅ (limited) |
| Fast numeric math | ✅ (via NumPy) | ✅✅ | — | slow |
| Data size | Fits in memory | Fits in memory | Disk | ~1M rows |

<div class="mld-quiz" data-answer="1">
<p class="q">عندك ملف 80 GB على laptop فيه 16 GB RAM، وعايز مجموع عمود.</p>
<button><code>pd.read_csv</code> على طول</button>
<button>DuckDB أو Polars، أو <code>chunksize</code></button>
<button>Excel</button>
<p class="why">pandas بيحمّل كله في الـ RAM. شوف [الدرس 10](10-performance.md).</p>
</div>

## 5. أول تحليل

```python
import pandas as pd

sales = pd.DataFrame({
    "region": ["North", "South", "North", "East", "South"],
    "units": [10, 4, 7, 12, 3],
    "price": [2.5, 3.0, 2.5, 1.5, 3.0],
})
sales = sales.assign(revenue=sales["units"] * sales["price"])
by_region = sales.groupby("region")["revenue"].sum().sort_values(ascending=False)
by_region.index.tolist()     # -> ['North', 'South', 'East']
by_region.tolist()           # -> [42.5, 21.0, 18.0]
```

اقراها كأنها جملة: زوّد عمود revenue ← جمّع بالـ region ← اجمع ← رتّب.

## 6. مساعدة

```python
import pandas as pd

help(pd.DataFrame.merge)            # docstring
pd.set_option("display.max_columns", 50)   # show more columns when printing
pd.get_option("display.max_rows")   # -> 60
pd.reset_option("display.max_columns")
```

في Jupyter: `df.merge?` و Tab.

## Exercises

??? question "1. اعمل جدول 3 منتجات (name, price, qty) وزوّد عمود total."
    ```python
    import pandas as pd
    df = pd.DataFrame({"name": ["pen", "bag", "cup"], "price": [5, 200, 40], "qty": [10, 1, 3]})
    df["total"] = df["price"] * df["qty"]
    df["total"].tolist()       # -> [50, 200, 120]
    ```

??? question "2. `df['age']` و `df[['age']]` إيه الفرق؟"
    الأول Series، والتاني DataFrame بعمود واحد.

## Quick recap

- [x] DataFrame = أعمدة Series + Index.
- [x] سطّب `pyarrow`.
- [x] شغل على العمود كله، من غير loops.

## Resources

- [10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html) · [Getting started](https://pandas.pydata.org/docs/getting_started/index.html)
