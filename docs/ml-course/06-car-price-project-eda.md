---
tags:
  - Machine learning
  - ML Course
  - Regression
  - Hands-on labs
---

# Car-Price Project: Prep & EDA

<span class="exam-tag">Lessons 2.1 – 2.3</span>

!!! abstract "الدرس ده في 30 ثانية"
    - المشروع: **نقترح سعر** لعربية. regression.
    - التنضيف في function واحدة: **`prepare()`**. تشغّلها مرتين، نفس النتيجة.
    - **EDA** = اتفرج قبل ما تدرّب. كل عمود، والناقص، والـ target.
    - السعر ذيله طويل ← درّب على **`log1p(price)`**، ورجّع بـ **`expm1`**.
    - اكتب اللي اكتشفته في **data-quality log**.

## 1. المشروع (2.1) {#project}

موقع لبيع العربيات. البايع مش عارف يحط كام: غالي ماتتباعش، رخيص يخسر. عايزين نقترحله سعر.

| Step | For this project |
|---|---|
| Business understanding | Help sellers set a good price → faster sales, happier users |
| Data understanding | 11,914 cars with features + MSRP (this lesson) |
| Data preparation | Clean names / text, handle missing values, build `X` and `y` (this lesson + next) |
| Modeling | **Linear regression**, implemented from scratch with NumPy |
| Evaluation | **RMSE** on a validation set |
| Deployment | Later modules (web service, Docker, Kubernetes) |

