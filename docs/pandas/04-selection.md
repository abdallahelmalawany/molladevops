---
tags:
  - pandas
  - Python for ML
---

# Selecting & Filtering

!!! abstract "الدرس ده في 30 ثانية"
    - **`loc`** = بالاسم، والنهاية **داخلة**. **`iloc`** = بالرقم، والنهاية **مش** داخلة.
    - فلتر: `df[(df["a"] > 1) & (df["b"] == "x")]`. أقواس و `&`.
    - تعديل: **`df.loc[mask, "col"] = value`** في خطوة واحدة.
    - `df[mask]["col"] = value` **مابيعملش حاجة** في pandas 3.

الداتا بتاعتنا:

```python
import pandas as pd

df = pd.DataFrame(
    {
        "name": ["Ana", "Ben", "Cy", "Dee", "Eli"],
        "team": ["ops", "ml", "ops", "ml", "data"],
        "age": [25, 32, 41, 29, 35],
        "salary": [3200, 4100, 5000, 3900, 4500],
    },
    index=["e1", "e2", "e3", "e4", "e5"],
)
```

## 1. أعمدة

```python
import pandas as pd

df = pd.DataFrame({"name": ["Ana", "Ben"], "team": ["ops", "ml"], "age": [25, 32], "salary": [3200, 4100]})

df["age"]                   # one column  -> Series
df[["name", "age"]]         # list of columns -> DataFrame
type(df["age"]).__name__    # -> 'Series'
type(df[["age"]]).__name__  # -> 'DataFrame'
df.select_dtypes("number").columns.tolist()     # -> ['age', 'salary']
df.filter(like="a").columns.tolist()            # -> ['name', 'team', 'age', 'salary']
df.filter(regex="^s").columns.tolist()          # -> ['salary']
```

