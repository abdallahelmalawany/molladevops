---
tags:
  - pandas
  - Python for ML
---

# GroupBy, Aggregation & Pivot Tables

!!! abstract "الدرس ده في 30 ثانية"
    - **groupby** = قسّم ← احسب ← لمّ. زي `GROUP BY` في SQL.
    - اكتبها كده: `.agg(avg=("salary", "mean"))`.
    - **`agg`** = صف لكل group. **`transform`** = نفس عدد الصفوف الأصلي.
    - `size` بيعد كله، و `count` بيعد اللي مش ناقص.
    - عايزها جدول صفوف وأعمدة؟ `pivot_table`.

## 1. قسّم، احسب، لمّ

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="Split, apply, combine">
<marker id="m071" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="40" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="62" text-anchor="middle">team</text><rect class="vz-box vz-hw" x="103" y="40" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="62" text-anchor="middle">salary</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="78" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="100" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="103" y="78" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="100" text-anchor="middle">3000</text><rect class="vz-box vz-kernel" x="30" y="115" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="137" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="103" y="115" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="137" text-anchor="middle">5200</text><rect class="vz-box vz-app" x="30" y="152" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="174" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="103" y="152" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="174" text-anchor="middle">4800</text><rect class="vz-box vz-kernel" x="30" y="189" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="211" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="103" y="189" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="211" text-anchor="middle">3600</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="270" y="55" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="77" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="343" y="55" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="378" y="77" text-anchor="middle">3000</text><rect class="vz-box vz-app" x="270" y="92" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="114" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="343" y="92" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="378" y="114" text-anchor="middle">4800</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="270" y="170" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="192" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="343" y="170" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="378" y="192" text-anchor="middle">5200</text><rect class="vz-box vz-kernel" x="270" y="207" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="229" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="343" y="207" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="378" y="229" text-anchor="middle">3600</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,110 265,90" marker-end="url(#m071)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,150 265,200" marker-end="url(#m071)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="340" y="270" text-anchor="middle">split</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="460" y="60" width="70" height="60" rx="3"/><text class="vz-label" x="495" y="95" text-anchor="middle">mean</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="460" y="175" width="70" height="60" rx="3"/><text class="vz-label" x="495" y="210" text-anchor="middle">mean</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="416,90 457,90" marker-end="url(#m071)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="416,205 457,205" marker-end="url(#m071)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="495" y="270" text-anchor="middle">apply</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="580" y="110" width="62" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="611" y="132" text-anchor="middle">ml</text><rect class="vz-box vz-shell" x="645" y="110" width="62" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="676" y="132" text-anchor="middle">4400</text><rect class="vz-box vz-shell" x="580" y="147" width="62" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="611" y="169" text-anchor="middle">ops</text><rect class="vz-box vz-shell" x="645" y="147" width="62" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="676" y="169" text-anchor="middle">3900</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="530,90 577,128" marker-end="url(#m071)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="530,205 577,170" marker-end="url(#m071)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="640" y="270" text-anchor="middle">combine</text></g>
</svg>
<ol class="mld-captions">
<li>جدول موظفين.</li>
<li><b>قسّم</b> بالـ team.</li>
<li><b>احسب</b> على كل group لوحده.</li>
<li><b>لمّ</b>: صف لكل team.</li>
</ol>
</div>

```python
import pandas as pd

df = pd.DataFrame({
    "team": ["ops", "ml", "ops", "ml", "data", "ops"],
    "level": ["jr", "sr", "sr", "jr", "sr", "jr"],
    "salary": [3000, 5200, 4800, 3600, 5000, 3100],
    "projects": [2, 5, 4, 3, 6, 1],
})

df.groupby("team")["salary"].mean().to_dict()   # -> {'data': 5000.0, 'ml': 4400.0, 'ops': 3633.3333333333335}
df.groupby("team").size().to_dict()             # -> {'data': 1, 'ml': 2, 'ops': 3}   rows per group
df.groupby("team")["projects"].sum().to_dict()  # -> {'data': 6, 'ml': 8, 'ops': 7}
df.groupby("team", sort=False).ngroups          # -> 3
```

الموجود: `sum` `mean` `median` `min` `max` `count` `size` `nunique` `std` `first` `last` `quantile` `idxmax`.

## 2. كذا حساب مرة واحدة

```python
import pandas as pd

df = pd.DataFrame({
    "team": ["ops", "ml", "ops", "ml", "data", "ops"],
    "salary": [3000, 5200, 4800, 3600, 5000, 3100],
    "projects": [2, 5, 4, 3, 6, 1],
})

# Named aggregation (recommended): new_column=(column, function)
summary = df.groupby("team").agg(
    headcount=("salary", "size"),
    avg_salary=("salary", "mean"),
    max_projects=("projects", "max"),
    salary_range=("salary", lambda s: s.max() - s.min()),
)
summary.loc["ops"].tolist()                     # -> [3.0, 3633.3333333333335, 4.0, 1800.0]
summary.columns.tolist()                        # -> ['headcount', 'avg_salary', 'max_projects', 'salary_range']

df.groupby("team")["salary"].agg(["min", "max"]).loc["ml"].tolist()   # -> [3600, 5200]
df.groupby("team", as_index=False)["salary"].sum().columns.tolist()  # -> ['team', 'salary']   group as a column
```

الشكل ده (`اسم=(عمود, function)`) هو الأحسن: أسماء واضحة ومفيش MultiIndex في الأعمدة.

<div class="mld-quiz" data-answer="1">
<p class="q">group فيه 10 صفوف، منهم 3 ناقص فيهم salary. <code>size</code> و <code>count</code>؟</p>
<button>10 و 10</button>
<button>10 و 7</button>
<button>7 و 10</button>
<p class="why"><code>count</code> مابيعدّش الـ NaN.</p>
</div>

## 3. مفتاحين و MultiIndex {#multiindex-results}

```python
import pandas as pd

df = pd.DataFrame({
    "team": ["ops", "ml", "ops", "ml", "ops"],
    "level": ["jr", "sr", "sr", "jr", "jr"],
    "salary": [3000, 5200, 4800, 3600, 3100],
})

g = df.groupby(["team", "level"])["salary"].mean()
g.index.nlevels                     # -> 2
g.loc[("ops", "jr")]                # -> np.float64(3050.0)
g.unstack().loc["ml"].to_dict()     # -> {'jr': 3600.0, 'sr': 5200.0}   level -> columns
g.reset_index().columns.tolist()    # -> ['team', 'level', 'salary']   flatten
```

الـ MultiIndex مضايقك؟ `reset_index()` أو `as_index=False` من الأول.

## 4. `transform`

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 270" role="img" aria-label="agg shrinks, transform keeps the shape">
<marker id="m072" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-hw" x="30" y="40" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="62" text-anchor="middle">team</text><rect class="vz-box vz-hw" x="103" y="40" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="62" text-anchor="middle">sales</text></g>
<g><rect class="vz-box vz-app" x="30" y="78" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="100" text-anchor="middle">a</text><rect class="vz-box vz-app" x="103" y="78" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="100" text-anchor="middle">10</text><rect class="vz-box vz-app" x="30" y="115" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="137" text-anchor="middle">a</text><rect class="vz-box vz-app" x="103" y="115" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="137" text-anchor="middle">30</text><rect class="vz-box vz-kernel" x="30" y="152" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="174" text-anchor="middle">b</text><rect class="vz-box vz-kernel" x="103" y="152" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="174" text-anchor="middle">5</text><rect class="vz-box vz-kernel" x="30" y="189" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="211" text-anchor="middle">b</text><rect class="vz-box vz-kernel" x="103" y="189" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="211" text-anchor="middle">5</text><rect class="vz-box vz-kernel" x="30" y="226" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="248" text-anchor="middle">b</text><rect class="vz-box vz-kernel" x="103" y="226" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="248" text-anchor="middle">20</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="300" y="78" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="100" text-anchor="middle">a</text><rect class="vz-box vz-shell" x="393" y="78" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="438" y="100" text-anchor="middle">40</text><rect class="vz-box vz-kernel" x="300" y="115" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="137" text-anchor="middle">b</text><rect class="vz-box vz-kernel" x="393" y="115" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="438" y="137" text-anchor="middle">30</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="110" text-anchor="middle">agg: one row per group</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="300" y="78" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="100" text-anchor="middle">40</text><rect class="vz-box vz-shell" x="300" y="115" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="137" text-anchor="middle">40</text><rect class="vz-box vz-kernel" x="300" y="152" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="174" text-anchor="middle">30</text><rect class="vz-box vz-kernel" x="300" y="189" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="211" text-anchor="middle">30</text><rect class="vz-box vz-kernel" x="300" y="226" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="248" text-anchor="middle">30</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="110" text-anchor="middle">transform: one value per row</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="300" y="78" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="100" text-anchor="middle">40</text><rect class="vz-box vz-shell" x="300" y="115" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="137" text-anchor="middle">40</text><rect class="vz-box vz-kernel" x="300" y="152" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="174" text-anchor="middle">30</text><rect class="vz-box vz-kernel" x="300" y="189" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="211" text-anchor="middle">30</text><rect class="vz-box vz-kernel" x="300" y="226" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="345" y="248" text-anchor="middle">30</text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="400" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="440" y="100" text-anchor="middle">0.25</text><rect class="vz-box vz-hw" x="400" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="440" y="137" text-anchor="middle">0.75</text><rect class="vz-box vz-hw" x="400" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="440" y="174" text-anchor="middle">0.17</text><rect class="vz-box vz-hw" x="400" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="440" y="211" text-anchor="middle">0.17</text><rect class="vz-box vz-hw" x="400" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="440" y="248" text-anchor="middle">0.67</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="110" text-anchor="middle">sales / total = share</text></g>
</svg>
<ol class="mld-captions">
<li><b>agg</b>: 5 صفوف بقوا 2.</li>
<li><b>transform</b>: 5 صفوف فضلوا 5. كل صف جنبه مجموع الـ group بتاعه.</li>
<li>فتقدر تحسب <b>نصيب</b> كل صف في سطر واحد.</li>
</ol>
</div>

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "b", "b", "b"], "sales": [10, 30, 5, 5, 20]})

