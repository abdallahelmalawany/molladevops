---
tags:
  - Machine learning
  - ML Course
  - Supervised learning
---

# ML vs Rule-Based Systems & Supervised Learning

<span class="exam-tag">Lessons 1.1 – 1.3</span>

| Lesson | Video | What you should get from it |
|---|---|---|
| 1.1 | [Introduction to Machine Learning](https://www.youtube.com/watch?v=z064DoidiKg&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) | What a model is: patterns learned from data, used to predict |
| 1.2 | [ML vs Rule-Based Systems](https://www.youtube.com/watch?v=CeukwyUdaz8&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) | Why hand-written rules stop scaling, and how ML replaces them |
| 1.3 | [Supervised Machine Learning](https://www.youtube.com/watch?v=j9kcEuGcC2Y&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) | Features `X`, target `y`, model `g(X) ≈ y`, and the problem types |

!!! tip "How to study this page"
    Watch the three videos first (≈ 40 min total), then read this page top to bottom and run the code blocks. Every example uses tiny inline data — paste it into a notebook. Finish with the flashcards at the end.

## 1. What is machine learning?

**Machine learning (ML)** is a way to build software where, instead of writing the logic yourself, you give the computer **examples** and let it **learn the logic** (the patterns) from them.

The classic example from the course is **pricing a used car**. An experienced dealer looks at the car's year, make, mileage, condition… and estimates a price. Nobody wrote down a formula — the dealer *learned* it from seeing thousands of cars. ML does the same thing with data:

```mermaid
flowchart LR
    D["Data<br/>(cars + their real prices)"] --> T[Training]
    T --> M["Model<br/>(learned patterns)"]
    N["New car<br/>year, make, mileage…"] --> M
    M --> P["Predicted price"]
```

Three words you must be comfortable with from day one:

| Term | Meaning | Car example |
|---|---|---|
| **Features** | The information we know about an object (the inputs) | year, make, mileage, engine size |
| **Target** | The thing we want to predict (the output); also called **label** | price |
| **Model** | The patterns extracted from the data; a function that turns features into a prediction | "newer + low mileage → higher price", learned as numbers |

!!! note "Training vs inference"
    **Training** = showing the algorithm data *with* the answers so it produces a model.
    **Inference / prediction** = using the trained model on new data *without* answers. In MLOps you will hear these two words constantly: they are different jobs, often on different machines.

## 2. Rule-based systems

Before ML, the normal way to solve a problem like **spam detection** was to write rules by hand. The course walks through exactly this: users complain about spam, you look at the spam emails and write rules for what you see.

```python
def is_spam_rules(email):
    if email["sender"] == "promotions@online.com":
        return True
    if "tax review" in email["title"] and email["sender"].endswith("@online.com"):
        return True
    if "deposit" in email["body"]:
        return True
    return False

emails = [
    {"sender": "promotions@online.com", "title": "Big sale", "body": "50% off"},
    {"sender": "boss@company.com", "title": "Report", "body": "Please send the deposit receipt"},
    {"sender": "friend@mail.com", "title": "Hi", "body": "Lunch tomorrow?"},
]
[is_spam_rules(e) for e in emails]   # -> [True, True, False]
```

It works… until it doesn't. Look at the second email: it is a **real** email from your boss, but the `"deposit"` rule flags it — a **false positive**. So you add an exception, then spammers change their wording, so you add more rules…

### Why rules stop scaling

| Problem | What happens in practice |
|---|---|
| **The world changes** | Spammers change words, senders and tricks every week — every change needs a new rule and a new release |
| **Rules conflict** | Rule 17 says spam, rule 42 says not spam; the order of `if` statements silently decides |
| **Hard to maintain** | Hundreds of rules nobody fully understands; adding one breaks another |
| **Binary answers only** | A rule says yes/no — no "how sure are we?" score to tune |
| **Doesn't use all the data** | You only encode what a human noticed; subtle combinations are missed |

This is a **maintenance** problem — the same reason you would not want 500 hand-written `iptables` rules instead of a policy engine.

## 3. The ML approach

The ML way keeps the useful part of the rules (the knowledge about what matters) but lets the model decide **how much** each signal matters. The course describes three steps:

```mermaid
flowchart LR
    A["1. Get data<br/>emails + spam/not-spam<br/>(users click 'Report spam')"] --> B["2. Define & compute features<br/>turn each email into numbers"]
    B --> C["3. Train & use a model<br/>it outputs a probability"]
```

**Step 1 – data.** Every time a user clicks *Report spam* (or *Not spam*), you get a labelled example for free.

**Step 2 – features.** A model only understands numbers, so each email becomes a row of numbers. A great starting point is to **turn your old rules into features** — the rules stop being decisions and become *inputs*:

```python
import numpy as np

def features(email):
    return [
        int(len(email["title"]) > 10),                    # long title?
        int(len(email["body"]) > 10),                     # long body?
        int(email["sender"] == "promotions@online.com"),  # known promo sender?
        int(email["sender"].endswith("@online.com")),     # sender domain
        int("deposit" in email["body"]),                  # contains "deposit"?
    ]

features({"sender": "promotions@online.com", "title": "Big sale", "body": "50% off"})   # -> [0, 0, 1, 1, 0]
```

**Step 3 – train, then predict.** We give the algorithm the feature rows **`X`** and the user labels **`y`** (1 = spam, 0 = not spam):

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

# each row = one email's features: [long_title, long_body, promo_sender, online_domain, has_deposit]
X = np.array([
    [1, 1, 1, 1, 0],
    [0, 1, 0, 1, 1],
    [1, 0, 1, 1, 0],
    [0, 1, 0, 1, 0],
    [1, 1, 0, 0, 1],
    [0, 1, 0, 0, 0],
    [1, 1, 0, 0, 0],
    [0, 0, 0, 0, 1],
])
y = np.array([1, 1, 1, 1, 0, 0, 0, 0])   # labels from users

model = LogisticRegression()
model.fit(X, y)                           # training

new_email = np.array([[0, 1, 0, 1, 1]])   # online.com sender, mentions deposit
p = model.predict_proba(new_email)[0, 1]  # inference: probability of spam
bool(p > 0.5)                             # -> True

boss_email = np.array([[1, 1, 0, 0, 1]])  # company sender, mentions deposit
bool(model.predict_proba(boss_email)[0, 1] > 0.5)   # -> False   no false positive this time
```

The model does not answer *yes/no*; it returns a **probability**. You choose the **decision threshold** (0.5 here). A bank might move it to 0.8 so that fewer real emails land in spam — that is a business decision, not a code change.

!!! info "Notice what changed"
    The `"deposit"` signal is now just one input. The model learned from the data that *deposit + @online.com* is suspicious, while *deposit* alone (your boss's email) is not. When spammers change tactics, you **retrain on new labelled data** instead of rewriting code — and automating that retraining is exactly what MLOps is about.

### Rules vs ML at a glance

| | Rule-based | Machine learning |
|---|---|---|
| Logic comes from | A developer writing `if` statements | Patterns learned from labelled data |
| Output | Yes / no | A score / probability you can threshold |
| Adapting to change | Edit code, redeploy | Collect new data, retrain, redeploy the model |
| Needs | Domain knowledge | Domain knowledge **+ data** with labels |
| Explainability | Fully transparent | Depends on the model (linear models are easy, deep nets are hard) |
| Best when | Logic is simple, stable, or legally required | Logic is fuzzy, changes often, many signals interact |

!!! tip "Rules are not dead"
    Real systems are usually **hybrid**: hard rules for things that must always hold (block a known-malicious domain, legal/compliance checks), ML for the fuzzy part, and rules reused as **features**. Google's *Rules of ML* even advises launching with a simple heuristic first and switching to ML once you have data and the heuristic gets too complex.

## 4. Supervised learning

Everything above is **supervised learning**: we *supervise* the algorithm by showing it the correct answers (labels) during training — "this email is spam", "this car sold for \$12,000".

### The formal picture

- **Feature matrix `X`** — a 2-D table: one **row per object** (email, car, customer), one **column per feature**.
- **Target vector `y`** — 1-D: one answer per row.
- **Model `g`** — a function that takes `X` and produces predictions as close to `y` as possible:

```text
g(X) ≈ y        g = model    X = feature matrix    y = target vector
```

**Training** means finding the `g` that makes this approximation as good as possible on the data we have.

```python
import numpy as np

X = np.array([
    [2018, 85_000, 1.6],    # year, mileage km, engine L
    [2021, 30_000, 2.0],
    [2015, 140_000, 1.4],
])
y = np.array([9_500, 18_000, 6_000])   # prices

X.shape   # -> (3, 3)   3 cars (rows) × 3 features (columns)
y.shape   # -> (3,)     one target per car
```

!!! warning "Common beginner confusion"
    `X` is **2-D** even when you have a single feature (shape `(n, 1)`), and `y` is **1-D**. scikit-learn will complain if you pass a 1-D `X`. Rows of `X` and entries of `y` must line up: row *i* of `X` is described by `y[i]`.

### Types of supervised learning

The **type of the target** decides the type of problem:

| Type | Target `y` is… | Example | Typical output |
|---|---|---|---|
| **Regression** | A number | Car price, delivery time, CPU usage next hour | `17_850.0` |
| **Classification – binary** | One of **two** classes | Spam / not spam, churn / stay, fraud / legit | probability of class 1 |
| **Classification – multiclass** | One of **many** classes | Photo is cat / dog / car; ticket goes to team A/B/C | probability per class |
| **Ranking** | An order of items | Search results, recommendations | a score per item, sorted |

```mermaid
flowchart TD
    Q{"What is the target?"} -->|a number| R[Regression]
    Q -->|a category| C{"How many categories?"}
    C -->|two| B[Binary classification]
    C -->|more than two| M[Multiclass classification]
    Q -->|an order of items| K[Ranking]
```

Regression in five lines — the same `fit` / `predict` pattern as the spam example:

```python
import numpy as np
from sklearn.linear_model import LinearRegression

X = np.array([[1], [2], [3], [4]])      # car age in years (2-D!)
y = np.array([20_000, 17_000, 14_000, 11_000])

model = LinearRegression().fit(X, y)
round(float(model.predict([[5]])[0]))   # -> 8000   price of a 5-year-old car
round(float(model.coef_[0]))            # -> -3000  each year costs 3000
```

Multiclass classification — the model returns one probability per class, and they sum to 1:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

# features: [weight_kg, has_whiskers]
X = np.array([[4, 1], [5, 1], [30, 0], [25, 0], [1500, 0], [1200, 0]])
y = np.array(["cat", "cat", "dog", "dog", "car", "car"])

model = LogisticRegression(max_iter=1000).fit(X, y)
model.classes_.tolist()                               # -> ['car', 'cat', 'dog']
model.predict([[1300, 0]]).tolist()                   # -> ['car']
round(float(model.predict_proba([[4, 1]]).sum()), 6)  # -> 1.0
```

!!! note "Ranking in one sentence"
    A recommender scores every candidate item for a user (e.g. probability they click) and shows the top-k. Under the hood it is often a classifier whose **scores are used for sorting** rather than thresholded.

### Where supervised learning sits

| Family | Has labels? | Example |
|---|---|---|
| **Supervised** | Yes — `X` and `y` | Spam, prices, churn (this course, most industry ML) |
| **Unsupervised** | No — only `X` | Customer segmentation (clustering), anomaly detection on metrics |
| **Reinforcement** | Reward signal from actions | Game-playing agents, robotics, LLM fine-tuning with feedback |

## 5. The DevOps/MLOps angle

Things that matter once a model leaves the notebook:

- **A model is an artifact**, like a container image: version it, store it, promote it through environments.
- **Training and inference are separate workloads** — training is a batch job (GPU, hours), inference is a service (latency, autoscaling).
- **Features must be computed the same way in training and serving.** If training uses `len(title) > 10` and the API uses `> 12`, the model silently degrades (*training–serving skew*).
- **Labels age.** Spammers adapt, prices change — models must be monitored and retrained. That loop *is* MLOps.

## 6. Common mistakes juniors make

| Mistake | Better |
|---|---|
| "ML will figure it out" with no labelled data | Supervised ML **needs labels** — plan how you get them (user feedback, logs, manual labelling) |
| Replacing a 3-line rule with a model | If a simple rule is accurate and stable, keep the rule |
| Treating a probability as a decision | Pick the threshold based on the cost of false positives vs false negatives |
| Confusing classification and regression | Look at the target: number → regression, category → classification |
| Passing a 1-D `X` | `X` is always 2-D: `X.reshape(-1, 1)` for one feature |

## Practice questions

??? question "In the car-price problem, what are the features and what is the target?"
    Features: year, make, model, mileage, engine, condition… (what we know). Target: the price (what we want to predict).

??? question "Give three reasons a rule-based spam filter becomes hard to maintain."
    Spammers change tactics so rules need constant updates; rules conflict and interact in unexpected ways; every change is a code change and redeploy; rules give only yes/no without a confidence score.

??? question "What are the three steps of the ML approach to spam detection?"
    1) Get data — emails labelled spam / not spam (e.g. from the "Report spam" button). 2) Define and compute features — turn each email into numbers (old rules make good features). 3) Train a model, then use it to predict a spam probability and apply a threshold.

