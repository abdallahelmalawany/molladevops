---
tags:
  - Machine learning
  - ML Course
  - NumPy
  - Linear algebra
---

# Environment, NumPy & Linear Algebra

<span class="exam-tag">Lessons 1.6 – 1.8</span>

!!! abstract "الدرس ده في 30 ثانية"
    - environment لكل مشروع، و versions **مثبتة**. الأسهل: **uv**.
    - `X.shape == (n, d)`: صفوف = أمثلة، أعمدة = features.
    - **Dot product** = اضرب كل واحد في اللي قصاده واجمع. وده **هو** توقّع الـ linear model.
    - **`X @ w`** = توقعات كل الصفوف مرة واحدة. أهم سطر في الموديول الجاي.

## 1. الـ environment (1.6) {#environment}

| Option | Good for | Notes |
|---|---|---|
| **uv** (recommended by the course) | Local setup on Linux / macOS / WSL | Very fast, creates a project with a lock file |
| **Anaconda / Miniconda** | Windows users, "batteries included" | Often the easiest on Windows |
| **GitHub Codespaces** | Zero local install | VS Code in the browser with Python preinstalled; free monthly hours |
| **Google Colab** | Quick experiments | NumPy, pandas, scikit-learn already installed; not for later Docker modules |

على Windows؟ **WSL2 + Ubuntu**. هتحتاجه للـ Docker بعدين.

=== "uv (المفضل)"

    ```bash
    # install uv (Linux / macOS / WSL)
    curl -LsSf https://astral.sh/uv/install.sh | sh

    # create a project for the course
    uv init ml-zoomcamp && cd ml-zoomcamp
    uv add numpy pandas scikit-learn matplotlib seaborn jupyter

    # start Jupyter inside the project environment
    uv run jupyter notebook
    ```

=== "conda"

    ```bash
    conda create -n ml-zoomcamp python=3.12
    conda activate ml-zoomcamp
    conda install numpy pandas scikit-learn matplotlib seaborn jupyter
    jupyter notebook
    ```

=== "pip + venv"

    ```bash
    python -m venv .venv
    source .venv/bin/activate          # Windows PowerShell: .venv\Scripts\Activate.ps1
    pip install numpy pandas scikit-learn matplotlib seaborn jupyter
    jupyter notebook
    ```

اتأكد:

```python
import numpy as np
import pandas as pd
import sklearn

all(v for v in [np.__version__, pd.__version__, sklearn.__version__])   # -> True
```

!!! info "زي الـ infrastructure"
    الـ `uv.lock` = تثبيت الـ versions. نفس الملف هيبقى أساس الـ **Docker image**. وmodel اتدرب على scikit-learn 1.5 ممكن مايفتحش على 1.7.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ model شغال عندك، وفي الـ container بيقع وهو بيتحمّل. أول شك؟</p>
<button>الـ GPU</button>
<button>version مختلفة من scikit-learn</button>
<button>الـ port</button>
<p class="why">الـ pickle مرتبط بالـ version. ثبّتها بـ lock file.</p>
</div>

## 2. NumPy للـ ML (1.7) {#numpy}

اللي محتاجه بس. الكامل في [كورس NumPy](../numpy/index.md).

```python
import numpy as np

np.zeros(3).tolist()                # -> [0.0, 0.0, 0.0]
np.ones(3).tolist()                 # -> [1.0, 1.0, 1.0]
np.full(3, 2.5).tolist()            # -> [2.5, 2.5, 2.5]
np.array([1, 2, 3]).tolist()        # -> [1, 2, 3]
np.arange(3, 7).tolist()            # -> [3, 4, 5, 6]      end excluded
np.linspace(0, 1, 5).tolist()       # -> [0.0, 0.25, 0.5, 0.75, 1.0]
```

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

أغلب الـ bugs في الـ ML **shape bugs**. اطبع `.shape` بعد كل خطوة.

**Seed**: نفس الأرقام كل مرة:

```python
import numpy as np

rng = np.random.default_rng(seed=2)     # modern API; same seed → same numbers
a = rng.random(3)                        # uniform in [0, 1)
b = np.random.default_rng(seed=2).random(3)
bool((a == b).all())                     # -> True    reproducible

rng.integers(0, 100, size=(2, 3)).shape  # -> (2, 3)  random ints in [0, 100)
rng.standard_normal(1000).shape          # -> (1000,) normal distribution
```

الفيديوهات بتستخدم `np.random.seed(2)` القديمة. شغالة، بس الجديد `default_rng`.

**عنصر بعنصر**:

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

**فلترة** (زي `WHERE`):

