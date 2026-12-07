---
tags:
  - Machine learning
  - ML Course
---

# Machine Learning Course

A step-by-step machine learning course for **junior and fresh engineers**, following the free
[**ML Zoomcamp**](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) by DataTalks.Club
(Alexey Grigorev). Each page explains a group of videos in plain language, adds runnable examples, and links trusted references
(Google ML guides, scikit-learn docs, the course notes) for going deeper.

!!! note "How this section grows"
    New lessons are added gradually — one or a few videos at a time. Watch the videos listed at the top of each page, then use the page to revise.

## Prerequisites

- Basic Python (functions, lists, dicts).
- The [NumPy](../numpy/index.md) and [pandas](../pandas/index.md) sections of this site cover the data tools the course uses.

## Lessons

| # | Page | Videos | Status |
|---|------|--------|--------|
| 1 | [ML vs Rule-Based Systems & Supervised Learning](01-ml-vs-rules-supervised.md) | 1.1 – 1.3 | :material-check-circle: Done |
| 2 | [CRISP-DM & Model Selection](02-crisp-dm-model-selection.md) | 1.4 – 1.5 | :material-check-circle: Done |
| 3 | [Environment, NumPy & Linear Algebra](03-environment-numpy-linear-algebra.md) | 1.6 – 1.8 | :material-check-circle: Done |
| 4 | [pandas for ML: Car-Price Practice](04-pandas-car-price.md) | 1.9 | :material-check-circle: Done |
| 5 | [Module 1 Summary & Self-Check](05-module-1-summary.md) | 1.10 | :material-check-circle: Done |
| 6 | [Car-Price Project: Data Preparation & EDA](06-car-price-project-eda.md) | 2.1 – 2.3 | :material-check-circle: Done |
| 7 | Validation framework & linear regression | 2.4 – … | Next |

## Big picture

```mermaid
flowchart LR
    A[ML vs rules] --> B[Supervised learning]
    B --> C[CRISP-DM process]
    C --> D[Model selection]
    D --> E[Regression]
    E --> F[Classification]
    F --> G[Evaluation]
    G --> H[Deployment]
```
