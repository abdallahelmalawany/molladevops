---
tags:
  - Machine learning
  - ML Course
  - NumPy
  - Linear algebra
---

# Environment, NumPy & Linear Algebra Refresher

<span class="exam-tag">Lessons 1.6 – 1.8</span>

| Lesson | Topic | What you should get from it |
|---|---|---|
| 1.6 | Setting up the environment | A working Python + Jupyter setup with the course libraries |
| 1.7 | Introduction to NumPy | Creating arrays, element-wise operations, filtering, summaries |
| 1.8 | Linear algebra refresher | Dot product, matrix–vector and matrix–matrix multiplication, identity, inverse |

Videos: lessons 1.6 – 1.8 in the [ML Zoomcamp playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR).

!!! tip "How to study this page"
    Set up the environment first (section 1), then run every code block in a notebook. The linear algebra part is short but **important**: the next module (linear regression) is built directly on `X @ w`. For a deeper NumPy reference, this site has a full [NumPy section](../numpy/index.md).

## 1. Setting up the environment (1.6)

You need: **Python**, **Jupyter** (notebooks) and the data/ML libraries **NumPy, pandas, scikit-learn, Matplotlib, Seaborn**. Later modules add Docker, FastAPI and a cloud account, but not yet.

### Pick one option

| Option | Good for | Notes |
|---|---|---|
| **uv** (recommended by the course) | Local setup on Linux / macOS / WSL | Very fast, creates a project with a lock file |
| **Anaconda / Miniconda** | Windows users, "batteries included" | Often the easiest on Windows |
| **GitHub Codespaces** | Zero local install | VS Code in the browser with Python preinstalled; free monthly hours |
| **Google Colab** | Quick experiments | NumPy, pandas, scikit-learn already installed; not for later Docker modules |

!!! note "Windows"
    Most students use **WSL2 + Ubuntu**. You will need it anyway for the Docker modules later in the course.

### Option A – uv (local)

```bash
# install uv (Linux / macOS / WSL)
curl -LsSf https://astral.sh/uv/install.sh | sh

# create a project for the course
uv init ml-zoomcamp && cd ml-zoomcamp
uv add numpy pandas scikit-learn matplotlib seaborn jupyter

# start Jupyter inside the project environment
uv run jupyter notebook
```

`uv add` writes the dependencies to `pyproject.toml` and pins exact versions in `uv.lock`. Anyone (or any CI job) can recreate the same environment with `uv sync`.

### Option B – conda

```bash
conda create -n ml-zoomcamp python=3.12
conda activate ml-zoomcamp
conda install numpy pandas scikit-learn matplotlib seaborn jupyter
jupyter notebook
```

### Option C – plain pip + venv

```bash
python -m venv .venv
source .venv/bin/activate          # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install numpy pandas scikit-learn matplotlib seaborn jupyter
jupyter notebook
```

### Check it works

Run this in the first notebook cell:

```python
import numpy as np
import pandas as pd
import sklearn

all(v for v in [np.__version__, pd.__version__, sklearn.__version__])   # -> True
```

!!! info "DevOps angle: treat the environment like infrastructure"
    - **One environment per project** — never `pip install` into the system Python.
    - **Pin versions** (`uv.lock`, `requirements.txt` with `==`). A model trained with scikit-learn 1.5 may not load in 1.7.
    - The same lock file later becomes the base of your **Docker image** for model serving — what runs in the notebook must run in the container.

## 2. NumPy for ML (1.7)

**Why NumPy?** Every ML library speaks NumPy. Your feature matrix `X` is a 2-D NumPy array, your target `y` is a 1-D array, and model weights are arrays too. NumPy operations run in compiled C code, so they are **much** faster than Python loops.

### Creating arrays

```python
import numpy as np

np.zeros(3).tolist()                # -> [0.0, 0.0, 0.0]
np.ones(3).tolist()                 # -> [1.0, 1.0, 1.0]
np.full(3, 2.5).tolist()            # -> [2.5, 2.5, 2.5]
np.array([1, 2, 3]).tolist()        # -> [1, 2, 3]
np.arange(3, 7).tolist()            # -> [3, 4, 5, 6]      end excluded
np.linspace(0, 1, 5).tolist()       # -> [0.0, 0.25, 0.5, 0.75, 1.0]
```

### 2-D arrays (matrices) — the shape of `X`

```python
import numpy as np

X = np.array([
    [1, 2, 3],
    [4, 5, 6],
])
X.shape            # -> (2, 3)       2 rows (objects) × 3 columns (features)
int(X[0, 1])       # -> 2            row 0, column 1
X[1].tolist()      # -> [4, 5, 6]    one row = one object
X[:, 2].tolist()   # -> [3, 6]       one column = one feature for all objects
```

