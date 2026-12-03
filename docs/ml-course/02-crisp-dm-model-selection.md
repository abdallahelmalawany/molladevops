---
tags:
  - Machine learning
  - ML Course
  - Model selection
---

# CRISP-DM & the Model Selection Process

<span class="exam-tag">Lessons 1.4 – 1.5</span>

| Lesson | Video | What you should get from it |
|---|---|---|
| 1.4 | [CRISP-DM](https://www.youtube.com/watch?v=dCa3JvmJbr0&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) | The 6-step process an ML project follows, from business problem to deployment |
| 1.5 | [Model Selection Process](https://www.youtube.com/watch?v=OH_R0Sl9neM&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) | How to pick the best model honestly: train / validation / test split |

!!! tip "How to study this page"
    Watch the two videos (≈ 35 min), then read this page and run the code. Previous lesson: [ML vs Rules & Supervised Learning](01-ml-vs-rules-supervised.md) — you need `X`, `y` and `fit` / `predict` from there.

## 1. Why ML projects need a process

Training a model is maybe **10–20 %** of an ML project. The rest is understanding the problem, finding and cleaning data, checking the result actually helps the business, and running it in production. Without a process, teams build an impressive model that solves the wrong problem — or one that can never be deployed.

**CRISP-DM** (*CRoss-Industry Standard Process for Data Mining*) is the classic answer. It was written in 1996–2000 by a consortium of companies (including SPSS, later IBM), long before "MLOps" existed, and it is still the most common way to describe an ML project. If you know Scrum or the DevOps loop, think of it as the same idea for ML.

## 2. CRISP-DM — the six steps

```mermaid
flowchart LR
    B[1. Business<br/>understanding] <--> DU[2. Data<br/>understanding]
    DU --> DP[3. Data<br/>preparation]
    DP <--> M[4. Modeling]
    M --> E[5. Evaluation]
    E --> D[6. Deployment]
    E -.->|goal not met| B
    D -.->|next iteration| B
```

The arrows going **back** matter: CRISP-DM is a **loop**, not a waterfall. You are expected to return to earlier steps many times.

We follow the course's running example — the **spam filter** from the last lesson.

### Step 1 – Business understanding

> *What problem are we solving, and how will we know we succeeded?*

- **Identify the business problem.** Users complain about spam. How big is the problem — 5 % of users or 50 %?
- **Do we actually need ML?** Maybe a few rules or blocking one sender fixes most of it (see [rules vs ML](01-ml-vs-rules-supervised.md#2-rule-based-systems)).
- **Define a measurable goal.** "Reduce the amount of spam messages" is not measurable; **"reduce spam complaints by 50 %"** is.

!!! note "Engineer's translation"
    This is the equivalent of defining an **SLO before you build the service**. No measurable goal → no way to say if the project worked.

### Step 2 – Data understanding

> *Do we have the data to solve it?*

- What data is available? Do we record when users click **Report spam**?
- Is it **reliable**? Do users click it by mistake? Do they report newsletters they subscribed to?
- Is there **enough** of it? Is it tracked correctly (no gaps, no duplicates)?
- Do we need to **collect more** (start logging something new, buy data, label manually)?

What you learn here can send you **back to step 1** — e.g. "we can't measure complaints reliably, let's redefine the goal".

### Step 3 – Data preparation

> *Turn raw data into something a model can learn from.*

- Clean the data (remove noise, duplicates, broken records).
- Build **pipelines** that turn raw data → clean data → features.
- Produce the final **tabular** form: feature matrix **`X`** and target **`y`**.

This is usually the **biggest** chunk of work — and where your data-engineering and DevOps skills (pipelines, scheduling, reproducibility) pay off. The [pandas](../pandas/index.md) section of this site covers the tools.

### Step 4 – Modeling

> *Train models and pick the best one.*

- Try several model families: logistic regression, decision tree, gradient boosting, neural network…
- Compare them **fairly** (that is the model-selection process in section 3 below).
- Often you discover you need better features → go **back to data preparation**.

### Step 5 – Evaluation

> *Did we reach the business goal from step 1?*

- Measure against the goal: did spam complaints actually drop by 50 %?
- Look back: was the goal realistic? Did we solve the right problem? Should we stop, adjust the goal, or collect more data?

This is **not** the same as model accuracy. A model can be 95 % accurate and still not reduce complaints (e.g. it catches spam nobody complained about).

### Step 6 – Deployment

> *Put it in front of real users.*

- In practice evaluation and deployment are often combined as **online evaluation**: roll the model out to a small share of users first and compare (canary / A/B test).
- Then roll out to everyone, with proper engineering: **monitoring, alerting, logging, scalability, maintainability**.
- After deployment the loop starts again — new data, new problems, new iteration.

!!! info "Start simple, iterate"
    The course's key advice: **start with a simple model, ship it, learn from feedback, then improve.** A basic model in production teaches you more than a perfect model in a notebook.

### CRISP-DM at a glance

| Step | Key question | Typical output |
|---|---|---|
| 1. Business understanding | What's the problem and the measurable goal? | Goal + success metric ("−50 % spam complaints") |
| 2. Data understanding | Do we have reliable, sufficient data? | Data inventory, quality notes, "collect more" decisions |
| 3. Data preparation | How do we get clean `X` and `y`? | Cleaning + feature pipelines |
| 4. Modeling | Which model works best? | Trained, selected model |
| 5. Evaluation | Did we reach the business goal? | Go / no-go, new goal, lessons learned |
| 6. Deployment | How do we serve it reliably? | Model in production + monitoring |

### Where MLOps fits

CRISP-DM is light on what happens **after** deployment. Modern variants make that explicit:

- **CRISP-ML(Q)** (2021) adds quality assurance to every phase and a dedicated **monitoring & maintenance** phase.
- The MLOps lifecycle you'll see in tools like MLflow, Kubeflow and SageMaker is essentially steps 3 → 6 **automated**: data pipelines, training pipelines, model registry, deployment, monitoring, retraining.

| CRISP-DM step | MLOps / DevOps equivalent |
|---|---|
| Business understanding | Requirements, SLOs |
| Data understanding / preparation | Data pipelines, data validation, feature store |
| Modeling | Experiment tracking (MLflow), training pipelines |
| Evaluation | Offline metrics + online A/B tests |
| Deployment | Model serving, CI/CD for models, canary releases, monitoring & drift detection |

## 3. The model selection process

In step 4 we train several models. **How do we decide which one is best?** The naive answer — "the one with the best score on the data it was trained on" — is wrong, because a model can simply **memorise** its training data.

### The idea: hold data out

Pretend you are in production. In real life the model predicts on **new** data it has never seen. So we hide part of our data during training and use it as "fake future data":

```mermaid
flowchart LR
    A[All labelled data] --> T["Train 60%<br/>model learns here"]
    A --> V["Validation 20%<br/>compare models here"]
    A --> S["Test 20%<br/>final check, used once"]
```

| Split | Used for | Rule |
|---|---|---|
| **Training** | Fitting the model (`fit`) | The model sees it |
| **Validation** | Comparing models / settings and choosing the best | The model never trains on it |
| **Test** | One final, honest estimate of performance | Look at it **once**, at the very end |

### Why we need *both* validation and test

The course explains this with the **multiple comparisons problem**. If you try many models on the same validation set, one of them can look great **just by luck** — like flipping 100 coins and celebrating the one that landed heads 7 times in a row.

Here is that effect in code: 100 "models" that just guess randomly. The best one *looks* better than chance on validation, but on fresh test data it drops back to ≈ 50 %:

```python
import numpy as np

rng = np.random.default_rng(0)
y_val = rng.integers(0, 2, 200)      # true labels, validation set
y_test = rng.integers(0, 2, 200)     # true labels, test set

val_acc, test_acc = [], []
for _ in range(100):                 # 100 random-guess "models"
    val_acc.append((rng.integers(0, 2, 200) == y_val).mean())
    test_acc.append((rng.integers(0, 2, 200) == y_test).mean())

best = int(np.argmax(val_acc))
round(float(val_acc[best]), 3)       # -> 0.58    "best model" on validation… pure luck
round(float(test_acc[best]), 3)      # -> 0.495   on unseen test data: back to a coin flip
```

The test set protects you from fooling yourself: it is not used for any decision, so the winner's luck cannot "leak" into it.

### The six steps of model selection

1. **Split** the data into train / validation / test.
2. **Train** a model on the training set.
3. **Validate**: apply it to the validation set and record the score.
4. **Repeat** steps 2–3 for every model (or setting) you want to try.
5. **Select** the model with the best validation score.
6. **Test**: apply that one model to the test set and check the score is close to its validation score.

In scikit-learn:

```python
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

X, y = make_classification(n_samples=1000, n_features=10, n_informative=5, random_state=42)

# 1. split: 20% test, then 25% of the remaining 80% = 20% validation
X_full_train, X_test, y_full_train, y_test = train_test_split(X, y, test_size=0.2, random_state=1)
X_train, X_val, y_train, y_val = train_test_split(X_full_train, y_full_train, test_size=0.25, random_state=1)
(len(X_train), len(X_val), len(X_test))   # -> (600, 200, 200)

# 2-4. train each candidate on train, score on validation
candidates = {
    "logistic_regression": LogisticRegression(),
    "decision_tree": DecisionTreeClassifier(random_state=1),
    "random_forest": RandomForestClassifier(n_estimators=100, random_state=1),
}
val_scores = {}
for name, model in candidates.items():
    model.fit(X_train, y_train)
    val_scores[name] = round(model.score(X_val, y_val), 3)   # accuracy
val_scores   # -> {'logistic_regression': 0.81, 'decision_tree': 0.895, 'random_forest': 0.95}

# 5. select
best_name = max(val_scores, key=val_scores.get)
best_name    # -> 'random_forest'

# 6. test once
round(candidates[best_name].score(X_test, y_test), 3)   # -> 0.92   close to 0.95 → we trust it
```

!!! info "Optional final step: retrain on train + validation"
    Once the model is chosen, a common practice is to retrain it on **train + validation** together (more data usually helps) and check it on the test set once more:

    ```python
    from sklearn.datasets import make_classification
    from sklearn.model_selection import train_test_split
    from sklearn.ensemble import RandomForestClassifier

    X, y = make_classification(n_samples=1000, n_features=10, n_informative=5, random_state=42)
    X_full_train, X_test, y_full_train, y_test = train_test_split(X, y, test_size=0.2, random_state=1)

    final = RandomForestClassifier(n_estimators=100, random_state=1).fit(X_full_train, y_full_train)
    round(final.score(X_test, y_test), 3)   # -> 0.93
    ```

### What if test is much worse than validation?

| Symptom | Likely cause | What to do |
|---|---|---|
| Test ≪ validation | You tuned too much on validation (lucky winner), or leakage | Use fewer comparisons, cross-validation, check for leakage |
| Training ≫ validation | **Overfitting** — model memorised training data | Simpler model, more data, regularisation |
| All scores low | Weak features or wrong problem framing | Back to **data preparation** / business understanding |

!!! note "Coming later: cross-validation"
    With small datasets a single validation split is noisy. **K-fold cross-validation** rotates the validation part across the data and averages the scores — the course covers it in a later module. Preview: [scikit-learn cross-validation guide](https://scikit-learn.org/stable/modules/cross_validation.html).

## 4. The DevOps/MLOps angle

- **Splits must be reproducible.** Fix `random_state` (or store split IDs) so a re-run of the pipeline gives the same split — otherwise scores are not comparable between runs. Same idea as pinning image tags.
- **Log every experiment.** Model, parameters, data version, validation score. That is what experiment trackers like **MLflow** do — and why "which model did we deploy?" should never be a mystery.
- **Time-based data needs time-based splits.** For things like fraud or demand forecasting, train on the past and validate on the future — a random split leaks the future into training.
- **The test set is like production.** Treat it as read-only. If people keep peeking at it to make decisions, it stops being an honest estimate.
- **Offline score ≠ business result.** A model that wins offline still goes through canary / A/B testing (CRISP-DM step 6).

## 5. Common mistakes juniors make

| Mistake | Better |
|---|---|
| Jumping straight to modeling | Start at **business understanding**: goal + metric first |
| "Reduce spam" as a goal | Make it measurable: "−50 % spam complaints in 3 months" |
| Evaluating on the training data | Always score on data the model has **not** seen |
| Choosing models by test score | Choose on **validation**, confirm on **test** once |
| Preprocessing (e.g. scaling, filling NaNs) using statistics from **all** data before splitting | Split first; compute statistics on the training part only (avoid **data leakage**) |
| Random split on time-series data | Split by time |
| Treating CRISP-DM as a one-way waterfall | Loop back whenever you learn something new |

## Practice questions

??? question "Name the six CRISP-DM steps in order."
    Business understanding → data understanding → data preparation → modeling → evaluation → deployment (then iterate).

??? question "What makes a goal suitable for step 1?"
    It is measurable and tied to the business, e.g. "reduce spam complaints by 50 %", so step 5 can check whether it was reached.

??? question "Give two questions you ask during data understanding."
    Is the data available and recorded (e.g. do we log the spam button)? Is it reliable and large enough, or do we need to collect more?

??? question "Why is CRISP-DM drawn as a cycle?"
    Each step can reveal problems that send you back (bad data → redefine the goal; weak model → better features), and after deployment a new iteration starts.

??? question "What is the difference between evaluation (step 5) and validation accuracy?"
    Validation accuracy measures the model on held-out data. Evaluation checks whether the business goal was met (e.g. complaints dropped) — a model can score well and still not achieve the goal.

??? question "Why use a separate test set if we already have a validation set?"
    Because we compare many models on validation, the winner may be lucky (multiple comparisons problem). The untouched test set gives an honest final estimate.

??? question "List the six steps of the model selection process."
    Split → train → validate → repeat for each model → select the best on validation → check it once on test.

??? question "Validation 0.95, test 0.70 — what might be wrong?"
    The model may have been selected by luck or over-tuned to the validation set, or there is data leakage / a distribution difference between splits. Investigate before deploying.

## Quick recap

- [x] **CRISP-DM**: business understanding → data understanding → data preparation → modeling → evaluation → deployment — and **iterate**.
- [x] Step 1 needs a **measurable goal**; step 5 checks that goal, not just accuracy.
- [x] Deployment usually starts with **online evaluation** (canary / A/B) and needs monitoring.
- [x] **Model selection**: split **train / validation / test** (e.g. 60 / 20 / 20).
- [x] Train on train, compare on **validation**, confirm the winner **once** on **test**.
- [x] The test set guards against the **multiple comparisons problem** (lucky winners).

## Resources

**Course material (primary)**

- ML Zoomcamp videos: [1.4 CRISP-DM](https://www.youtube.com/watch?v=dCa3JvmJbr0&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) · [1.5 Model Selection Process](https://www.youtube.com/watch?v=OH_R0Sl9neM&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR)
- Course notes on GitHub: [Module 1 – Introduction](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/01-intro)
- Alexey Grigorev, [*Machine Learning Bookcamp*](https://www.manning.com/books/machine-learning-bookcamp) (Manning), chapter 1

**Trusted references to go deeper**

- IBM — [CRISP-DM Guide (PDF)](https://www.ibm.com/docs/en/SS3RA7_18.6.0/pdf/ModelerCRISPDM.pdf) — the official IBM SPSS Modeler guide to every phase and task
- Studer et al. — [Towards CRISP-ML(Q): A Machine Learning Process Model with Quality Assurance Methodology](https://arxiv.org/abs/2003.05155) (2021) — CRISP-DM extended for production ML
- DataTalks.Club podcast — [CRISP-DM episode](https://datatalks.club/podcast/crisp-dm.html)
- Google — [Datasets: dividing the original dataset](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) (train / validation / test, with quizzes)
- scikit-learn — [`train_test_split`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html) and [Cross-validation: evaluating estimator performance](https://scikit-learn.org/stable/modules/cross_validation.html)
- Google — [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) (start simple, measure, iterate)

Previous: [1.1 – 1.3 ML vs Rules & Supervised Learning](01-ml-vs-rules-supervised.md) · Next lesson: [1.6 – 1.8 Environment, NumPy & Linear Algebra](03-environment-numpy-linear-algebra.md)