df["team_total"] = df.groupby("team")["sales"].transform("sum")
df["share"] = df["sales"] / df["team_total"]
df["rank_in_team"] = df.groupby("team")["sales"].rank(ascending=False)
df["zscore"] = df.groupby("team")["sales"].transform(lambda s: (s - s.mean()) / s.std())

df["team_total"].tolist()      # -> [40, 40, 30, 30, 30]
df["share"].round(2).tolist()  # -> [0.25, 0.75, 0.17, 0.17, 0.67]
df.groupby("team").cumcount().tolist()   # -> [0, 1, 0, 1, 2]   position within group
df.groupby("team")["sales"].shift(1).tolist()   # -> [nan, 10.0, nan, 5.0, 5.0]
```

## 5. `filter` و `apply` و top-n

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "b", "c", "c", "c"], "sales": [10, 30, 5, 1, 2, 3]})

# keep only groups that satisfy a condition
df.groupby("team").filter(lambda g: len(g) >= 2)["team"].unique().tolist()   # -> ['a', 'c']

# top-n rows per group
df.sort_values("sales", ascending=False).groupby("team").head(1)["sales"].tolist()   # -> [30, 5, 3]
df.loc[df.groupby("team")["sales"].idxmax(), "sales"].tolist()                      # -> [30, 5, 3]

# apply: arbitrary function per group (slowest; prefer agg/transform)
df.groupby("team")["sales"].apply(lambda s: s.max() - s.min()).to_dict()   # -> {'a': 20, 'b': 0, 'c': 2}
```