## 2. `loc` و `iloc`

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 290" role="img" aria-label="loc selects by label, iloc by position">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-hw" x="120" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="62" text-anchor="middle">name</text><rect class="vz-box vz-hw" x="203" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="62" text-anchor="middle">team</text><rect class="vz-box vz-hw" x="286" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="62" text-anchor="middle">age</text><rect class="vz-box vz-hw" x="369" y="40" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="62" text-anchor="middle">salary</text></g>
<g><rect class="vz-box vz-shell" x="60" y="78" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="85" y="100" text-anchor="middle">e1</text><rect class="vz-box vz-shell" x="60" y="115" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="85" y="137" text-anchor="middle">e2</text><rect class="vz-box vz-shell" x="60" y="152" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="85" y="174" text-anchor="middle">e3</text><rect class="vz-box vz-shell" x="60" y="189" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="85" y="211" text-anchor="middle">e4</text><rect class="vz-box vz-shell" x="60" y="226" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="85" y="248" text-anchor="middle">e5</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="120" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="100" text-anchor="middle">Ana</text><rect class="vz-box vz-app" x="203" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="100" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="286" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="100" text-anchor="middle">25</text><rect class="vz-box vz-app" x="369" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="100" text-anchor="middle">3200</text><rect class="vz-box vz-kernel" x="120" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="137" text-anchor="middle">Ben</text><rect class="vz-box vz-app" x="203" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="137" text-anchor="middle">ml</text><rect class="vz-box vz-app" x="286" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="137" text-anchor="middle">32</text><rect class="vz-box vz-app" x="369" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="137" text-anchor="middle">4100</text><rect class="vz-box vz-app" x="120" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="174" text-anchor="middle">Cy</text><rect class="vz-box vz-app" x="203" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="174" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="286" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="174" text-anchor="middle">41</text><rect class="vz-box vz-app" x="369" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="174" text-anchor="middle">5000</text><rect class="vz-box vz-app" x="120" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="211" text-anchor="middle">Dee</text><rect class="vz-box vz-app" x="203" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="211" text-anchor="middle">ml</text><rect class="vz-box vz-app" x="286" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="211" text-anchor="middle">29</text><rect class="vz-box vz-app" x="369" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="211" text-anchor="middle">3900</text><rect class="vz-box vz-app" x="120" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="248" text-anchor="middle">Eli</text><rect class="vz-box vz-app" x="203" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="248" text-anchor="middle">data</text><rect class="vz-box vz-app" x="286" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="248" text-anchor="middle">35</text><rect class="vz-box vz-app" x="369" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="248" text-anchor="middle">4500</text></g>
<g data-only="1"><text class="vz-label vz-mono" x="470" y="110" text-anchor="start">df.loc["e2", "name"]</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="140" text-anchor="start">row label, column label</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="120" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="100" text-anchor="middle">Ana</text><rect class="vz-box vz-app" x="203" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="100" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="286" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="100" text-anchor="middle">25</text><rect class="vz-box vz-app" x="369" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="100" text-anchor="middle">3200</text><rect class="vz-box vz-app" x="120" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="137" text-anchor="middle">Ben</text><rect class="vz-box vz-app" x="203" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="137" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="286" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="137" text-anchor="middle">32</text><rect class="vz-box vz-app" x="369" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="137" text-anchor="middle">4100</text><rect class="vz-box vz-app" x="120" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="174" text-anchor="middle">Cy</text><rect class="vz-box vz-app" x="203" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="174" text-anchor="middle">ops</text><rect class="vz-box vz-kernel" x="286" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="174" text-anchor="middle">41</text><rect class="vz-box vz-app" x="369" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="174" text-anchor="middle">5000</text><rect class="vz-box vz-app" x="120" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="211" text-anchor="middle">Dee</text><rect class="vz-box vz-app" x="203" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="211" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="286" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="211" text-anchor="middle">29</text><rect class="vz-box vz-app" x="369" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="211" text-anchor="middle">3900</text><rect class="vz-box vz-app" x="120" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="248" text-anchor="middle">Eli</text><rect class="vz-box vz-app" x="203" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="248" text-anchor="middle">data</text><rect class="vz-box vz-app" x="286" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="248" text-anchor="middle">35</text><rect class="vz-box vz-app" x="369" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="248" text-anchor="middle">4500</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="470" y="110" text-anchor="start">df.loc["e2":"e4", "age"]</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="140" text-anchor="start">e4 is included</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="120" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="100" text-anchor="middle">Ana</text><rect class="vz-box vz-app" x="203" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="100" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="286" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="100" text-anchor="middle">25</text><rect class="vz-box vz-app" x="369" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="100" text-anchor="middle">3200</text><rect class="vz-box vz-app" x="120" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="137" text-anchor="middle">Ben</text><rect class="vz-box vz-app" x="203" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="137" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="286" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="137" text-anchor="middle">32</text><rect class="vz-box vz-app" x="369" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="137" text-anchor="middle">4100</text><rect class="vz-box vz-app" x="120" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="174" text-anchor="middle">Cy</text><rect class="vz-box vz-app" x="203" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="174" text-anchor="middle">ops</text><rect class="vz-box vz-kernel" x="286" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="174" text-anchor="middle">41</text><rect class="vz-box vz-app" x="369" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="174" text-anchor="middle">5000</text><rect class="vz-box vz-app" x="120" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="211" text-anchor="middle">Dee</text><rect class="vz-box vz-app" x="203" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="211" text-anchor="middle">ml</text><rect class="vz-box vz-app" x="286" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="211" text-anchor="middle">29</text><rect class="vz-box vz-app" x="369" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="211" text-anchor="middle">3900</text><rect class="vz-box vz-app" x="120" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="248" text-anchor="middle">Eli</text><rect class="vz-box vz-app" x="203" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="248" text-anchor="middle">data</text><rect class="vz-box vz-app" x="286" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="248" text-anchor="middle">35</text><rect class="vz-box vz-app" x="369" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="248" text-anchor="middle">4500</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="470" y="110" text-anchor="start">df.iloc[1:3, 2]</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="140" text-anchor="start">position 3 is NOT included</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="120" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="100" text-anchor="middle">Ana</text><rect class="vz-box vz-app" x="203" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="100" text-anchor="middle">ops</text><rect class="vz-box vz-app" x="286" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="100" text-anchor="middle">25</text><rect class="vz-box vz-app" x="369" y="78" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="100" text-anchor="middle">3200</text><rect class="vz-box vz-kernel" x="120" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="137" text-anchor="middle">Ben</text><rect class="vz-box vz-kernel" x="203" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="137" text-anchor="middle">ml</text><rect class="vz-box vz-kernel" x="286" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="137" text-anchor="middle">32</text><rect class="vz-box vz-kernel" x="369" y="115" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="137" text-anchor="middle">4100</text><rect class="vz-box vz-kernel" x="120" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="174" text-anchor="middle">Cy</text><rect class="vz-box vz-kernel" x="203" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="174" text-anchor="middle">ops</text><rect class="vz-box vz-kernel" x="286" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="174" text-anchor="middle">41</text><rect class="vz-box vz-kernel" x="369" y="152" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="174" text-anchor="middle">5000</text><rect class="vz-box vz-app" x="120" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="211" text-anchor="middle">Dee</text><rect class="vz-box vz-app" x="203" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="211" text-anchor="middle">ml</text><rect class="vz-box vz-app" x="286" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="211" text-anchor="middle">29</text><rect class="vz-box vz-app" x="369" y="189" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="211" text-anchor="middle">3900</text><rect class="vz-box vz-kernel" x="120" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="160" y="248" text-anchor="middle">Eli</text><rect class="vz-box vz-kernel" x="203" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="243" y="248" text-anchor="middle">data</text><rect class="vz-box vz-kernel" x="286" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="326" y="248" text-anchor="middle">35</text><rect class="vz-box vz-kernel" x="369" y="226" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="248" text-anchor="middle">4500</text></g>
<g data-only="4"><text class="vz-label vz-mono" x="470" y="110" text-anchor="start">df[df["age"] &gt; 30]</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="140" text-anchor="start">a mask keeps whole rows</text></g>
</svg>
<ol class="mld-captions">
<li><b>loc</b>: [الصف, العمود] بالأسماء.</li>
<li>slice بالأسماء: <b>e4 داخلة</b>.</li>
<li><b>iloc</b> بالأرقام: زي Python، النهاية مش داخلة.</li>
<li>فلتر: الصفوف اللي الشرط فيها True.</li>
</ol>
</div>

