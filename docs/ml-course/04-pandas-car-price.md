---
tags:
  - Machine learning
  - ML Course
  - pandas
  - Hands-on labs
---

# pandas: Car-Price Practice

<span class="exam-tag">Lesson 1.9</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الجزء 1: أساس pandas على جدول 5 صفوف.
    - الجزء 2: داتا حقيقية، **11,914 عربية**. نفس داتا الموديول الجاي.
    - نضّف الأسماء والنصوص ← دوّر على الناقص ← بص على الـ target.
    - الأسعار ليها **ذيل طويل** ← استخدم `log1p`.
    - الجزء 3: 8 تمارين.

## الجزء 1: الأساس

لو خلصت [كورس pandas](../pandas/index.md)، عدّي على [الجزء 2](#part-2).

### DataFrame و Series

```python
import pandas as pd

data = [
    ["Nissan", "Stanza", 1991, 138, 4, "MANUAL", "sedan", 2000],
    ["Hyundai", "Sonata", 2017, None, 4, "AUTOMATIC", "Sedan", 27150],
    ["Lotus", "Elise", 2010, 218, 4, "MANUAL", "convertible", 54990],
    ["GMC", "Acadia", 2017, 194, 4, "AUTOMATIC", "4dr SUV", 34450],
    ["Nissan", "Frontier", 2017, 261, 6, "MANUAL", "Pickup", 32340],
]
columns = ["Make", "Model", "Year", "Engine HP", "Engine Cylinders",
           "Transmission Type", "Vehicle_Style", "MSRP"]

df = pd.DataFrame(data, columns=columns)
df.shape                    # -> (5, 8)    rows × columns
df["Make"].tolist()         # -> ['Nissan', 'Hyundai', 'Lotus', 'GMC', 'Nissan']
type(df["Make"]).__name__   # -> 'Series'  one column = a Series
df[["Make", "MSRP"]].shape  # -> (5, 2)    list of columns → DataFrame
```

### أعمدة

```python
import pandas as pd

df = pd.DataFrame({"Make": ["Nissan", "Lotus"], "MSRP": [2000, 54990]})
df["price_k"] = df["MSRP"] / 1000              # new column from existing ones
df["price_k"].tolist()                         # -> [2.0, 54.99]
df = df.drop(columns=["price_k"])              # remove it (returns a new DataFrame)
df.columns.tolist()                            # -> ['Make', 'MSRP']
```

### صفوف

```python
import pandas as pd

df = pd.DataFrame({"Make": ["Nissan", "Hyundai", "Lotus"], "Year": [1991, 2017, 2010]},
                  index=["a", "b", "c"])
df.loc["b", "Make"]           # -> 'Hyundai'   by label
df.iloc[0]["Year"]            # -> np.int64(1991)   by position
df.reset_index(drop=True).index.tolist()   # -> [0, 1, 2]   back to a 0..n-1 index
```

بعد الفلترة أو اللخبطة الـ index بيبقى فيه فراغات. `reset_index(drop=True)`.

### فلترة

```python
import pandas as pd

df = pd.DataFrame({
    "Make": ["Nissan", "Hyundai", "Lotus", "GMC", "Nissan"],
    "Year": [1991, 2017, 2010, 2017, 2017],
    "MSRP": [2000, 27150, 54990, 34450, 32340],
})
(2026 - df["Year"]).tolist()                                   # -> [35, 9, 16, 9, 9]   car age
df[df["Year"] >= 2015]["Make"].tolist()                        # -> ['Hyundai', 'GMC', 'Nissan']
df[(df["Make"] == "Nissan") & (df["Year"] >= 2015)].shape[0]   # -> 1    & = and, | = or
```

### نصوص

```python
import pandas as pd

s = pd.Series(["Sedan", "sedan", "4dr SUV"])
s.str.lower().tolist()                          # -> ['sedan', 'sedan', '4dr suv']
s.str.lower().str.replace(" ", "_").tolist()    # -> ['sedan', 'sedan', '4dr_suv']
s.str.lower().nunique()                         # -> 2    "Sedan" and "sedan" are now the same
```

### ملخص و ناقص و groupby

```python
import pandas as pd

df = pd.DataFrame({"Make": ["Nissan", "Hyundai", "Lotus", "GMC", "Nissan"],
                   "MSRP": [2000, 27150, 54990, 34450, 32340]})
float(df["MSRP"].mean())               # -> 30186.0
float(df["MSRP"].median())             # -> 32340.0
df["Make"].nunique()                   # -> 4
df["Make"].value_counts().to_dict()    # -> {'Nissan': 2, 'Hyundai': 1, 'Lotus': 1, 'GMC': 1}
df.describe().loc["max", "MSRP"]       # -> np.float64(54990.0)
```

```python
import pandas as pd

df = pd.DataFrame({"Engine HP": [138, None, 218], "Doors": [4, 4, None]})
df.isna().sum().to_dict()                       # -> {'Engine HP': 1, 'Doors': 1}
df["Engine HP"].fillna(0).tolist()              # -> [138.0, 0.0, 218.0]
df.dropna().shape[0]                            # -> 1    only one row has no missing values
```

```python
import pandas as pd

df = pd.DataFrame({
    "Transmission": ["MANUAL", "AUTOMATIC", "MANUAL", "AUTOMATIC", "MANUAL"],
    "MSRP": [2000, 27150, 54990, 34450, 32340],
})
df.groupby("Transmission")["MSRP"].mean().to_dict()   # -> {'AUTOMATIC': 30800.0, 'MANUAL': 29776.666666666668}
df.groupby("Transmission")["MSRP"].agg(["min", "max"]).loc["MANUAL"].tolist()   # -> [2000, 54990]
```

### لـ NumPy

```python
import pandas as pd

df = pd.DataFrame({"Year": [1991, 2017], "Engine HP": [138, 218], "MSRP": [2000, 54990]})
X = df[["Year", "Engine HP"]].to_numpy()
y = df["MSRP"].to_numpy()
X.shape, y.shape                 # -> ((2, 2), (2,))   2-D features, 1-D target
df.to_dict(orient="records")[0]  # -> {'Year': 1991, 'Engine HP': 138, 'MSRP': 2000}
```

`to_dict(orient="records")` هتقابلك تاني مع `DictVectorizer` ومع الـ API.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>Sedan</code> و <code>sedan</code> و <code>sedan </code> في عمود واحد. <code>nunique()</code>؟</p>
<button>1</button>
<button>3</button>
<button>2</button>
<p class="why">pandas شايفهم 3 حاجات. <code>.str.lower().str.strip()</code> الأول.</p>
</div>

## الجزء 2: الداتا الحقيقية {#part-2}

الهدف نتوقع **MSRP** (السعر).

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 220" role="img" aria-label="From the CSV to X and y">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="75" y="101.5" text-anchor="middle">data.csv</text><text class="vz-sub" x="75" y="119.5" text-anchor="middle">11,914 cars</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="165" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="220" y="101.5" text-anchor="middle">names</text><text class="vz-sub" x="220" y="119.5" text-anchor="middle">engine_hp</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="130,105 162,105" marker-end="url(#m041)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="310" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="365" y="101.5" text-anchor="middle">missing</text><text class="vz-sub" x="365" y="119.5" text-anchor="middle">find them</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="275,105 307,105" marker-end="url(#m041)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="455" y="70" width="110" height="70" rx="3"/><text class="vz-label" x="510" y="101.5" text-anchor="middle">target</text><text class="vz-sub" x="510" y="119.5" text-anchor="middle">log1p</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="420,105 452,105" marker-end="url(#m041)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="600" y="45" width="100" height="50" rx="3"/><text class="vz-label" x="650" y="75" text-anchor="middle">X</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="600" y="120" width="100" height="50" rx="3"/><text class="vz-label" x="650" y="150" text-anchor="middle">y</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="565,95 597,75" marker-end="url(#m041)"/></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="565,115 597,140" marker-end="url(#m041)"/></g>
</svg>
<ol class="mld-captions">
<li>حمّل.</li>
<li>وحّد الأسماء والنصوص.</li>
<li>شوف الناقص فين.</li>
<li>افهم الـ target.</li>
<li>وسلّم X و y.</li>
</ol>
</div>

### حمّل

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)

df.shape                # -> (11914, 16)
df.columns[:5].tolist() # -> ['Make', 'Model', 'Year', 'Engine Fuel Type', 'Engine HP']
```

في الشغل حمّل الملف **مرة** (`wget`) واقراه محلي. لو الأصل اتغير، نتايجك هتتغير وإنت مش عارف.

### 1. الأسماء والنصوص

كله lowercase، والمسافات `_`:

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)

df.columns = df.columns.str.lower().str.replace(" ", "_")

strings = df.select_dtypes("str").columns.tolist()     # text columns
strings
# -> ['make', 'model', 'engine_fuel_type', 'transmission_type', 'driven_wheels', 'market_category', 'vehicle_size', 'vehicle_style']

for col in strings:
    df[col] = df[col].str.lower().str.replace(" ", "_")

df.loc[0, ["make", "model", "transmission_type"]].tolist()   # -> ['bmw', '1_series_m', 'manual']
```

!!! info "الفيديو قديم"
    الفيديو بيكتب `df.dtypes == 'object'`. في pandas 3 النص نوعه [`str`](../pandas/15-pandas3-migration.md#2-default-string-dtype-str).

### 2. بص

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")

df.select_dtypes("number").columns.tolist()
# -> ['year', 'engine_hp', 'engine_cylinders', 'number_of_doors', 'highway_mpg', 'city_mpg', 'popularity', 'msrp']

df["make"].nunique()                    # -> 48
df["year"].min(), df["year"].max()      # -> (np.int64(1990), np.int64(2017))
df["transmission_type"].value_counts().to_dict()
# -> {'AUTOMATIC': 8266, 'MANUAL': 2935, 'AUTOMATED_MANUAL': 626, 'DIRECT_DRIVE': 68, 'UNKNOWN': 19}
```

`df.head().T` (مقلوب): أسهل في القراية مع أعمدة كتير.

### 3. الناقص

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")

missing = df.isna().sum()
missing[missing > 0].sort_values(ascending=False).to_dict()
# -> {'market_category': 3742, 'engine_hp': 69, 'engine_cylinders': 30, 'number_of_doors': 6, 'engine_fuel_type': 3}
```

### 4. الـ target

```python
import pandas as pd
import numpy as np

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")

df["msrp"].describe()[["min", "50%", "max"]].tolist()   # -> [2000.0, 29995.0, 2065902.0]
df.loc[df["msrp"].idxmax(), ["make", "model"]].tolist() # -> ['Bugatti', 'Veyron 16.4']
round(float((df["msrp"] > 100_000).mean()), 3)          # -> 0.054   only 5% of cars cost > $100k

round(float(df["msrp"].skew()), 2)                      # -> 11.77   very skewed
price_logs = np.log1p(df["msrp"])                       # log(1 + price)
round(float(price_logs.skew()), 2)                      # -> -0.92   much closer to symmetric
```

أغلب العربيات 20–40 ألف دولار، وكام واحدة بالملايين. القليل ده هيشد الـ model كله ناحيته. الحل: توقع **`log1p(price)`**، ورجّعه بـ `expm1`. (الرسم في [الدرس الجاي](06-car-price-project-eda.md#long-tail).)

!!! warning "2000 بالظبط؟"
    1,036 عربية سعرهم **2000** بالظبط، وكلهم 1990–2000. شكلها قيمة وهمية. لاحظ واكتبها.

<div class="mld-quiz" data-answer="1">
<p class="q">العمود اللي أقوى علاقة بالسعر؟</p>
<button>year</button>
<button>engine_hp</button>
<button>highway_mpg</button>
<p class="why">0.66 (شوف الكود الجاي). بس الـ correlation بيقيس علاقة خطية بس.</p>
</div>

### 5. أسئلة

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")
df["vehicle_size"] = df["vehicle_size"].str.lower()

df.groupby("vehicle_size")["msrp"].median().to_dict()
# -> {'compact': 23580.0, 'large': 39380.0, 'midsize': 32785.0}

df[["engine_hp", "year", "highway_mpg"]].corrwith(df["msrp"]).round(2).to_dict()
# -> {'engine_hp': 0.66, 'year': 0.23, 'highway_mpg': -0.16}
```

### 6. سلّم للـ ML

```python
import pandas as pd
import numpy as np

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")

base = ["engine_hp", "engine_cylinders", "highway_mpg", "city_mpg", "popularity"]
X = df[base].fillna(0).to_numpy()
y = np.log1p(df["msrp"].to_numpy())

X.shape, y.shape      # -> ((11914, 5), (11914,))
int(np.isnan(X).sum())  # -> 0
```

دي **بالظبط** بداية الموديول الجاي. وبعدها `X @ w` من [الدرس اللي فات](03-environment-numpy-linear-algebra.md#3-linear-algebra-refresher-18).

## الجزء 3: Exercises

??? example "شغّل ده الأول"

    ```python
    import pandas as pd
    import numpy as np

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    for col in df.select_dtypes("str").columns:
        df[col] = df[col].str.lower().str.replace(" ", "_")
    df.shape   # -> (11914, 16)
    ```

**1.** أكتر 3 ماركات عدداً؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["make"] = df["make"].str.lower()

    df["make"].value_counts().head(3).to_dict()   # -> {'chevrolet': 1123, 'ford': 881, 'volkswagen': 809}
    ```

**2.** كام model مختلف لـ Toyota؟ ومتوسط سعرهم؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["make"] = df["make"].str.lower()

    toyota = df[df["make"] == "toyota"]
    toyota["model"].nunique()           # -> 39
    round(float(toyota["msrp"].mean())) # -> 29030
    ```

**3.** كام صف مكرر بالظبط؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)

    int(df.duplicated().sum())   # -> 715
    df.drop_duplicates().shape   # -> (11199, 16)
    ```

    المكرر ممكن يبقى في الـ train **والـ** test. النتيجة تطلع أحسن من الحقيقة.

**4.** املا `engine_hp` بالـ median. كام؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")

    median_hp = df["engine_hp"].median()
    float(median_hp)                                     # -> 227.0
    int(df["engine_hp"].fillna(median_hp).isna().sum())  # -> 0
    ```

    في الشغل: الـ median من الـ **train بس**.

**5.** متوسط (median) السعر لكل transmission. أرخص واحد؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["transmission_type"] = df["transmission_type"].str.lower()

    med = df.groupby("transmission_type")["msrp"].median()
    med.idxmin()                    # -> 'unknown'
    float(med["manual"])            # -> 18720.0
    float(med["automatic"])         # -> 32565.0
    ```

**6.** كام عربية كهربا من 2015 وطالع؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["engine_fuel_type"] = df["engine_fuel_type"].str.lower()

    len(df[(df["year"] >= 2015) & (df["engine_fuel_type"] == "electric")])   # -> 51
    df.query("year >= 2015 and engine_fuel_type == 'electric'").shape[0]     # -> 51
    ```

**7.** أغلى 3 ماركات بالـ median؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["make"] = df["make"].str.lower()

    df.groupby("make")["msrp"].median().nlargest(3).to_dict()
    # -> {'bugatti': 1705769.0, 'maybach': 426975.0, 'rolls-royce': 319400.0}
    ```

**8.** متوسط استهلاك المدينة والطريق؟

??? success "الحل"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")

    round(float(df["city_mpg"].mean()), 2), round(float(df["highway_mpg"].mean()), 2)   # -> (19.73, 26.64)
    ```

## عين الـ MLOps

- كود التنضيف **production code**: هيشتغل تاني على كل عربية تيجي للـ API. حطه في function.
- ثبّت الداتا (hash أو version).
- الـ median اللي مليت بيه = جزء من الـ model. احفظه معاه.
- schema checks: `pandera` أو Great Expectations.

## أخطاء شائعة

| Mistake | Better |
|---|---|
| Modelling before looking at the data | `head().T`, `dtypes`, `isna().sum()`, `describe()` first |
| Forgetting to normalise text (`"Sedan"` vs `"sedan"`) | `.str.lower().str.replace(" ", "_")` on every text column |
| `df.dtypes == 'object'` on pandas 3 | `df.select_dtypes("str")` |
| Predicting a long-tailed target directly | Check the distribution; try `np.log1p` |
| Filling NaNs using statistics of the whole dataset | Compute on the training split only |
| Chained assignment `df[mask]["col"] = x` | `df.loc[mask, "col"] = x` |
| Forgetting `reset_index(drop=True)` after filtering / shuffling | Renumber before `iloc` or joining arrays |

## Quick recap

- [x] أسماء ونصوص موحدة.
- [x] `isna().sum()` و `nunique()`.
- [x] ذيل طويل ← `log1p`.
- [x] `X = df[cols].fillna(0).to_numpy()`.

## Resources

- [Playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) 1.9 · [data.csv](https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv) · [Bookcamp code](https://github.com/alexeygrigorev/mlbookcamp-code)
- [Python for Data Analysis](https://wesmckinney.com/book/) (مجاني) · [Kaggle: pandas](https://www.kaggle.com/learn/pandas)