| Method | Output shape | Use |
|---|---|---|
| `agg` / reductions | One row per group | Summaries |
| `transform` | Same as input | Group features, normalisation, fill missing |
| `filter` | Subset of rows | Keep/drop whole groups |
| `apply` | Flexible | Anything else (slower) |

<div class="mld-quiz" data-answer="1">
<p class="q">تملا الـ price الناقص بمتوسط **الـ category بتاعته**.</p>
<button><code>df["price"].fillna(df["price"].mean())</code></button>
<button><code>df["price"].fillna(df.groupby("category")["price"].transform("mean"))</code></button>
<button><code>df.groupby("category").agg("mean")</code></button>
<p class="why">محتاج قيمة لكل صف، يعني transform.</p>
</div>

## 6. Pivot tables

```python
import pandas as pd

sales = pd.DataFrame({
    "region": ["N", "N", "S", "S", "N", "S"],
    "quarter": ["Q1", "Q2", "Q1", "Q2", "Q1", "Q1"],
    "revenue": [100, 150, 80, 120, 50, 30],
})

pt = sales.pivot_table(index="region", columns="quarter", values="revenue", aggfunc="sum", fill_value=0)
pt.loc["N"].to_dict()              # -> {'Q1': 150, 'Q2': 150}
pt.loc["S"].to_dict()              # -> {'Q1': 110, 'Q2': 120}

pt_tot = sales.pivot_table(index="region", columns="quarter", values="revenue",
                           aggfunc="sum", margins=True, margins_name="Total")
int(pt_tot.loc["Total", "Total"])  # -> 530

pd.crosstab(sales["region"], sales["quarter"]).loc["S"].to_dict()   # -> {'Q1': 2, 'Q2': 1}   counts
pd.crosstab(sales["region"], sales["quarter"], normalize="index").round(2).loc["S"].to_dict()   # -> {'Q1': 0.67, 'Q2': 0.33}
```