!!! tip "Read shapes like an ML engineer"
    `X.shape == (n, d)` → `n` examples, `d` features. Most bugs in ML code are **shape bugs** — print `.shape` often.

### Random arrays (and why we fix the seed)

```python
import numpy as np

rng = np.random.default_rng(seed=2)     # modern API; same seed → same numbers
a = rng.random(3)                        # uniform in [0, 1)
b = np.random.default_rng(seed=2).random(3)
bool((a == b).all())                     # -> True    reproducible

rng.integers(0, 100, size=(2, 3)).shape  # -> (2, 3)  random ints in [0, 100)
rng.standard_normal(1000).shape          # -> (1000,) normal distribution
```

The course videos use the older `np.random.seed(2)` + `np.random.rand(...)` style; it still works, but new code should use `np.random.default_rng`. Fixing the seed is what makes data splits and experiments **reproducible** (remember [lesson 1.5](02-crisp-dm-model-selection.md#4-the-devopsmlops-angle)).

### Element-wise operations

Arithmetic on arrays applies to **every element** at once — no loops:

```python
import numpy as np

a = np.arange(5)                 # [0, 1, 2, 3, 4]
(a + 1).tolist()                 # -> [1, 2, 3, 4, 5]
(a * 2).tolist()                 # -> [0, 2, 4, 6, 8]
(a ** 2).tolist()                # -> [0, 1, 4, 9, 16]

b = np.array([10, 10, 10, 10, 10])
(a + b).tolist()                 # -> [10, 11, 12, 13, 14]   same shape: element by element
((a * 2 + 10) / 2).tolist()      # -> [5.0, 6.0, 7.0, 8.0, 9.0]
```

### Comparisons and boolean filtering

```python
import numpy as np

prices = np.array([9_500, 18_000, 6_000, 22_000])
(prices > 10_000).tolist()               # -> [False, True, False, True]
prices[prices > 10_000].tolist()         # -> [18000, 22000]   keep only expensive cars
int((prices > 10_000).sum())             # -> 2                count: True counts as 1
```

This is the NumPy version of SQL's `WHERE` — you'll use it constantly to filter rows.

### Summarising

```python
import numpy as np

a = np.array([3, 1, 4, 1, 5])
int(a.min()), int(a.max()), int(a.sum())   # -> (1, 5, 14)
float(a.mean())                            # -> 2.8
round(float(a.std()), 3)                   # -> 1.6

X = np.array([[1, 2], [3, 4], [5, 6]])
X.mean(axis=0).tolist()                    # -> [3.0, 4.0]   per column (per feature)
X.mean(axis=1).tolist()                    # -> [1.5, 3.5, 5.5]   per row (per object)
```

`axis=0` collapses **rows** → one value per feature (what you want for feature statistics); `axis=1` collapses **columns** → one value per example.

Deeper dives on this site: [creating arrays](../numpy/02-creating-arrays.md) · [indexing & slicing](../numpy/04-indexing-slicing.md) · [ufuncs & broadcasting](../numpy/05-ufuncs-broadcasting.md) · [statistics](../numpy/07-math-statistics.md) · [random](../numpy/09-random.md).

## 3. Linear algebra refresher (1.8)

You only need **a few operations** for the course — and they all show up in the next module. Think of them as the instruction set of ML.

| Object | NumPy | Shape | ML meaning |
|---|---|---|---|
| Scalar | `3.0` | `()` | bias `w0`, a single prediction |
| Vector | `np.array([…])` | `(d,)` | one example's features `xi`, weights `w`, target `y` |
| Matrix | 2-D array | `(n, d)` | feature matrix `X` |

### Vector operations

```python
import numpy as np

u = np.array([2, 4, 5, 6])
v = np.array([1, 0, 0, 2])

(2 * u).tolist()     # -> [4, 8, 10, 12]   scalar × vector
(u + v).tolist()     # -> [3, 4, 5, 8]     vector + vector (same length)
(u * v).tolist()     # -> [2, 0, 0, 12]    element-wise — NOT the dot product
```

### Vector–vector multiplication: the dot product

The **dot product** multiplies matching elements and **sums** them into one number. The course first writes it as a loop to show what it does, then uses NumPy:

```python
import numpy as np

def vector_vector_multiplication(u, v):
    assert u.shape[0] == v.shape[0]       # vectors must have the same length
    result = 0.0
    for i in range(u.shape[0]):
        result = result + u[i] * v[i]
    return result

u = np.array([2, 4, 5, 6])
v = np.array([1, 0, 0, 2])

float(vector_vector_multiplication(u, v))   # -> 14.0    2*1 + 4*0 + 5*0 + 6*2
int(u.dot(v))                               # -> 14
int(u @ v)                                  # -> 14      @ is the matrix-multiply operator
```

!!! info "Why ML engineers care"
    A **linear model's prediction is a dot product**: features × weights, summed, plus a bias.
    For a car with features `[age, mileage_k, engine]` and learned weights `w`:

    ```python
    import numpy as np

    x = np.array([3, 60, 1.6])          # one car
    w = np.array([-1000, -20, 1500])    # learned weights
    w0 = 15_000                         # bias
    float(w0 + x @ w)                   # -> 13200.0   predicted price
    ```

### Matrix–vector multiplication

Multiplying a matrix by a vector = **one dot product per row**. In ML: **predictions for every example at once**.

```python
import numpy as np

def matrix_vector_multiplication(U, v):
    assert U.shape[1] == v.shape[0]       # columns of U must match length of v
    result = np.zeros(U.shape[0])
    for i in range(U.shape[0]):
        result[i] = U[i].dot(v)
    return result

U = np.array([
    [2, 4, 5, 6],
    [1, 2, 1, 2],
    [3, 1, 2, 1],
])
v = np.array([1, 0.5, 2, 1])

matrix_vector_multiplication(U, v).tolist()   # -> [20.0, 6.0, 8.5]
(U @ v).tolist()                              # -> [20.0, 6.0, 8.5]
```

```python
import numpy as np

X = np.array([           # 3 cars × 3 features: age, mileage_k, engine
    [3, 60, 1.6],
    [1, 20, 2.0],
    [8, 150, 1.4],
])
w = np.array([-1000, -20, 1500])
w0 = 15_000

(w0 + X @ w).tolist()    # -> [13200.0, 16600.0, 6100.0]   one prediction per car
```

**`X @ w` is the heart of linear regression** — you will see this exact line in the next module.

### Matrix–matrix multiplication

Matrix × matrix = matrix × **each column** of the second matrix:

```python
import numpy as np

U = np.array([
    [2, 4, 5, 6],
    [1, 2, 1, 2],
    [3, 1, 2, 1],
])
V = np.array([
    [1, 1, 2],
    [0, 0.5, 1],
    [0, 2, 1],
    [2, 1, 0],
])
(U @ V).shape           # -> (3, 3)
(U @ V)[:, 1].tolist()  # -> [20.0, 6.0, 8.5]   = U @ (column 1 of V)
```

**Shape rule:** `(n, k) @ (k, m) → (n, m)`. The **inner** dimensions must match; the outer ones give the result shape.

| Operation | Shapes | Result |
|---|---|---|
| vector · vector | `(d,) @ (d,)` | scalar |
| matrix · vector | `(n, d) @ (d,)` | `(n,)` |
| matrix · matrix | `(n, k) @ (k, m)` | `(n, m)` |
| mismatch | `(n, d) @ (k,)` with `d ≠ k` | `ValueError` |

!!! warning "`*` vs `@`"
    `A * B` is **element-wise** (shapes must match or broadcast). `A @ B` (or `A.dot(B)`) is **matrix multiplication**. Mixing them up gives wrong numbers *without an error* when shapes happen to be compatible.

### Identity matrix

The identity `I` has 1s on the diagonal and 0s elsewhere. Multiplying by it changes nothing — it is the "1" of matrices:

```python
import numpy as np

I = np.eye(3)
I.tolist()        # -> [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]

U = np.array([[2, 4, 5], [1, 2, 1], [3, 1, 2]])
bool(((U @ I) == U).all())   # -> True
```

### Matrix inverse

The inverse `A⁻¹` undoes `A`: `A⁻¹ @ A = I`. Only **square** matrices can have one (and not all of them do):

```python
import numpy as np

A = np.array([
    [2.0, 1.0],
    [1.0, 3.0],
])
A_inv = np.linalg.inv(A)
A_inv.round(2).tolist()                    # -> [[0.6, -0.2], [-0.2, 0.4]]
bool(np.allclose(A_inv @ A, np.eye(2)))    # -> True    use allclose: floats are not exact
```

!!! note "Preview of the next module"
    Linear regression finds the weights `w` with the **normal equation** `w = (XᵀX)⁻¹ Xᵀ y` — a transpose, two matrix multiplications and one inverse. Everything on this page, combined. If `XᵀX` has no inverse (e.g. two duplicate feature columns) you'll get an error or huge unstable weights — the fix, **regularisation**, comes in that module too.

## 4. Common mistakes juniors make

| Mistake | Better |
|---|---|
| Installing packages into the system Python | One virtual env per project (`uv` / conda / venv) |
| Not pinning versions | Lock file / `==` pins; the same versions go into Docker later |
| Python `for` loops over rows | Vectorised NumPy (`X @ w`, `a[a > 0]`, `a.mean(axis=0)`) |
| Using `*` when you meant `@` | `@` for dot / matrix products |
| Ignoring shapes until something breaks | Check `.shape` after every step; `(n, d) @ (d,) → (n,)` |
| Comparing floats with `==` | `np.allclose` / `np.isclose` |
| No random seed | `np.random.default_rng(seed)` for reproducible experiments |

## Practice questions

??? question "What is the shape of a feature matrix for 1,000 cars with 5 features, and of its target vector?"
    `X.shape == (1000, 5)`, `y.shape == (1000,)`.

??? question "What does `X.mean(axis=0)` return for a `(1000, 5)` matrix?"
    A vector of shape `(5,)`: the mean of each feature (column) across all cars.

??? question "Compute the dot product of [1, 2, 3] and [4, 5, 6]."
    1·4 + 2·5 + 3·6 = 32.

??? question "Why is a linear model's prediction a dot product?"
    The prediction is `w0 + x1·w1 + x2·w2 + … + xd·wd` — multiply each feature by its weight and sum, which is `w0 + x @ w`.

??? question "`X` has shape (100, 4). What shape must `w` have for `X @ w`, and what is the result's shape?"
    `w` must be `(4,)`; the result is `(100,)` — one prediction per row.

??? question "Can you multiply a (3, 2) matrix by a (3, 2) matrix with `@`?"
    No — inner dimensions 2 and 3 don't match. `(3, 2) @ (2, 3)` works and gives `(3, 3)`.

??? question "What is special about the identity matrix and the inverse?"
    `A @ I = A` (identity changes nothing); `A⁻¹ @ A = I` (the inverse undoes `A`). Only square, non-singular matrices have an inverse.

??? question "Why pin library versions for an ML project?"
    Results and saved models depend on library versions; pinning (lock file) makes notebooks, CI and the serving Docker image behave the same.

## Quick recap

- [x] One isolated environment per project — **uv** (recommended), conda, venv, Codespaces or Colab — with **pinned versions**.
- [x] NumPy: `zeros` / `ones` / `full` / `arange` / `linspace`; `X.shape == (n, d)`; element-wise math; boolean filtering; `mean(axis=0)` per feature.
- [x] Fix the seed with `np.random.default_rng(seed)` for reproducibility.
- [x] **Dot product** = multiply and sum → a linear model's prediction.
- [x] **`X @ w`** = predictions for all examples; shape rule `(n, k) @ (k, m) → (n, m)`.
- [x] **Identity** `np.eye(n)`, **inverse** `np.linalg.inv(A)`; next module: `w = (XᵀX)⁻¹ Xᵀ y`.

## Resources

**Course material (primary)**

- ML Zoomcamp videos 1.6 – 1.8: [playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR)
- Course notes on GitHub: [Module 1 – Introduction](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/01-intro) and the [environment setup guide](https://datatalks.club/docs/courses/ml-zoomcamp/environment-setup/)
- Alexey Grigorev, [*Machine Learning Bookcamp*](https://www.manning.com/books/machine-learning-bookcamp) (Manning), chapter 1 and appendix C (NumPy)

**Trusted references to go deeper**

- uv — [official documentation](https://docs.astral.sh/uv/) (projects, `uv add`, `uv.lock`)
- NumPy — [NumPy: the absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html)
- NumPy — [Linear algebra (`numpy.linalg`) reference](https://numpy.org/doc/stable/reference/routines.linalg.html)
- 3Blue1Brown — [Essence of Linear Algebra](https://www.3blue1brown.com/topics/linear-algebra) (the best visual intuition for vectors, matrix multiplication and inverses)
- MIT OCW — [18.06 Linear Algebra (Gilbert Strang)](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/) for the full course
- Deisenroth, Faisal & Ong — [*Mathematics for Machine Learning*](https://mml-book.github.io/) (free PDF), chapter 2

Previous: [1.4 – 1.5 CRISP-DM & Model Selection](02-crisp-dm-model-selection.md) · Next: [1.9 pandas & Car-Price Practice](04-pandas-car-price.md)