| | `loc` | `iloc` |
|---|---|---|
| Selects by | **Labels** (index values, column names) | **Integer positions** (0-based) |
| Slice end | **Included** | Excluded (like Python) |
| Accepts | Labels, label lists, label slices, boolean masks, callables | Integers, lists, slices, boolean arrays |

```python
import pandas as pd

df = pd.DataFrame(
    {"name": ["Ana", "Ben", "Cy", "Dee", "Eli"], "team": ["ops", "ml", "ops", "ml", "data"],
     "age": [25, 32, 41, 29, 35], "salary": [3200, 4100, 5000, 3900, 4500]},
    index=["e1", "e2", "e3", "e4", "e5"],
)

df.loc["e2", "name"]                    # -> 'Ben'          single value
df.loc["e2"].to_dict()                  # -> {'name': 'Ben', 'team': 'ml', 'age': 32, 'salary': 4100}
df.loc["e2":"e4", "age"].tolist()       # -> [32, 41, 29]   end label INCLUDED
df.loc[["e1", "e5"], ["name", "team"]].shape   # -> (2, 2)
df.loc[:, "age":"salary"].columns.tolist()     # -> ['age', 'salary']

df.iloc[0, 0]                           # -> 'Ana'
df.iloc[1:3, 2].tolist()                # -> [32, 41]       end position EXCLUDED
df.iloc[-1].name                        # -> 'e5'           last row's label
df.iloc[[0, 2], [0, 3]].values.tolist() # -> [['Ana', 3200], ['Cy', 5000]]

df.at["e3", "salary"]                   # -> np.int64(5000)  fast scalar by label
df.iat[2, 3]                            # -> np.int64(5000)  fast scalar by position
```

