---
tags:
  - pandas
  - Python for ML
  - Machine learning
---

# pandas for Machine Learning

!!! abstract "الدرس ده في 30 ثانية"
    - 80% من وقت الـ ML هنا: EDA ← تنضيف ← features ← split.
    - أهم رقم في الـ EDA: `df.groupby("x")["target"].mean()`.
    - أي حاجة بتتعلم من الداتا (median, categories, mean) = **من الـ train بس**.
    - داتا فيها وقت؟ split **بالوقت**، مش عشوائي.
    - حط كله في sklearn **`Pipeline`**.

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 210" role="img" aria-label="From raw data to a model">
<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="60" width="110" height="70" rx="3"/><text class="vz-label" x="75" y="100" text-anchor="middle">load</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="160" y="60" width="110" height="70" rx="3"/><text class="vz-label" x="215" y="100" text-anchor="middle">EDA</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="130,95 157,95" marker-end="url(#m121)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="300" y="60" width="110" height="70" rx="3"/><text class="vz-label" x="355" y="100" text-anchor="middle">clean</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="270,95 297,95" marker-end="url(#m121)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="440" y="60" width="110" height="70" rx="3"/><text class="vz-label" x="495" y="100" text-anchor="middle">features</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="410,95 437,95" marker-end="url(#m121)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="580" y="30" width="110" height="50" rx="3"/><text class="vz-label" x="635" y="60" text-anchor="middle">train</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="580" y="110" width="110" height="50" rx="3"/><text class="vz-label" x="635" y="140" text-anchor="middle">test</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="550,85 577,58" marker-end="url(#m121)"/></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="550,105 577,132" marker-end="url(#m121)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="185" text-anchor="middle">test stays locked until the end</text></g>
</svg>
<ol class="mld-captions">
<li>حمّل.</li>
<li>اتفرج.</li>
<li>نضّف.</li>
<li>اعمل features.</li>
<li>قسّم. والـ test ماتلمسهوش غير في الآخر.</li>
</ol>
</div>

## 1. داتا للتجربة

```python
import pandas as pd
import numpy as np

rng = np.random.default_rng(42)
n = 500
df = pd.DataFrame({
    "customer_id": np.arange(n),
    "signup": pd.to_datetime("2025-01-01") + pd.to_timedelta(rng.integers(0, 365, n), unit="D"),
    "plan": rng.choice(["free", "pro", "team"], n, p=[0.6, 0.3, 0.1]),
    "country": rng.choice(["EG", "DE", "US"], n),
    "monthly_spend": rng.gamma(2, 20, n).round(2),
    "support_tickets": rng.poisson(1.5, n),
})
df.loc[rng.choice(n, 25, replace=False), "monthly_spend"] = np.nan
df["churned"] = ((df["support_tickets"] > 2) | (df["plan"] == "free") & (rng.random(n) < 0.3)).astype(int)
df.shape                                  # -> (500, 7)
```

## 2. EDA

```python
import pandas as pd
import numpy as np

rng = np.random.default_rng(42)
n = 500
df = pd.DataFrame({
    "plan": rng.choice(["free", "pro", "team"], n, p=[0.6, 0.3, 0.1]),
    "monthly_spend": rng.gamma(2, 20, n).round(2),
    "support_tickets": rng.poisson(1.5, n),
})
df["churned"] = (df["support_tickets"] > 2).astype(int)

df.describe().loc[["mean", "50%"]]                 # central tendency
df["plan"].value_counts(normalize=True).round(2)   # class/category balance
df["churned"].mean() < 0.5                         # -> np.True_   target rate
df.groupby("plan")["churned"].mean()               # target rate by segment
df.select_dtypes("number").corr()["churned"]       # linear correlation with target
df.isna().mean().sort_values(ascending=False)      # missing share per column
```

7 حاجات تبص عليها: الحجم والأنواع · الناقص · المكرر · توازن الـ target · التوزيعات · العلاقة مع الـ target · **الـ leakage**.

<div class="mld-quiz" data-answer="1">
<p class="q">بتتوقع مين هيلغي الاشتراك، وعندك عمود <code>cancellation_reason</code>. الـ accuracy طلعت 99%.</p>
<button>model ممتاز</button>
<button>leakage: العمود ده بيتملا **بعد** الإلغاء</button>
<button>overfitting</button>
<p class="why">اسأل على كل عمود: "كنت هعرف القيمة دي **وقت التوقع**؟"</p>
</div>

## 3. Features

```python
import pandas as pd
import numpy as np

df = pd.DataFrame({
    "customer_id": [1, 1, 2, 3, 3, 3],
    "ts": pd.to_datetime(["2026-01-03", "2026-02-10", "2026-01-20", "2026-01-05", "2026-01-25", "2026-03-01"]),
    "amount": [20.0, 35.0, 10.0, 50.0, np.nan, 40.0],
    "plan": ["pro", "pro", "free", "team", "team", "team"],
})

feats = (
    df
    .assign(
        amount=pd.col("amount").fillna(df["amount"].median()),          # impute
        month=pd.col("ts").dt.month,                                     # date parts
        is_weekend=pd.col("ts").dt.day_of_week >= 5,
        log_amount=lambda d: np.log1p(d["amount"]),                      # skew fix
    )
    .sort_values(["customer_id", "ts"])
    .assign(
        prev_amount=lambda d: d.groupby("customer_id")["amount"].shift(1),         # lag
        cust_mean=lambda d: d.groupby("customer_id")["amount"].transform("mean"),  # group stat
        days_since_prev=lambda d: d.groupby("customer_id")["ts"].diff().dt.days,
    )
)
feats["cust_mean"].round(1).tolist()          # -> [27.5, 27.5, 10.0, 41.7, 41.7, 41.7]
feats["days_since_prev"].tolist()             # -> [nan, 38.0, nan, nan, 20.0, 35.0]

# Aggregate to one row per customer (typical for churn models)
per_customer = df.groupby("customer_id").agg(
    n_tx=("amount", "size"),
    total=("amount", "sum"),
    last_tx=("ts", "max"),
)
per_customer["n_tx"].tolist()                 # -> [2, 1, 3]
```

| من | اعمل |
|---|---|
| تاريخ | شهر، يوم الأسبوع، weekend، أيام من آخر عملية |
| أرقام ممطوطة (مرتبات، أسعار) | `np.log1p` |
| عمليات كتير لكل عميل | عدد، مجموع، آخر تاريخ |
| ترتيب زمني | `groupby().shift(1)` |

!!! warning "خد بالك من `cust_mean`"
    الـ `transform("mean")` فوق بيحسب من **كل** عمليات العميل، حتى اللي بعد الصف. تمام للوصف، بس لو بتتوقع المستقبل استخدم `shift(1)` مع `expanding()`.

## 4. Encoding

```python
import pandas as pd

df = pd.DataFrame({"plan": ["free", "pro", "team", "pro"], "size": ["S", "L", "M", "S"]})

pd.get_dummies(df, columns=["plan"], dtype=int).columns.tolist()
# -> ['size', 'plan_free', 'plan_pro', 'plan_team']
pd.get_dummies(df["plan"], drop_first=True, dtype=int).columns.tolist()   # -> ['pro', 'team']

order = {"S": 0, "M": 1, "L": 2}
df["size_ord"] = df["size"].map(order)                         # ordinal encoding
df["size_ord"].tolist()                                        # -> [0, 2, 1, 0]
df["plan_code"] = df["plan"].astype("category").cat.codes      # integer codes
df["plan_code"].tolist()                                       # -> [0, 1, 2, 1]
df["plan_freq"] = df["plan"].map(df["plan"].value_counts(normalize=True))   # frequency encoding
df["plan_freq"].tolist()                                       # -> [0.25, 0.5, 0.25, 0.5]
```

- فئات من غير ترتيب (بلد): **one-hot**.
- ليها ترتيب (S < M < L): **map** بأرقام.
- مئات القيم: frequency أو target encoding.

## 5. Split

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="Random split versus time split">
<marker id="m122" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="40,210 690,210" marker-end="url(#m122)"/></g>
<g><text class="vz-sub" x="690" y="230" text-anchor="end">time</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="40" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-kernel" x="93" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="102" text-anchor="middle">te</text><rect class="vz-box vz-app" x="146" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="171" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="199" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="224" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-kernel" x="252" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="277" y="102" text-anchor="middle">te</text><rect class="vz-box vz-app" x="305" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="330" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-kernel" x="358" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="383" y="102" text-anchor="middle">te</text><rect class="vz-box vz-app" x="411" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="436" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="464" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="489" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-kernel" x="517" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="542" y="102" text-anchor="middle">te</text><rect class="vz-box vz-app" x="570" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="595" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="623" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="648" y="102" text-anchor="middle">tr</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="50" text-anchor="middle">random: the model saw the future</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="40" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="93" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="146" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="171" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="199" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="224" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="252" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="277" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="305" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="330" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="358" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="383" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="411" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="436" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-app" x="464" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="489" y="102" text-anchor="middle">tr</text><rect class="vz-box vz-kernel" x="517" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="542" y="102" text-anchor="middle">te</text><rect class="vz-box vz-kernel" x="570" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="595" y="102" text-anchor="middle">te</text><rect class="vz-box vz-kernel" x="623" y="80" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="648" y="102" text-anchor="middle">te</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="50" text-anchor="middle">by time: train on the past, test on what follows</text></g>
</svg>
<ol class="mld-captions">
<li>عشوائي: اتدرب على يونيو واتوقع مارس. غش.</li>
<li>بالوقت: زي ما هيحصل في الـ production بالظبط.</li>
</ol>
</div>

```python
import pandas as pd
import numpy as np

rng = np.random.default_rng(0)
df = pd.DataFrame({"x": rng.random(100), "y": rng.integers(0, 2, 100),
                   "date": pd.date_range("2026-01-01", periods=100, freq="D")})

# Random split with pandas only
train = df.sample(frac=0.8, random_state=42)
test = df.drop(train.index)
len(train), len(test)                        # -> (80, 20)

# Stratified sample (keep class ratio)
strat = df.groupby("y", group_keys=False).sample(frac=0.8, random_state=42)
abs(strat["y"].mean() - df["y"].mean()) < 0.02   # -> np.True_

# Time-based split (no future data in training!)
cutoff = pd.Timestamp("2026-03-15")
train_t, test_t = df[df["date"] < cutoff], df[df["date"] >= cutoff]
train_t["date"].max() < test_t["date"].min()     # -> True
```

## 6. scikit-learn

```python
import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(42)
n = 400
df = pd.DataFrame({
    "plan": rng.choice(["free", "pro", "team"], n),
    "country": rng.choice(["EG", "DE", "US"], n),
    "spend": rng.gamma(2, 20, n),
    "tickets": rng.poisson(1.5, n).astype(float),
})
df.loc[rng.choice(n, 20, replace=False), "spend"] = np.nan
y = ((df["tickets"] > 2) | (df["plan"] == "free")).astype(int)

X_train, X_test, y_train, y_test = train_test_split(df, y, test_size=0.25, stratify=y, random_state=0)

pre = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]),
     ["spend", "tickets"]),
    ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["plan", "country"]),
])
model = Pipeline([("pre", pre), ("clf", LogisticRegression(max_iter=1000))])
model.set_output(transform="pandas")           # transformers output DataFrames with feature names
model.fit(X_train, y_train)                    # DataFrames go straight in — columns by name
model.score(X_test, y_test) > 0.8              # -> True

model[:-1].transform(X_test.head(2)).columns.tolist()[:3]   # -> ['num__spend', 'num__tickets', 'cat__plan_free']
```

الـ `Pipeline` بيحل الـ leakage لوحده: `fit` على train بس، و `predict` بيطبّق نفس الأرقام.

لو المكتبة عايزة arrays: `df[features].to_numpy(dtype="float32")`.

<div class="mld-quiz" data-answer="1">
<p class="q">country جديدة ظهرت في الـ test. <code>get_dummies</code> على كل واحد لوحده؟</p>
<button>عادي</button>
<button>أعمدة مختلفة والـ model هيقع</button>
<p class="why"><code>OneHotEncoder(handle_unknown="ignore")</code> بيفتكر أعمدة الـ train.</p>
</div>

## 7. الحفظ

```python
import pandas as pd

preds = pd.DataFrame({"customer_id": [1, 2], "churn_proba": [0.81, 0.07]})
preds.to_parquet("predictions.parquet", index=False)        # typed, compact — for pipelines
pd.read_parquet("predictions.parquet")["churn_proba"].tolist()   # -> [0.81, 0.07]
```

في الـ production: version للداتا (DVC)، و schema checks (**pandera**)، و MLflow للتجارب.

## Exercises

??? question "1. لكل عميل: عدد العمليات، المتوسط، وأيام من آخر عملية."
    ```python
    import pandas as pd
    df = pd.DataFrame({"c": [1, 1, 2], "ts": pd.to_datetime(["2026-01-01", "2026-01-11", "2026-01-05"]), "amt": [10, 30, 5]})
    f = df.groupby("c").agg(n=("amt", "size"), avg=("amt", "mean"), last=("ts", "max"))
    f["days"] = (pd.Timestamp("2026-01-15") - f["last"]).dt.days
    f["days"].tolist()       # -> [4, 10]
    ```

??? question "2. الـ target 3% بس. تعمل split إزاي؟"
    `train_test_split(..., stratify=y)`، وماتستخدمش accuracy.

## Quick recap

- [x] EDA، ونسبة الـ target في كل group.
- [x] "كنت هعرفها وقت التوقع؟"
- [x] اتعلم من train بس.
- [x] split بالوقت.
- [x] Pipeline + ColumnTransformer.

## Resources

- [scikit-learn: ColumnTransformer](https://scikit-learn.org/stable/modules/compose.html) · [Common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html) · [كورس الـ ML هنا](../ml-course/index.md)