```python
import numpy as np

prices = np.array([9_500, 18_000, 6_000, 22_000])
(prices > 10_000).tolist()               # -> [False, True, False, True]
prices[prices > 10_000].tolist()         # -> [18000, 22000]   keep only expensive cars
int((prices > 10_000).sum())             # -> 2                count: True counts as 1
```

**ملخصات**: `axis=0` = لكل feature، و `axis=1` = لكل صف.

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

## 3. Linear algebra (1.8) {#3-linear-algebra-refresher-18}

ماتخافش. 3 عمليات بس.

| Object | NumPy | Shape | ML meaning |
|---|---|---|---|
| Scalar | `3.0` | `()` | bias `w0`, a single prediction |
| Vector | `np.array([…])` | `(d,)` | one example's features `xi`, weights `w`, target `y` |
| Matrix | 2-D array | `(n, d)` | feature matrix `X` |

```python
import numpy as np

u = np.array([2, 4, 5, 6])
v = np.array([1, 0, 0, 2])

(2 * u).tolist()     # -> [4, 8, 10, 12]   scalar × vector
(u + v).tolist()     # -> [3, 4, 5, 8]     vector + vector (same length)
(u * v).tolist()     # -> [2, 0, 0, 12]    element-wise — NOT the dot product
```

### Dot product

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 290" role="img" aria-label="A prediction is a dot product">
<marker id="m031" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-sub" x="110" y="40" text-anchor="middle">features x</text></g>
<g><text class="vz-sub" x="320" y="40" text-anchor="middle">weights w</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="60" y="55" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="110" y="77" text-anchor="middle">age</text><rect class="vz-box vz-app" x="163" y="55" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="213" y="77" text-anchor="middle">3</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="285" y="55" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="320" y="77" text-anchor="middle">-1000</text></g>
<g data-step="1" class="keep"><text class="vz-label vz-mono" x="480" y="78" text-anchor="start">3 x -1000 = -3000</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="60" y="100" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="110" y="122" text-anchor="middle">km</text><rect class="vz-box vz-app" x="163" y="100" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="213" y="122" text-anchor="middle">60</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="285" y="100" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="320" y="122" text-anchor="middle">-20</text></g>
<g data-step="2" class="keep"><text class="vz-label vz-mono" x="480" y="123" text-anchor="start">60 x -20 = -1200</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="60" y="145" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="110" y="167" text-anchor="middle">engine</text><rect class="vz-box vz-app" x="163" y="145" width="100" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="213" y="167" text-anchor="middle">1.6</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="285" y="145" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="320" y="167" text-anchor="middle">1500</text></g>
<g data-step="3" class="keep"><text class="vz-label vz-mono" x="480" y="168" text-anchor="start">1.6 x 1500 = 2400</text></g>
<g data-step="4" class="keep"><text class="vz-label vz-mono" x="480" y="213" text-anchor="start">+ base price 15000</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">price = 13,200</text></g>
</svg>
<ol class="mld-captions">
<li>السن: كل سنة <b>بتنقص</b> 1000.</li>
<li>الكيلومترات: كل ألف كيلو بينقص 20.</li>
<li>الموتور: كل لتر <b>بيزوّد</b> 1500.</li>
<li>وسعر أساسي (<b>bias</b>).</li>
<li>اجمعهم. ده كل اللي الـ linear model بيعمله!</li>
</ol>
</div>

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

```python
import numpy as np

x = np.array([3, 60, 1.6])          # one car
w = np.array([-1000, -20, 1500])    # learned weights
w0 = 15_000                         # bias
float(w0 + x @ w)                   # -> 13200.0   predicted price
```

### Matrix × vector

نفس الكلام، لكل العربيات مرة واحدة: dot product لكل **صف**.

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

<div class="mld-quiz" data-answer="1">
<p class="q"><code>X</code> شكلها (500, 8). الـ <code>w</code> لازم يبقى طوله؟</p>
<button>500</button>
<button>8</button>
<button>4000</button>
<p class="why">وزن لكل feature. والناتج (500,): توقع لكل صف.</p>
</div>