`margins=True` = صف وعمود الإجمالي. و `crosstab` = عدد أو نسب.

## 7. تجمّع بفئات وتواريخ

```python
import pandas as pd

df = pd.DataFrame({
    "age": [22, 35, 47, 51, 29],
    "spend": [100, 300, 250, 400, 150],
    "date": pd.to_datetime(["2026-01-05", "2026-01-20", "2026-02-03", "2026-02-28", "2026-03-10"]),
})

df.groupby(pd.cut(df["age"], [0, 30, 50, 100]), observed=True)["spend"].mean().tolist()   # -> [125.0, 275.0, 400.0]
df.groupby(df["date"].dt.month)["spend"].sum().to_dict()      # -> {1: 400, 2: 650, 3: 150}
df.groupby(pd.Grouper(key="date", freq="MS"))["spend"].sum().tolist()   # -> [400, 650, 150]
```

## Exercises

??? question "1. أعلى مرتب في كل قسم، ومين صاحبه؟"
    `df.loc[df.groupby("dept")["salary"].idxmax(), ["dept", "name", "salary"]]`

??? question "2. الناس اللي مرتبهم أعلى من متوسط قسمهم."
    ```python
    import pandas as pd
    df = pd.DataFrame({"n": ["a", "b", "c", "d"], "dept": ["x", "x", "y", "y"], "salary": [10, 30, 7, 5]})
    df[df["salary"] > df.groupby("dept")["salary"].transform("mean")]["n"].tolist()   # -> ['b', 'c']
    ```

## Quick recap

- [x] split ← apply ← combine.
- [x] named agg.
- [x] agg يصغّر، transform يحافظ.
- [x] size ضد count.
- [x] pivot_table و crosstab.

## Resources

- [Group by](https://pandas.pydata.org/docs/user_guide/groupby.html) · [Reshaping and pivot tables](https://pandas.pydata.org/docs/user_guide/reshaping.html)
