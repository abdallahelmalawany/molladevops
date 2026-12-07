---
tags:
  - Machine learning
  - ML Course
  - Regression
  - Hands-on labs
---

# Car-Price Project: Data Preparation & EDA

<span class="exam-tag">Lessons 2.1 – 2.3</span>

| Lesson | Topic | What you should get from it |
|---|---|---|
| 2.1 | Car price prediction project | The problem, the dataset and the plan for module 2 |
| 2.2 | Data preparation | A clean, reproducible `prepare` step: names and text normalised |
| 2.3 | Exploratory data analysis (EDA) | Understand every column and the target before modelling — and why we predict `log1p(price)` |

Videos: lessons 2.1 – 2.3 in the [ML Zoomcamp playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR).

!!! tip "How to study this page"
    You already loaded and cleaned this dataset in [lesson 1.9](04-pandas-car-price.md). This page turns that into a **project**: a clear goal, a reusable preparation function, and a systematic EDA with plots. Run the code in a notebook called `car-price.ipynb` — the next lessons continue in the same notebook.

## 2.1 — The project

### The problem

Imagine a website where people **sell their used cars**. Sellers don't know what price to ask: too high and the car doesn't sell, too low and they lose money. We want to **suggest a price** automatically from the car's characteristics.

In [CRISP-DM](02-crisp-dm-model-selection.md#2-crisp-dm-the-six-steps) terms:

| Step | For this project |
|---|---|
| Business understanding | Help sellers set a good price → faster sales, happier users |
| Data understanding | 11,914 cars with features + MSRP (this lesson) |
| Data preparation | Clean names / text, handle missing values, build `X` and `y` (this lesson + next) |
| Modeling | **Linear regression**, implemented from scratch with NumPy |
| Evaluation | **RMSE** on a validation set |
| Deployment | Later modules (web service, Docker, Kubernetes) |

- **Type of problem:** supervised **regression** — the target (price) is a number ([lesson 1.3](01-ml-vs-rules-supervised.md#types-of-supervised-learning)).
- **Dataset:** *Car Features and MSRP* (originally Kaggle), the same CSV as [lesson 1.9](04-pandas-car-price.md#part-2-practice-on-the-car-price-csv).

### The plan for module 2

```mermaid
flowchart LR
    A["Prepare data<br/>& EDA<br/>(2.1–2.3)"] --> B["Validation<br/>framework"]
    B --> C["Linear regression<br/>from scratch"]
    C --> D["Evaluate<br/>with RMSE"]
    D --> E["Feature<br/>engineering"]
    E --> F["Regularisation"]
    F --> G["Use the<br/>model"]
```

Building linear regression **from scratch** (instead of calling scikit-learn straight away) is deliberate: you'll see that the whole model is just the NumPy and linear-algebra operations from [lessons 1.7–1.8](03-environment-numpy-linear-algebra.md).

## 2.2 — Data preparation

### Get the data

```bash
wget https://raw.githubusercontent.com/alexeygrigorev/mlbookcamp-code/master/chapter-02-car-price/data.csv
# or: curl -O <same URL>
```

### Turn the cleaning into a function

In lesson 1.9 we cleaned the data with loose notebook cells. In a project, put the preparation in **one function** — it is the first piece of your future training pipeline, and the same logic must run on new cars at prediction time.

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

!!! info "Why `equals(df)` matters"
    A preparation step that gives the same result when run twice is **idempotent** — the same property you want from Ansible playbooks or Terraform applies. It makes pipelines safe to re-run.

!!! note "pandas 3"
    The course videos select text columns with `df.dtypes[df.dtypes == 'object']`. On pandas 3, text columns use the `str` dtype, so we use `select_dtypes("str")`. Details: [pandas 3 migration](../pandas/15-pandas3-migration.md#2-default-string-dtype-str).

## 2.3 — Exploratory data analysis (EDA)

**EDA** = looking at the data **before** modelling, to understand what each column contains, spot problems and form ideas for features. It is the *data understanding* step of CRISP-DM. Skipping it is the most common reason a model is quietly wrong.

### Look at every column

The course loops over all columns and prints a few unique values plus the number of distinct values:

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

**Cardinality** (number of distinct values) matters for categorical features: `vehicle_size` with 3 values is easy to use; `model` with 914 values needs care (many models appear only a few times). We'll come back to this in feature engineering.

### The target: distribution of the price

The most important plot in a regression project is the **distribution of the target**:

```python
# no-run  (plotting)
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np

sns.histplot(df.msrp, bins=50)                         # all prices
sns.histplot(df.msrp[df.msrp < 100_000], bins=50)      # zoom in
sns.histplot(np.log1p(df.msrp), bins=50)               # log-transformed
```

![MSRP distribution: raw, zoomed and log-transformed](img/msrp-distribution.png)

What the three plots tell us:

1. **All cars (left):** almost everything is squashed into the first bar — a handful of very expensive cars (up to $2M) stretch the axis. This is a **long tail**.
2. **Zoomed to < $100k (middle):** most cars cost $15–50k. Also a strange **spike at the very left** — the $2,000 cars.
3. **`log1p(price)` (right):** the main body becomes a symmetric bell shape (close to a **normal distribution**). The $2,000 spike is still there, separate, at ≈ 7.6.

The numbers confirm it:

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

### Why the long tail is a problem — and why `log1p` fixes it

Linear regression learns by reducing **squared errors**. A $2M Bugatti that the model misses by $1M adds an error of 10¹² — more than thousands of normal cars combined. The model then bends itself to fit a few super-cars and gets worse for everyone else.

Taking the **logarithm** compresses large values much more than small ones:

| Price | log1p(price) |
|---|---|
| $2,000 | 7.6 |
| $30,000 | 10.3 |
| $300,000 | 12.6 |
| $2,000,000 | 14.5 |

A 1,000× range of prices becomes a range of ≈ 7 units. Errors now mean "how many **percent** off", not "how many dollars off" — which is also what sellers care about.

```python
import numpy as np

np.log1p([0, 1, 9, 99]).round(3).tolist()   # -> [0.0, 0.693, 2.303, 4.605]
round(float(np.expm1(np.log1p(25_000))), 6) # -> 25000.0   expm1 undoes log1p
```

- **`log1p(x) = log(1 + x)`** — the `+1` makes it safe for 0 (`log(0)` is −∞).
- Train the model on `y = log1p(price)`; at prediction time convert back with **`expm1`**.

### Missing values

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

The second line is a real EDA finding: **missing horsepower is mostly electric cars**, and electric cars have 0 (or missing) cylinders. Values are not missing at random — they carry information. Keep that in mind when you choose how to fill them (`0` is what the course starts with).

### Relationships with the target

![Price by vehicle size and price vs engine HP](img/msrp-vs-features.png)

- **Size:** larger cars cost more on average, but every size has expensive outliers.
- **Engine HP:** a clear upward trend — horsepower will be a strong feature. Notice the **flat line at the bottom**: the $2,000 cars again.

### What EDA found — the data-quality log

Write findings down; they drive later decisions.

| Finding | Evidence | Decision (for now) |
|---|---|---|
| Target has a long tail | skew 11.77; max $2M vs median $30k | Predict `log1p(msrp)` |
| 1,036 cars priced at exactly $2,000 (all 1990–2000) | spike in every plot | Keep, but note it — likely a placeholder price |
| `engine_hp` missing for 69 cars, mostly electric | `isna()` + `value_counts` | Fill with 0 for the baseline; revisit |
| `market_category` missing for 3,742 cars and holds comma-separated lists | `"luxury,performance"` | Leave out of the first model |
| 715 exact duplicate rows | `df.duplicated().sum()` | Keep (course does); be aware they can sit in both train and test |
| `model` has 914 distinct values | `nunique()` | Not used directly at first |

## EDA checklist (reuse on any dataset)

- [ ] `shape`, `dtypes`, `head().T`
- [ ] For each column: a few unique values + `nunique()` (cardinality)
- [ ] `isna().sum()` — and *why* values are missing
- [ ] Distribution of the **target** (histogram; zoom in; try a log)
- [ ] Outliers / suspicious values (`describe()`, min / max, spikes)
- [ ] Duplicates
- [ ] Relationship of the main features with the target (group-by medians, scatter plots)
- [ ] Write a short data-quality log with decisions

## The DevOps/MLOps angle

- **`prepare()` is the start of the pipeline.** Put it in a `.py` module, test it, and import it from both the training job and the prediction service — never copy-paste it.
- **Transforming the target is part of the model contract.** The model outputs `log1p(price)`; the API must apply `expm1` before returning a price. Document it, and test it end to end.
- **EDA findings become data-validation rules.** "MSRP > 0", "year between 1990 and next year", "vehicle_size in {compact, midsize, large}" — check them in the pipeline so bad data fails fast instead of silently training a bad model.
- **Track the dataset version** together with the model (file hash, DVC, or an object-store path with a date).

## Common mistakes juniors make

| Mistake | Better |
|---|---|
| Training straight away without looking at the target | Plot the target first; long tails need a transform |
| Using `np.log` on data that can be 0 | `np.log1p` / `np.expm1` |
| Forgetting to convert predictions back with `expm1` | The model predicts logs; users want dollars |
| Treating missing values as random noise | Ask *why* they're missing (electric cars have no HP value here) |
| Cleaning code only in notebook cells | One `prepare()` function, reused for training and serving |
| Not writing down EDA findings | Keep a data-quality log with decisions |

## Practice questions

??? question "What kind of ML problem is car price prediction, and what is the target?"
    Supervised **regression**; the target is the price (MSRP), transformed with `log1p`.

??? question "Why is the cleaning code wrapped in a `prepare()` function?"
    So the same logic is reproducible, testable and reused for new data at prediction time (training/serving consistency).

??? question "What is a long-tailed distribution and why does it hurt linear regression?"
    Most values are small but a few are huge. Squared errors on the huge values dominate training, so the model fits the outliers and does worse for typical cars.

??? question "Why `log1p` instead of `log`, and how do you get prices back?"
    `log1p(x) = log(1 + x)` is defined at 0; convert predictions back with `expm1`.

??? question "What does high cardinality mean, and which column has it here?"
    Many distinct values in a categorical column — `model` has 914, so it can't be used naively as a feature.

??? question "Missing `engine_hp` is mostly for which cars, and why does it matter?"
    Electric cars. The values are not missing at random, so the fill strategy can change what the model learns.

## Quick recap

- [x] Project: suggest a price for used cars → supervised **regression**; evaluate with **RMSE**; model = **linear regression from scratch**.
- [x] Data prep in a reusable, idempotent **`prepare()`** function.
- [x] EDA: inspect every column (values + cardinality), missing values (and *why*), outliers, relationships.
- [x] MSRP has a **long tail** (skew 11.77) → train on **`log1p(msrp)`**, convert back with **`expm1`**.
- [x] Keep a **data-quality log** — EDA findings become decisions and validation rules.

## Resources

**Course material (primary)**

- ML Zoomcamp videos 2.1 – 2.3: [playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR)
- Course notes: [Module 2 – Regression](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/02-regression)
- Alexey Grigorev, [*Machine Learning Bookcamp*, chapter 2](https://livebook.manning.com/book/machine-learning-bookcamp/chapter-2) (car price prediction — free preview on Manning liveBook)
- Code and data: [mlbookcamp-code / chapter-02-car-price](https://github.com/alexeygrigorev/mlbookcamp-code/tree/master/chapter-02-car-price)

**Trusted references to go deeper**

- Google — [Numerical data: how a model ingests data](https://developers.google.com/machine-learning/crash-course/numerical-data) (visualising, outliers, log scaling)
- Google — [Data Prep and Feature Engineering guide](https://developers.google.com/machine-learning/data-prep)
- seaborn — [Visualising distributions of data](https://seaborn.pydata.org/tutorial/distributions.html) (`histplot`, `boxplot`)
- NumPy — [`numpy.log1p`](https://numpy.org/doc/stable/reference/generated/numpy.log1p.html) and [`numpy.expm1`](https://numpy.org/doc/stable/reference/generated/numpy.expm1.html)
- pandas — [`DataFrame.skew`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.skew.html) and [missing data guide](https://pandas.pydata.org/docs/user_guide/missing_data.html)

Previous: [1.10 Module 1 Summary](05-module-1-summary.md) · Next: 2.4 Setting up the validation framework