??? question "What does g(X) ≈ y mean?"
    `X` is the feature matrix (rows = objects, columns = features), `y` is the target vector, and `g` is the model. Training finds a `g` whose predictions on `X` are as close as possible to the true `y`.

??? question "Predicting tomorrow's number of support tickets — regression or classification?"
    Regression: the target is a number.

??? question "Routing a support ticket to one of 5 teams — which type?"
    Multiclass classification: one of more than two categories.

??? question "Why does the spam model output a probability instead of yes/no, and who picks the threshold?"
    A probability lets you trade off false positives against false negatives. The threshold is a product/business decision (e.g. stricter for a bank) and can be changed without retraining.

??? question "When would you still choose a rule over ML?"
    When the logic is simple and stable, when there is no labelled data yet, or when behaviour must be fully explainable/guaranteed (compliance, hard blocks). Often you combine both.

## Quick recap

- [x] **ML** = learn patterns from examples instead of hand-coding logic; the learned patterns are the **model**.
- [x] **Features** = what we know (inputs); **target/label** = what we predict (output).
- [x] **Rule-based** systems break as the world changes; ML adapts by **retraining on new data**.
- [x] ML approach: **get labelled data → compute features → train model → predict probability → threshold**.
- [x] **Supervised learning**: `g(X) ≈ y` — `X` 2-D feature matrix, `y` 1-D target.
- [x] Target type picks the problem: **regression** (number), **classification** (binary / multiclass), **ranking** (order).

