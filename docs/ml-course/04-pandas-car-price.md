---
tags:
  - Machine learning
  - ML Course
  - pandas
  - Hands-on labs
---

# pandas for ML: Practice on the Car-Price Dataset

<span class="exam-tag">Lesson 1.9</span>

| Lesson | Topic | What you should get from it |
|---|---|---|
| 1.9 | Introduction to pandas | DataFrames, Series, filtering, string operations, missing values, grouping, getting NumPy arrays out |
| Practice | Car-price CSV | Load, clean and explore the real dataset used in the next module (car price prediction) |

Video: lesson 1.9 in the [ML Zoomcamp playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR).

!!! tip "How to study this page"
    Part 1 is the pandas you need, on a tiny table. Part 2 runs the same ideas on the **real car-price CSV** (≈ 12,000 cars) — this is exactly the data-preparation step of [CRISP-DM](02-crisp-dm-model-selection.md#step-3-data-preparation) for the next module. Part 3 is exercises with hidden solutions: try them before you peek. Full reference: this site's [pandas section](../pandas/index.md).

## Part 1 — pandas essentials (1.9)

**pandas** is the tool for **tabular** data: rows and named columns of different types (text, numbers, dates). NumPy is great for numeric matrices; pandas adds column names, mixed types, missing values and SQL-like operations. In ML you load and clean with pandas, then hand NumPy arrays to scikit-learn.

### DataFrame and Series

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

A **DataFrame** is a table; each column is a **Series** (a 1-D array with a name and an index). The **index** is the row label — `0…4` by default.

### Adding, changing and deleting columns

```python
import pandas as pd

df = pd.DataFrame({"Make": ["Nissan", "Lotus"], "MSRP": [2000, 54990]})
df["price_k"] = df["MSRP"] / 1000              # new column from existing ones
df["price_k"].tolist()                         # -> [2.0, 54.99]
df = df.drop(columns=["price_k"])              # remove it (returns a new DataFrame)
df.columns.tolist()                            # -> ['Make', 'MSRP']
```

### Selecting rows

```python
import pandas as pd

df = pd.DataFrame({"Make": ["Nissan", "Hyundai", "Lotus"], "Year": [1991, 2017, 2010]},
                  index=["a", "b", "c"])
df.loc["b", "Make"]           # -> 'Hyundai'   by label
df.iloc[0]["Year"]            # -> np.int64(1991)   by position
df.reset_index(drop=True).index.tolist()   # -> [0, 1, 2]   back to a 0..n-1 index
```

`loc` uses **labels**, `iloc` uses **positions**. After filtering or shuffling, the index has gaps — `reset_index(drop=True)` renumbers it (you will do this when splitting data in the next module).

### Element-wise operations and filtering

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

Same idea as NumPy boolean filtering — wrap each condition in parentheses.

### String operations

Real data has inconsistent text (`"Sedan"` vs `"sedan"`, spaces in names). The `.str` accessor applies string methods to a whole column:

```python
import pandas as pd

s = pd.Series(["Sedan", "sedan", "4dr SUV"])
s.str.lower().tolist()                          # -> ['sedan', 'sedan', '4dr suv']
s.str.lower().str.replace(" ", "_").tolist()    # -> ['sedan', 'sedan', '4dr_suv']
s.str.lower().nunique()                         # -> 2    "Sedan" and "sedan" are now the same
```

### Summarising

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

### Missing values

```python
import pandas as pd

df = pd.DataFrame({"Engine HP": [138, None, 218], "Doors": [4, 4, None]})
df.isna().sum().to_dict()                       # -> {'Engine HP': 1, 'Doors': 1}
df["Engine HP"].fillna(0).tolist()              # -> [138.0, 0.0, 218.0]
df.dropna().shape[0]                            # -> 1    only one row has no missing values
```

### Grouping

SQL `GROUP BY` in pandas:

```python
import pandas as pd

df = pd.DataFrame({
    "Transmission": ["MANUAL", "AUTOMATIC", "MANUAL", "AUTOMATIC", "MANUAL"],
    "MSRP": [2000, 27150, 54990, 34450, 32340],
})
df.groupby("Transmission")["MSRP"].mean().to_dict()   # -> {'AUTOMATIC': 30800.0, 'MANUAL': 29776.666666666668}
df.groupby("Transmission")["MSRP"].agg(["min", "max"]).loc["MANUAL"].tolist()   # -> [2000, 54990]
```

### Getting NumPy arrays out

scikit-learn wants NumPy arrays (it also accepts DataFrames, but you should know the conversion):

```python
import pandas as pd

df = pd.DataFrame({"Year": [1991, 2017], "Engine HP": [138, 218], "MSRP": [2000, 54990]})
X = df[["Year", "Engine HP"]].to_numpy()
y = df["MSRP"].to_numpy()
X.shape, y.shape                 # -> ((2, 2), (2,))   2-D features, 1-D target
df.to_dict(orient="records")[0]  # -> {'Year': 1991, 'Engine HP': 138, 'MSRP': 2000}
```

`to_dict(orient="records")` (a list of dicts, one per row) is the format you will feed to `DictVectorizer` and to a model-serving API later in the course.

## Part 2 — Practice on the car-price CSV

The dataset (originally from Kaggle, *Car Features and MSRP*) has **11,914 cars** with make, model, year, engine, transmission, size, style, fuel economy, popularity and the target: **MSRP** (manufacturer's suggested retail price, in USD).

### Load

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)

df.shape                # -> (11914, 16)
df.columns[:5].tolist() # -> ['Make', 'Model', 'Year', 'Engine Fuel Type', 'Engine HP']
```

!!! note "Download once, then read locally"
    `read_csv` can read straight from a URL, but in a real project download the file once (`wget <URL>` or `curl -O <URL>`) and keep it next to your notebook — faster, works offline, and the input data is fixed for reproducibility.

### Step 1 — Normalise column names and text

Column names have spaces and mixed case (`"Engine HP"`, `"city mpg"`), and text values are inconsistent. The course cleans both the same way: **lowercase, spaces → underscores**.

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

!!! info "pandas 3 vs the course videos"
    The videos (recorded on pandas 1.x / 2.x) find text columns with `df.dtypes == 'object'`. In **pandas 3**, text columns have the new **`str`** dtype, so use `df.select_dtypes("str")` (or `pd.api.types.is_string_dtype`). See [pandas 3 migration](../pandas/15-pandas3-migration.md#2-default-string-dtype-str).

### Step 2 — Look at the data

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

Useful first checks on any new dataset: `df.head().T` (transposed — easier to read with many columns), `df.dtypes`, `df.nunique()`, `df.describe()`.

### Step 3 — Missing values

```python
import pandas as pd

URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
df = pd.read_csv(URL)
df.columns = df.columns.str.lower().str.replace(" ", "_")

missing = df.isna().sum()
missing[missing > 0].sort_values(ascending=False).to_dict()
# -> {'market_category': 3742, 'engine_hp': 69, 'engine_cylinders': 30, 'number_of_doors': 6, 'engine_fuel_type': 3}
```

`market_category` is missing for almost a third of the cars; `engine_hp` for 69. Models can't use `NaN`, so the next module fills them (the simplest choice: `0`; more careful: the median). For now, just **know where they are**.

### Step 4 — The target: MSRP has a long tail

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

Most cars cost $20–40k, but a few super-cars cost millions. This **long tail** confuses regression models — the few extreme prices dominate the error. The course's fix (next module): predict **`log1p(msrp)`** instead of the price, then convert back with `np.expm1`. Plot it to see it yourself:

```python
# no-run  (needs a plotting backend)
import seaborn as sns
sns.histplot(df["msrp"][df["msrp"] < 100_000], bins=50)   # raw prices: long right tail
sns.histplot(np.log1p(df["msrp"]), bins=50)               # log prices: bell-shaped
```

!!! warning "A suspicious value"
    `df["msrp"].min()` is exactly **2000**, and 1,036 cars have that price — every one of them a 1990–2000 model. It looks like a **placeholder**, not a real price. Spotting things like this is what *data understanding* is for; decide (and document) whether to keep, drop or flag them.

### Step 5 — Questions with `groupby`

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

Engine power is the numeric column most related to price — a strong hint for which features will matter in the model.

### Step 6 — Hand it to ML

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

That is the starting point of **module 2 (linear regression)**: these exact features, `fillna(0)`, a `log1p` target — then `X @ w` from [the linear algebra lesson](03-environment-numpy-linear-algebra.md#matrixvector-multiplication).

## Part 3 — Exercises

Load and clean the data first (Step 1 above), then answer each question with pandas. Solutions assume `df` with normalised column names **and** text values.

??? example "Setup code for all exercises"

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

**1.** Which 3 makes have the most cars in the dataset?

??? success "Solution"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["make"] = df["make"].str.lower()

    df["make"].value_counts().head(3).to_dict()   # -> {'chevrolet': 1123, 'ford': 881, 'volkswagen': 809}
    ```

**2.** How many unique Toyota models are there, and what is their average MSRP (rounded)?

??? success "Solution"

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

**3.** How many rows are exact duplicates?

??? success "Solution"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)

    int(df.duplicated().sum())   # -> 715
    df.drop_duplicates().shape   # -> (11199, 16)
    ```

    Duplicates can leak between train and test splits and inflate scores — worth removing before splitting.

**4.** Fill missing `engine_hp` with the median. What is the median, and how many NaNs remain?

??? success "Solution"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")

    median_hp = df["engine_hp"].median()
    float(median_hp)                                     # -> 227.0
    int(df["engine_hp"].fillna(median_hp).isna().sum())  # -> 0
    ```

    In a real pipeline compute the median on the **training split only** and reuse it for validation, test and production (avoid leakage).