### Matrix × matrix

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 210" role="img" aria-label="The shape rule">
<marker id="m032" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><text class="vz-label vz-mono" x="130" y="80" text-anchor="middle">(n, k)</text></g>
<g data-step="1" class="keep"><text class="vz-label" x="220" y="80" text-anchor="middle">@</text></g>
<g data-step="1" class="keep"><text class="vz-label vz-mono" x="310" y="80" text-anchor="middle">(k, m)</text></g>
<g data-only="2"><polyline class="vz-arrow-accent vz-dash" points="145,95 145,130 290,130 290,95" marker-end="url(#m032)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="220" y="160" text-anchor="middle">inner sizes must match</text></g>
<g data-step="3" class="keep"><text class="vz-label" x="400" y="80" text-anchor="middle">=</text></g>
<g data-step="3" class="keep"><text class="vz-label vz-mono" x="490" y="80" text-anchor="middle">(n, m)</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="400" y="160" text-anchor="middle">the outer sizes remain</text></g>
</svg>
<ol class="mld-captions">
<li>عايز تضرب اتنين؟</li>
<li>الرقمين اللي <b>جوه</b> لازم زي بعض.</li>
<li>واللي <b>بره</b> هما شكل الناتج.</li>
</ol>
</div>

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

| Operation | Shapes | Result |
|---|---|---|
| vector · vector | `(d,) @ (d,)` | scalar |
| matrix · vector | `(n, d) @ (d,)` | `(n,)` |
| matrix · matrix | `(n, k) @ (k, m)` | `(n, m)` |
| mismatch | `(n, d) @ (k,)` with `d ≠ k` | `ValueError` |

!!! warning "`*` مش `@`"
    `*` عنصر بعنصر. لو الأشكال ركبت بالصدفة هتاخد رقم غلط **من غير error**.

### Identity و inverse

الـ identity = الـ "1" بتاع المصفوفات:

```python
import numpy as np

I = np.eye(3)
I.tolist()        # -> [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]

U = np.array([[2, 4, 5], [1, 2, 1], [3, 1, 2]])
bool(((U @ I) == U).all())   # -> True
```

الـ inverse بيلغي الـ matrix (زي 5 × ⅕ = 1). للمربعة بس، ومش كلها:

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

!!! note "الموديول الجاي في سطر"
    `w = (XᵀX)⁻¹ Xᵀ y` ← ده اللي بيجيب أحسن أوزان. transpose وضرب و inverse. كل اللي هنا، مع بعض.

<div class="mld-quiz" data-answer="1">
<p class="q">عندك عمودين نفس القيم بالظبط في <code>X</code>. إيه اللي هيحصل في <code>(XᵀX)⁻¹</code>؟</p>
<button>أسرع</button>
<button>مفيش inverse، أو أوزان ضخمة مش ثابتة</button>
<button>عادي</button>
<p class="why">مش هيعرف يوزّع التأثير على أنهي واحد. الحل: امسح واحد، أو **regularization**.</p>
</div>

## 4. أخطاء شائعة

| Mistake | Better |
|---|---|
| Installing packages into the system Python | One virtual env per project (`uv` / conda / venv) |
| Not pinning versions | Lock file / `==` pins; the same versions go into Docker later |
| Python `for` loops over rows | Vectorised NumPy (`X @ w`, `a[a > 0]`, `a.mean(axis=0)`) |
| Using `*` when you meant `@` | `@` for dot / matrix products |
| Ignoring shapes until something breaks | Check `.shape` after every step; `(n, d) @ (d,) → (n,)` |
| Comparing floats with `==` | `np.allclose` / `np.isclose` |
| No random seed | `np.random.default_rng(seed)` for reproducible experiments |

## Exercises

??? question "1. [1, 2, 3] · [4, 5, 6] من دماغك."
    4 + 10 + 18 = **32**.

??? question "2. 1000 عربية و 5 features. شكل X و y و w والتوقعات؟"
    `(1000, 5)` و `(1000,)` و `(5,)` و `(1000,)`.

??? question "3. (3, 2) @ (3, 2)؟"
    Error: 2 ≠ 3. `A @ B.T` ← (3, 3).

??? question "4. من غير NumPy: اكتب predict لعربية واحدة."
    ```python
    def predict(x, w, w0):
        return w0 + sum(a * b for a, b in zip(x, w))
    predict([3, 60, 1.6], [-1000, -20, 1500], 15_000)   # -> 13200.0
    ```

## Quick recap

- [x] env لكل مشروع، و lock file.
- [x] (n, d)، و `axis=0` لكل feature.
- [x] `w0 + x @ w` توقع واحد. `w0 + X @ w` كلهم.
- [x] (n, k) @ (k, m) ← (n, m).

## Resources

- [Playlist](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) 1.6 – 1.8 · [Environment setup](https://datatalks.club/docs/courses/ml-zoomcamp/environment-setup/) · [uv docs](https://docs.astral.sh/uv/)
- [3Blue1Brown: Essence of linear algebra](https://www.3blue1brown.com/topics/linear-algebra) (اتفرج على أول 4) · [Mathematics for ML](https://mml-book.github.io/) chapter 2