<div class="mld-quiz" data-answer="1">
<p class="q">index من 0 لـ 9. <code>df.loc[0:3]</code> و <code>df.iloc[0:3]</code> كام صف؟</p>
<button>3 و 3</button>
<button>4 و 3</button>
<button>4 و 4</button>
<p class="why"><code>loc</code> بيشمل النهاية حتى لو الـ labels أرقام.</p>
</div>

## 3. الفلترة

```python
import pandas as pd

df = pd.DataFrame(
    {"name": ["Ana", "Ben", "Cy", "Dee", "Eli"], "team": ["ops", "ml", "ops", "ml", "data"],
     "age": [25, 32, 41, 29, 35], "salary": [3200, 4100, 5000, 3900, 4500]},
    index=["e1", "e2", "e3", "e4", "e5"],
)

df[df["age"] > 30]["name"].tolist()                          # -> ['Ben', 'Cy', 'Eli']
df.loc[(df["team"] == "ml") & (df["salary"] > 4000), "name"].tolist()   # -> ['Ben']
df.loc[(df["team"] == "data") | (df["age"] < 26), "name"].tolist()      # -> ['Ana', 'Eli']
df.loc[~df["team"].isin(["ops", "ml"]), "name"].tolist()     # -> ['Eli']
df.loc[df["age"].between(29, 35), "name"].tolist()           # -> ['Ben', 'Dee', 'Eli']
df.loc[df["name"].str.startswith("D"), "age"].tolist()       # -> [29]
df.loc[df["salary"] == df["salary"].max(), "name"].item()    # -> 'Cy'
```

### `query`

```python
import pandas as pd

df = pd.DataFrame({"name": ["Ana", "Ben", "Cy"], "team": ["ops", "ml", "ops"], "age": [25, 32, 41]})

df.query("age > 30 and team == 'ops'")["name"].tolist()      # -> ['Cy']
min_age = 30
df.query("age >= @min_age")["name"].tolist()                 # -> ['Ben', 'Cy']   @ = Python variable
df.query("team in ['ml', 'data']")["name"].tolist()          # -> ['Ben']
```

### `pd.col` (جديدة في pandas 3)

```python
import pandas as pd

df = pd.DataFrame({"name": ["Ana", "Ben", "Cy"], "age": [25, 32, 41], "salary": [3200, 4100, 5000]})

df.loc[pd.col("age") > 30, "name"].tolist()                  # -> ['Ben', 'Cy']
df.assign(monthly=pd.col("salary") / 12)["monthly"].round(1).tolist()   # -> [266.7, 341.7, 416.7]

# pandas 3.1: select columns and filter rows with expressions
df.select("name", age_months=pd.col("age") * 12).columns.tolist()   # -> ['name', 'age_months']
df.filter(pd.col("salary") >= 4100)["name"].tolist()          # -> ['Ben', 'Cy']
```

حلوة في الـ chains: مابتكررش اسم الـ DataFrame ومش محتاج lambda.

## 4. قيم بشروط

```python
import pandas as pd
import numpy as np

s = pd.Series([5, -2, 8, -1])
s.where(s > 0).tolist()            # -> [5.0, nan, 8.0, nan]   keep where True, else NaN
s.where(s > 0, 0).tolist()         # -> [5, 0, 8, 0]
s.mask(s > 0, 0).tolist()          # -> [0, -2, 0, -1]          replace where True
s.clip(lower=0).tolist()           # -> [5, 0, 8, 0]

df = pd.DataFrame({"score": [45, 72, 88]})
df["grade"] = np.select([df["score"] >= 85, df["score"] >= 60], ["A", "B"], default="C")
df["grade"].tolist()               # -> ['C', 'B', 'A']
df["pass"] = np.where(df["score"] >= 60, "yes", "no")
df["pass"].tolist()                # -> ['no', 'yes', 'yes']
```