## Resources

**Course material (primary)**

- ML Zoomcamp videos: [1.1](https://www.youtube.com/watch?v=z064DoidiKg&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) · [1.2](https://www.youtube.com/watch?v=CeukwyUdaz8&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) · [1.3](https://www.youtube.com/watch?v=j9kcEuGcC2Y&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR)
- Course notes on GitHub: [Module 1 – Introduction](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/01-intro) ([1.2 notes](https://github.com/DataTalksClub/machine-learning-zoomcamp/blob/master/01-intro/02-ml-vs-rules.md), [1.3 notes](https://github.com/DataTalksClub/machine-learning-zoomcamp/blob/master/01-intro/03-supervised-ml.md))
- Book the course is based on: Alexey Grigorev, [*Machine Learning Bookcamp*](https://www.manning.com/books/machine-learning-bookcamp) (Manning), chapter 1

**Trusted references to go deeper**

- Google — [Intro to ML: Supervised learning](https://developers.google.com/machine-learning/intro-to-ml/supervised) (features, labels, regression vs classification, with quizzes)
- Google — [Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) (free, hands-on)
- Google — [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) (when to start with heuristics, when to move to ML — great for engineers)
- scikit-learn — [Supervised learning user guide](https://scikit-learn.org/stable/supervised_learning.html) and [Getting started](https://scikit-learn.org/stable/getting_started.html) (`fit` / `predict` API)
- Andrew Ng — [Machine Learning Specialization](https://www.coursera.org/specializations/machine-learning-introduction), Course 1 Week 1 (supervised vs unsupervised; audit for free)

Related pages on this site: [NumPy for Machine Learning](../numpy/12-numpy-for-ml.md) · [pandas for Machine Learning](../pandas/12-pandas-for-ml.md)

Next lesson: [1.4 – 1.5 CRISP-DM & Model Selection](02-crisp-dm-model-selection.md)