**5.** Median MSRP by transmission type — which is cheapest?

??? success "Solution"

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

**6.** How many electric cars are from 2015 or later?

??? success "Solution"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["engine_fuel_type"] = df["engine_fuel_type"].str.lower()

    len(df[(df["year"] >= 2015) & (df["engine_fuel_type"] == "electric")])   # -> 51
    df.query("year >= 2015 and engine_fuel_type == 'electric'").shape[0]     # -> 51
    ```

**7.** Which 3 makes have the highest **median** price?

??? success "Solution"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")
    df["make"] = df["make"].str.lower()

    df.groupby("make")["msrp"].median().nlargest(3).to_dict()
    # -> {'bugatti': 1705769.0, 'maybach': 426975.0, 'rolls-royce': 319400.0}
    ```

**8.** Average city vs highway fuel economy (MPG), rounded to 2 decimals.

??? success "Solution"

    ```python
    import pandas as pd

    URL = "https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv"
    df = pd.read_csv(URL)
    df.columns = df.columns.str.lower().str.replace(" ", "_")

    round(float(df["city_mpg"].mean()), 2), round(float(df["highway_mpg"].mean()), 2)   # -> (19.73, 26.64)
    ```

## The DevOps/MLOps angle

- **Cleaning code is production code.** The exact column renaming and `str.lower()` you do here must run again on every new car the API receives — put it in a function, not scattered notebook cells.
- **Pin the input data.** Keep a fixed copy (or a hash / version) of `data.csv`. If the upstream file changes, your results change silently.
- **Validate data like you validate config.** Expected columns, dtypes, value ranges (no negative prices, year between 1990 and next year). Tools like *Great Expectations* or *pandera* automate this in pipelines.
- **Fill values learned from data are artifacts.** The median used to fill `engine_hp` must be saved with the model and reused at serving time.