## 5. التعديل

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 240" role="img" aria-label="Chained assignment writes to a copy">
<marker id="m042" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="70" width="150" height="70" rx="3"/><text class="vz-label" x="105" y="110" text-anchor="middle">df</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="290" y="70" width="170" height="70" rx="3"/><text class="vz-label" x="375" y="101.5" text-anchor="middle">df[mask]</text><text class="vz-sub" x="375" y="119.5" text-anchor="middle">a new object</text></g>
<g data-only="2"><polyline class="vz-arrow" points="180,105 287,105" marker-end="url(#m042)"/></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="290" y="70" width="170" height="70" rx="3"/><text class="vz-label" x="375" y="101.5" text-anchor="middle">df[mask]</text><text class="vz-sub" x="375" y="119.5" text-anchor="middle">salary = 0</text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="540" y="70" width="150" height="70" rx="3"/><text class="vz-label" x="615" y="110" text-anchor="middle">thrown away</text></g>
<g data-only="3"><polyline class="vz-arrow" points="180,105 287,105" marker-end="url(#m042)"/></g>
<g data-only="3"><polyline class="vz-arrow" points="460,105 537,105" marker-end="url(#m042)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="105" y="175" text-anchor="middle">unchanged!</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="290" y="70" width="330" height="70" rx="3"/><text class="vz-label" x="455" y="110" text-anchor="middle">df.loc[mask, "salary"] = 0</text></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="287,105 183,105" marker-end="url(#m042)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="105" y="175" text-anchor="middle">updated</text></g>
</svg>
<ol class="mld-captions">
<li>عندك <code>df</code>.</li>
<li><code>df[mask]</code> بيرجّع object جديد.</li>
<li>غيّرت فيه؟ اتغير الجديد واترمى. <b>df زي ما هو</b>.</li>
<li><code>loc</code> واحدة: الصفوف والعمود مع بعض، على df نفسه.</li>
</ol>
</div>

```python
import pandas as pd

df = pd.DataFrame({"name": ["Ana", "Ben", "Cy"], "age": [25, 32, 41], "salary": [3200, 4100, 5000]})

df["bonus"] = df["salary"] * 0.1                      # new column
df.loc[df["age"] > 30, "salary"] = 6000               # conditional update (one indexer!)
df.loc[0, "name"] = "Anna"                            # single cell
df.insert(1, "id", [101, 102, 103])                   # insert at position
df.columns.tolist()                                   # -> ['name', 'id', 'age', 'salary', 'bonus']
df["salary"].tolist()                                 # -> [3200, 6000, 6000]
```

<div class="mld-quiz" data-answer="1">
<p class="q">عايز تدي فريق ml زيادة 10%.</p>
<button><code>df[df.team == "ml"]["salary"] *= 1.1</code></button>
<button><code>df.loc[df["team"] == "ml", "salary"] *= 1.1</code></button>
<button><code>df["salary"][df.team == "ml"] *= 1.1</code></button>
<p class="why">الأولى والتالتة chained، ومفيش حاجة هتتغير.</p>
</div>

## 6. عينة وأكبر/أصغر

```python
import pandas as pd

df = pd.DataFrame({"x": range(100)})
df.sample(n=5, random_state=42).shape          # -> (5, 1)
len(df.sample(frac=0.2, random_state=42))      # -> 20
df.nlargest(3, "x")["x"].tolist()              # -> [99, 98, 97]
df.nsmallest(2, "x")["x"].tolist()             # -> [0, 1]
```

## Exercises

??? question "1. الناس من Cairo أو Giza وسنهم بين 25 و 35: الاسم والمرتب بس."
    `df.loc[df["city"].isin(["Cairo", "Giza"]) & df["age"].between(25, 35), ["name", "salary"]]`

??? question "2. `df[df.a > 1 & df.b < 5]` بيطلع error."
    ناقص أقواس: `(df.a > 1) & (df.b < 5)`.

## Quick recap

- [x] loc شامل، iloc لأ.
- [x] `& | ~` وأقواس، `isin`, `between`, `query`.
- [x] `pd.col("x")`.
- [x] تعديل = `loc` واحدة.

## Resources

- [Indexing and selecting](https://pandas.pydata.org/docs/user_guide/indexing.html)
