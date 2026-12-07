---
tags:
  - Machine learning
  - ML Course
  - Cheat sheet
---

# Module 1 Summary & Self-Check

<span class="exam-tag">Lesson 1.10</span>

Video: lesson 1.10 in the [ML Zoomcamp playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR).

Module 1 gave you the **vocabulary, the process and the tools**. Module 2 starts using all of them on a real project (car price prediction). Use this page as a one-screen revision sheet before moving on.

## Module 1 on one page

| Lesson | Key idea | One-liner to remember | Page |
|---|---|---|---|
| 1.1 | What ML is | A model is **patterns learned from data**: features → prediction | [link](01-ml-vs-rules-supervised.md#1-what-is-machine-learning) |
| 1.2 | ML vs rules | Rules break when the world changes; ML **retrains on new data** | [link](01-ml-vs-rules-supervised.md#2-rule-based-systems) |
| 1.3 | Supervised learning | **`g(X) ≈ y`**; target type → regression / classification / ranking | [link](01-ml-vs-rules-supervised.md#4-supervised-learning) |
| 1.4 | CRISP-DM | Business → data understanding → preparation → modeling → evaluation → deployment, **iterate** | [link](02-crisp-dm-model-selection.md#2-crisp-dm-the-six-steps) |
| 1.5 | Model selection | **Train / validation / test**; choose on validation, confirm once on test | [link](02-crisp-dm-model-selection.md#3-the-model-selection-process) |
| 1.6 | Environment | One isolated env per project, **pinned versions** | [link](03-environment-numpy-linear-algebra.md#1-setting-up-the-environment-16) |
| 1.7 | NumPy | `X.shape == (n, d)`; vectorised maths, boolean filters, `axis=0` | [link](03-environment-numpy-linear-algebra.md#2-numpy-for-ml-17) |
| 1.8 | Linear algebra | Prediction = **dot product**; all predictions = **`X @ w`** | [link](03-environment-numpy-linear-algebra.md#3-linear-algebra-refresher-18) |
| 1.9 | pandas | Load → normalise → inspect → `X`, `y` as NumPy arrays | [link](04-pandas-car-price.md) |

## The ML workflow you now know

```mermaid
flowchart LR
    P["Business problem<br/>+ measurable goal"] --> D["Data<br/>pandas: load, clean"]
    D --> F["Features X, target y<br/>NumPy arrays"]
    F --> S["Split<br/>train / val / test"]
    S --> M["Train models<br/>g(X) ≈ y"]
    M --> V["Select on validation<br/>check on test"]
    V --> R["Deploy & monitor<br/>(MLOps)"]
    R -. new data .-> D
```

## Self-check

Answer without looking back. If you miss more than two, revisit the linked page.

??? question "1. A bank wants to predict whether a transaction is fraud. Supervised or not? Which type?"
    Supervised (past transactions are labelled fraud / legit) → **binary classification**.

??? question "2. Predicting the number of pods needed next hour — which type?"
    **Regression** — the target is a number.

??? question "3. What are features and target in the car-price problem?"
    Features: make, model, year, engine HP, cylinders, transmission, size, style, MPG, popularity… Target: **MSRP** (price).

??? question "4. Give two signs a problem should stay rule-based."
    The logic is simple and stable; no labelled data exists yet; behaviour must be fully explainable or guaranteed (compliance).

??? question "5. Which CRISP-DM step decides whether the project worked, and against what?"
    **Evaluation** — against the measurable **business goal** from step 1, not just model accuracy.

??? question "6. Why keep a test set if you already have a validation set?"
    Comparing many models on validation can pick a lucky winner (**multiple comparisons**); the untouched test set gives an honest final estimate.

??? question "7. `X` is (500, 3) and `w` is (3,). What is `X @ w`?"
    A vector of shape **(500,)** — one prediction per row.

??? question "8. Compute [1, 0, 2] · [3, 5, 4]."
    1·3 + 0·5 + 2·4 = **11**.

??? question "9. How do you find text columns in a pandas 3 DataFrame?"
    `df.select_dtypes("str")` (not `dtype == object`).

??? question "10. Why should library versions be pinned in an ML project?"
    So notebooks, CI, training jobs and the serving container produce the same results and can load the same saved model.

## Course homework

Each cohort of ML Zoomcamp has its own **homework** for module 1 (a short NumPy/pandas quiz on a dataset). Do it — it is the best test of this module:

- Homework and the cohort folder: [ML Zoomcamp repository → cohorts](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/cohorts)
- Course page and FAQ: [datatalks.club/courses/ml-zoomcamp](https://datatalks.club/courses/ml-zoomcamp/) · [FAQ](https://datatalks.club/faq/machine-learning-zoomcamp.html)

!!! tip "Learning in public"
    The course encourages posting what you learned (LinkedIn, a blog). This site counts — sharing a lesson page with a short takeaway is a good habit, and it builds an MLOps portfolio.

## Resources

- ML Zoomcamp — [Module 1 notes](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/01-intro)
- Alexey Grigorev, [*Machine Learning Bookcamp*](https://www.manning.com/books/machine-learning-bookcamp), chapter 1 summary
- Google — [Machine Learning Glossary: ML Fundamentals](https://developers.google.com/machine-learning/glossary/fundamentals) — check you know every term in it

Previous: [1.9 pandas & Car-Price Practice](04-pandas-car-price.md) · Next: [2.1 – 2.3 Car-Price Project, Data Preparation & EDA](06-car-price-project-eda.md)