## Common mistakes juniors make

| Mistake | Better |
|---|---|
| Modelling before looking at the data | `head().T`, `dtypes`, `isna().sum()`, `describe()` first |
| Forgetting to normalise text (`"Sedan"` vs `"sedan"`) | `.str.lower().str.replace(" ", "_")` on every text column |
| `df.dtypes == 'object'` on pandas 3 | `df.select_dtypes("str")` |
| Predicting a long-tailed target directly | Check the distribution; try `np.log1p` |
| Filling NaNs using statistics of the whole dataset | Compute on the training split only |
| Chained assignment `df[mask]["col"] = x` | `df.loc[mask, "col"] = x` |
| Forgetting `reset_index(drop=True)` after filtering / shuffling | Renumber before `iloc` or joining arrays |

## Practice questions

??? question "What is the difference between a DataFrame and a Series?"
    A DataFrame is a 2-D table with named columns; each column is a Series — a 1-D array with an index and a name.

??? question "`loc` vs `iloc`?"
    `loc` selects by **label** (index values, column names); `iloc` by integer **position**.

??? question "Why normalise column names and string values?"
    To get consistent, code-friendly names (`engine_hp` instead of `"Engine HP"`) and to make equal categories identical (`"Sedan"` = `"sedan"`), so counting, grouping and encoding work.