<div class="mld-stepper" data-interval="2400">
<svg viewBox="0 0 720 220" role="img" aria-label="The plan for module 2">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="20" y="70" width="120" height="70" rx="3"/><text class="vz-label" x="80" y="101.5" text-anchor="middle">prepare + EDA</text><text class="vz-sub" x="80" y="119.5" text-anchor="middle">you are here</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="165" y="70" width="100" height="70" rx="3"/><text class="vz-label" x="215" y="101.5" text-anchor="middle">split</text><text class="vz-sub" x="215" y="119.5" text-anchor="middle">2.4</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="140,105 162,105" marker-end="url(#m061)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="290" y="70" width="120" height="70" rx="3"/><text class="vz-label" x="350" y="101.5" text-anchor="middle">linear regr.</text><text class="vz-sub" x="350" y="119.5" text-anchor="middle">from scratch</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="265,105 287,105" marker-end="url(#m061)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="435" y="70" width="80" height="70" rx="3"/><text class="vz-label" x="475" y="110" text-anchor="middle">RMSE</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="410,105 432,105" marker-end="url(#m061)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-shell" x="540" y="70" width="160" height="70" rx="3"/><text class="vz-label" x="620" y="101.5" text-anchor="middle">features,</text><text class="vz-sub" x="620" y="119.5" text-anchor="middle">regularization</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="515,105 537,105" marker-end="url(#m061)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="185" text-anchor="middle">it is all NumPy and X @ w</text></g>
</svg>
<ol class="mld-captions">
<li>النهارده.</li>
<li>validation framework.</li>
<li>هنكتب linear regression <b>بإيدينا</b> مش scikit-learn، علشان تفهم جواها إيه.</li>
<li>نقيس الغلط.</li>
<li>ونحسّن.</li>
</ol>
</div>

## 2. التحضير (2.2) {#prepare}

```bash
wget https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv
# or: curl -O <same URL>
```

في [الدرس 1.9](04-pandas-car-price.md) نضفنا بخلايا متفرقة. في مشروع: **function**.

```python
import pandas as pd

def prepare(df: pd.DataFrame) -> pd.DataFrame:
    """Normalise column names and text values: lowercase, spaces -> underscores."""
    df = df.copy()
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    for col in df.select_dtypes("str").columns:
        df[col] = df[col].str.lower().str.replace(" ", "_")
    return df

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = prepare(pd.read_csv(URL))

df.shape                                         # -> (11914, 16)
df.columns[:4].tolist()                          # -> ['make', 'model', 'year', 'engine_fuel_type']
df.loc[0, ["make", "vehicle_style"]].tolist()    # -> ['bmw', 'coupe']

prepare(df).equals(df)                           # -> True   running it twice changes nothing
```

آخر سطر مهم: شغّلها مرتين، نفس النتيجة = **idempotent**. زي Ansible و Terraform.

(الفيديو بيستخدم `dtypes == 'object'`. في pandas 3: [`select_dtypes("str")`](../pandas/15-pandas3-migration.md#2-default-string-dtype-str).)

<div class="mld-quiz" data-answer="1">
<p class="q">ليه <code>prepare()</code> function ومش خلايا في notebook؟</p>
<button>شكلها أحلى</button>
<button>نفس الكود هيشتغل على العربية الجديدة وقت التوقع</button>
<button>أسرع</button>
<p class="why">التدريب والـ serving لازم ينضفوا **بنفس الطريقة**، وإلا training–serving skew.</p>
</div>

## 3. EDA (2.3) {#eda}

### كل عمود

```python
import pandas as pd

def prepare(df):
    df = df.copy()
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    for col in df.select_dtypes("str").columns:
        df[col] = df[col].str.lower().str.replace(" ", "_")
    return df

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = prepare(pd.read_csv(URL))

for col in df.columns[:3]:
    print(col, df[col].unique()[:5].tolist(), df[col].nunique())
# make ['bmw', 'audi', 'fiat', 'mercedes-benz', 'chrysler'] 48
# model ['1_series_m', '1_series', '100', '124_spider', '190-class'] 914
# year [2011, 2012, 2013, 1992, 1993] 28

df[["make", "model", "vehicle_size", "vehicle_style", "transmission_type"]].nunique().to_dict()
# -> {'make': 48, 'model': 914, 'vehicle_size': 3, 'vehicle_style': 16, 'transmission_type': 5}
```

**Cardinality** = عدد القيم المختلفة. `vehicle_size` فيه 3: سهل. `model` فيه **914**: صعب، لأن أغلبهم ظهر كام مرة بس.

### الـ target {#long-tail}

أهم رسمة في أي مشروع regression:

```python
# no-run  (plotting)
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np

sns.histplot(df.msrp, bins=50)                         # all prices
sns.histplot(df.msrp[df.msrp < 100_000], bins=50)      # zoom in
sns.histplot(np.log1p(df.msrp), bins=50)               # log-transformed
```

![توزيع السعر: كله، ومقرّب، وبعد log](img/msrp-distribution.png)

1. **شمال**: كله محشور في أول عمود. كام عربية بـ 2 مليون مدّوا المحور. **ذيل طويل**.
2. **النص** (< 100 ألف): أغلبهم 15–50 ألف. وفيه عمود غريب على الشمال: الـ 2000 دولار.
3. **يمين** (`log1p`): شكل جرس. الـ 2000 لسه لوحدهم عند 7.6.

```python
import pandas as pd
import numpy as np

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")

df["msrp"].quantile([0.5, 0.9, 0.99]).round(0).tolist()   # -> [29995.0, 65080.0, 284488.0]
round(float(df["msrp"].mean())), float(df["msrp"].median())   # -> (40595, 29995.0)   mean pulled up by the tail

round(float(df["msrp"].skew()), 2)               # -> 11.77   skewness: 0 = symmetric
round(float(np.log1p(df["msrp"]).skew()), 2)     # -> -0.92   much better after the log
```

الـ mean أكبر بكتير من الـ median = **ذيل على اليمين**. علامة سريعة من غير رسم.

### ليه الذيل مشكلة؟

الـ linear regression بيقلل **مربع** الغلط:

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="One supercar dominates the squared error">
<marker id="m062" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="60" width="260" height="60" rx="3"/><text class="vz-label" x="170" y="86.5" text-anchor="middle">1,000 normal cars</text><text class="vz-sub" x="170" y="104.5" text-anchor="middle">off by 3,000 each</text></g>
<g data-step="1" class="keep"><text class="vz-label vz-mono" x="40" y="150" text-anchor="start">1000 x 3000^2 = 9 billion</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="400" y="60" width="260" height="60" rx="3"/><text class="vz-label" x="530" y="86.5" text-anchor="middle">1 Bugatti</text><text class="vz-sub" x="530" y="104.5" text-anchor="middle">off by 1,000,000</text></g>
<g data-step="2" class="keep"><text class="vz-label vz-mono" x="400" y="150" text-anchor="start">1 x 1000000^2 = 1000 billion</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="205" text-anchor="middle">the model bends to please one car</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="205" text-anchor="middle">after log1p: every error is a percentage</text></g>
</svg>
<ol class="mld-captions">
<li>ألف عربية عادية، كل واحدة الغلط فيها 3 آلاف.</li>
<li>عربية <b>واحدة</b> الغلط فيها مليون. 100 مرة أكبر من الألف مجتمعين.</li>
<li>فالـ model هيظبط نفسه عليها ويبوّظ الباقي.</li>
<li>الـ log بيخلي الغلط <b>نسبة</b>. 10% على رخيصة زي 10% على غالية.</li>
</ol>
</div>

| Price | log1p(price) |
|---|---|
| $2,000 | 7.6 |
| $30,000 | 10.3 |
| $300,000 | 12.6 |
| $2,000,000 | 14.5 |

```python
import numpy as np

np.log1p([0, 1, 9, 99]).round(3).tolist()   # -> [0.0, 0.693, 2.303, 4.605]
round(float(np.expm1(np.log1p(25_000))), 6) # -> 25000.0   expm1 undoes log1p
```

`log1p` = `log(1 + x)`. الـ +1 علشان `log(0)` = −∞.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ model رجّع 10.3 كسعر. إيه اللي نسيته؟</p>
<button><code>log1p</code></button>
<button><code>expm1</code></button>
<button>الـ bias</button>
<p class="why">ده log السعر. <code>np.expm1(10.3)</code> ≈ 29,700 دولار.</p>
</div>

### الناقص، وليه

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")
df["engine_fuel_type"] = df["engine_fuel_type"].str.lower().str.replace(" ", "_")

missing = df.isna().sum()
missing[missing > 0].to_dict()
# -> {'engine_fuel_type': 3, 'engine_hp': 69, 'engine_cylinders': 30, 'number_of_doors': 6, 'market_category': 3742}

df[df["engine_hp"].isna()]["engine_fuel_type"].value_counts().head(2).to_dict()   # -> {'electric': 44, 'regular_unleaded': 14}
df[df["engine_fuel_type"] == "electric"]["engine_cylinders"].value_counts(dropna=False).to_dict()   # -> {0.0: 56, nan: 10}
```

اكتشاف: أغلب الـ HP الناقص **عربيات كهربا**. يعني ناقص **ليه سبب**، مش صدفة. افتكرها وإنت بتملا.

### العلاقة بالسعر

![السعر حسب الحجم، والسعر مع قوة الموتور](img/msrp-vs-features.png)

قوة الموتور: كل ما تزيد السعر يزيد. feature قوية. والخط المسطح تحت؟ الـ 2000 دولار تاني.

<div class="mld-quiz" data-answer="2">
<p class="q">لقيت 1,036 عربية بـ 2000 دولار بالظبط. تعمل إيه؟</p>
<button>تمسحهم على طول</button>
<button>تتجاهلهم</button>
<button>تسجّلها، وتسأل، وتاخد قرار مكتوب</button>
<p class="why">ممكن تكون قيمة وهمية. القرار يبان لأي حد ييجي بعدك.</p>
</div>

### الـ data-quality log

| Finding | Evidence | Decision (for now) |
|---|---|---|
| Target has a long tail | skew 11.77; max $2M vs median $30k | Predict `log1p(msrp)` |
| 1,036 cars priced at exactly $2,000 (all 1990–2000) | spike in every plot | Keep, but note it — likely a placeholder price |
| `engine_hp` missing for 69 cars, mostly electric | `isna()` + `value_counts` | Fill with 0 for the baseline; revisit |
| `market_category` missing for 3,742 cars and holds comma-separated lists | `"luxury,performance"` | Leave out of the first model |
| 715 exact duplicate rows | `df.duplicated().sum()` | Keep (course does); be aware they can sit in both train and test |
| `model` has 914 distinct values | `nunique()` | Not used directly at first |

## EDA checklist

- [ ] `shape`, `dtypes`, `head().T`
- [ ] كل عمود: عينة + `nunique()`
- [ ] الناقص، و**ليه**
- [ ] توزيع الـ **target** (وجرّب log)
- [ ] قيم غريبة: min / max / spikes
- [ ] مكرر
- [ ] العلاقة مع الـ target
- [ ] اكتب القرارات

## عين الـ MLOps

- `prepare()` في module `.py`، بـ test، ومستوردة في التدريب والـ API.
- الـ API لازم يعمل `expm1` قبل ما يرجّع السعر. اكتب test end-to-end.
- اكتشافات الـ EDA ← **validation rules**: السعر > 0، السنة معقولة، الحجم من 3 قيم.
- version للداتا مع الـ model.

## أخطاء شائعة

| Mistake | Better |
|---|---|
| Training straight away without looking at the target | Plot the target first; long tails need a transform |
| Using `np.log` on data that can be 0 | `np.log1p` / `np.expm1` |
| Forgetting to convert predictions back with `expm1` | The model predicts logs; users want dollars |
| Treating missing values as random noise | Ask *why* they're missing (electric cars have no HP value here) |
| Cleaning code only in notebook cells | One `prepare()` function, reused for training and serving |
| Not writing down EDA findings | Keep a data-quality log with decisions |

## Exercises

??? question "1. الذيل الطويل بيأذي linear regression ليه؟"
    مربع الغلط على القيم الضخمة بيسيطر، فالـ model بيخدم الاستثناءات.

??? question "2. mean = 40,595 و median = 29,995. استنتجت إيه من غير رسم؟"
    قيم كبيرة قليلة شادة المتوسط. ذيل يمين.

??? question "3. تملا HP للعربيات الكهربا بـ median. إيه المشكلة؟"
    بتقول للـ model إنها عربية بنزين متوسطة. الأحسن قيمة خاصة (0) + عمود `is_electric`.

??? question "4. زوّد test لـ `prepare`."
    ```python
    # no-run
    def test_prepare_is_idempotent():
        once = prepare(raw)
        assert prepare(once).equals(once)
        assert all(c == c.lower() and " " not in c for c in once.columns)
    ```

## Quick recap

- [x] regression، والتقييم RMSE.
- [x] `prepare()` idempotent.
- [x] EDA قبل أي model.
- [x] `log1p` رايح، `expm1` راجع.
- [x] data-quality log.

الجاي: 2.4 الـ validation framework.

## Resources

- [Playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) 2.1 – 2.3 · [Module 2 notes](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/02-regression) · [Bookcamp chapter 2](https://livebook.manning.com/book/machine-learning-bookcamp/chapter-2)
- [Google: Numerical data](https://developers.google.com/machine-learning/crash-course/numerical-data) · [seaborn: Distributions](https://seaborn.pydata.org/tutorial/distributions.html) · [`numpy.log1p`](https://numpy.org/doc/stable/reference/generated/numpy.log1p.html)