??? question "Why look at the distribution of the target before modelling?"
    A long-tailed target (a few very expensive cars) dominates the error of regression models; transforming it with `log1p` makes it closer to normal and the model learns better.

??? question "Which columns of the car dataset have missing values?"
    `market_category` (3,742), `engine_hp` (69), `engine_cylinders` (30), `number_of_doors` (6), `engine_fuel_type` (3).

??? question "How do you get the feature matrix and target vector for scikit-learn from a DataFrame?"
    `X = df[feature_cols].to_numpy()` (2-D, after filling NaNs) and `y = df[target].to_numpy()` (1-D).

## Quick recap

- [x] **DataFrame** = table, **Series** = column; `df["col"]`, `df[["a", "b"]]`, `loc` (labels) / `iloc` (positions).
- [x] Filter with boolean masks and `&` / `|`; text with `.str`; summaries with `mean`, `median`, `nunique`, `value_counts`, `describe`.
- [x] Missing values: `isna().sum()`, `fillna`, `dropna`; grouping with `groupby(...).agg(...)`.
- [x] Car data: **normalise names + text**, find missing values, notice the **long-tailed MSRP → `log1p`**.
- [x] Out to ML: `X = df[cols].fillna(0).to_numpy()`, `y = np.log1p(df["msrp"])`.

## Resources

**Course material (primary)**

- ML Zoomcamp video 1.9: [playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR)
- Course notes: [Module 1 – Introduction](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/01-intro) · next module: [02 – Regression](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/02-regression)
- Dataset: [`data.csv`](https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv) from the [Machine Learning Bookcamp code repo](https://github.com/alexeygrigorev/mlbookcamp-code) (originally Kaggle *Car Features and MSRP*)
- Alexey Grigorev, [*Machine Learning Bookcamp*](https://www.manning.com/books/machine-learning-bookcamp), chapter 2 and appendix D (pandas)

**Trusted references to go deeper**

- pandas — [10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html) and the [user guide](https://pandas.pydata.org/docs/user_guide/)
- pandas — [Working with missing data](https://pandas.pydata.org/docs/user_guide/missing_data.html) and [Group by: split-apply-combine](https://pandas.pydata.org/docs/user_guide/groupby.html)
- Kaggle Learn — [pandas micro-course](https://www.kaggle.com/learn/pandas) (free, interactive exercises)
- Wes McKinney (creator of pandas) — [*Python for Data Analysis*, 3rd ed.](https://wesmckinney.com/book/) (free online)
- Google — [Numerical data: how a model ingests data](https://developers.google.com/machine-learning/crash-course/numerical-data) (distributions, transformations, outliers)

On this site: [pandas section](../pandas/index.md) · [Cleaning data](../pandas/05-cleaning.md) · [GroupBy](../pandas/07-groupby.md) · [pandas for ML](../pandas/12-pandas-for-ml.md)

Previous: [1.6 – 1.8 Environment, NumPy & Linear Algebra](03-environment-numpy-linear-algebra.md) · Next: [1.10 Module 1 Summary](05-module-1-summary.md)
