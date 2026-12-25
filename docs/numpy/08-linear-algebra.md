---
tags:
  - NumPy
  - Python for ML
---

# Linear Algebra

!!! abstract "الدرس ده في 30 ثانية"
    - **`@`** = matrix product. والقاعدة: `(n, k) @ (k, m) ← (n, m)`.
    - حل `Ax = b`: **`solve`**، مش `inv(A) @ b`.
    - خط على نقط: `lstsq`. PCA: `svd`.
    - `X @ w` = توقّع model لكل الصفوف مرة واحدة.

## 1. الضرب

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Matrix product: row times column">
<marker id="m081" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-app" x="40" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="92" text-anchor="middle">1</text><rect class="vz-box vz-app" x="93" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="92" text-anchor="middle">2</text><rect class="vz-box vz-app" x="40" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="129" text-anchor="middle">3</text><rect class="vz-box vz-app" x="93" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="129" text-anchor="middle">4</text></g>
<g><text class="vz-label" x="165" y="112" text-anchor="middle">@</text></g>
<g><rect class="vz-box vz-shell" x="190" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="92" text-anchor="middle">5</text><rect class="vz-box vz-shell" x="243" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="92" text-anchor="middle">6</text><rect class="vz-box vz-shell" x="190" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="129" text-anchor="middle">7</text><rect class="vz-box vz-shell" x="243" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="129" text-anchor="middle">8</text></g>
<g><text class="vz-label" x="315" y="112" text-anchor="middle">=</text></g>
<g data-only="1"><rect class="vz-box vz-kernel" x="40" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="92" text-anchor="middle">1</text><rect class="vz-box vz-kernel" x="93" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="92" text-anchor="middle">2</text><rect class="vz-box vz-app" x="40" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="129" text-anchor="middle">3</text><rect class="vz-box vz-app" x="93" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="129" text-anchor="middle">4</text></g>
<g data-only="1"><rect class="vz-box vz-kernel" x="190" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="92" text-anchor="middle">5</text><rect class="vz-box vz-shell" x="243" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="92" text-anchor="middle">6</text><rect class="vz-box vz-kernel" x="190" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="129" text-anchor="middle">7</text><rect class="vz-box vz-shell" x="243" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="129" text-anchor="middle">8</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="340" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="365" y="92" text-anchor="middle">19</text></g>
<g data-only="1"><text class="vz-label vz-mono" x="470" y="112" text-anchor="start">1*5 + 2*7 = 19</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="40" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="92" text-anchor="middle">1</text><rect class="vz-box vz-kernel" x="93" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="92" text-anchor="middle">2</text><rect class="vz-box vz-app" x="40" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="129" text-anchor="middle">3</text><rect class="vz-box vz-app" x="93" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="129" text-anchor="middle">4</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="190" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="92" text-anchor="middle">5</text><rect class="vz-box vz-kernel" x="243" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="92" text-anchor="middle">6</text><rect class="vz-box vz-shell" x="190" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="129" text-anchor="middle">7</text><rect class="vz-box vz-kernel" x="243" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="129" text-anchor="middle">8</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="340" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="365" y="92" text-anchor="middle">19</text><rect class="vz-box vz-hw" x="393" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="418" y="92" text-anchor="middle">22</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="470" y="112" text-anchor="start">1*6 + 2*8 = 22</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="40" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="92" text-anchor="middle">1</text><rect class="vz-box vz-app" x="93" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="92" text-anchor="middle">2</text><rect class="vz-box vz-kernel" x="40" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="129" text-anchor="middle">3</text><rect class="vz-box vz-kernel" x="93" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="129" text-anchor="middle">4</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="190" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="92" text-anchor="middle">5</text><rect class="vz-box vz-shell" x="243" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="92" text-anchor="middle">6</text><rect class="vz-box vz-kernel" x="190" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="215" y="129" text-anchor="middle">7</text><rect class="vz-box vz-shell" x="243" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="268" y="129" text-anchor="middle">8</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="340" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="365" y="92" text-anchor="middle">19</text><rect class="vz-box vz-hw" x="393" y="70" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="418" y="92" text-anchor="middle">22</text><rect class="vz-box vz-hw" x="340" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="365" y="129" text-anchor="middle">43</text><rect class="vz-box vz-hw" x="393" y="107" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="418" y="129" text-anchor="middle">50</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="470" y="112" text-anchor="start">3*5 + 4*7 = 43</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="220" text-anchor="middle">(2, 2) @ (2, 2) = (2, 2)     inner sizes must match</text></g>
</svg>
<ol class="mld-captions">
<li>أول <b>صف</b> × أول <b>عمود</b>، واجمع.</li>
<li>نفس الصف × العمود التاني.</li>
<li>الصف التاني، وهكذا.</li>
<li>عدد أعمدة الأول لازم = عدد صفوف التاني.</li>
</ol>
</div>

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])
v = np.array([1, 1])

A * B            # -> array([[ 5, 12], [21, 32]])   element-wise (Hadamard)
A @ B            # -> array([[19, 22], [43, 50]])   matrix product
np.matmul(A, B)  # same as @
A @ v            # -> array([3, 7])                 matrix-vector
np.dot(v, v)     # -> np.int64(2)                   dot product of vectors
np.vdot(v, v)    # -> np.int64(2)
np.inner(v, v)   # -> np.int64(2)
np.outer(v, [1, 2, 3])   # -> array([[1, 2, 3], [1, 2, 3]])
np.cross([1, 0, 0], [0, 1, 0])   # -> array([0, 0, 1])   (3-D vectors only)
np.vecdot(np.array([[1, 2], [3, 4]]), np.array([1, 1]))   # -> array([3, 7])  batched dot
np.matvec(A, v)  # -> array([3, 7])                 NumPy 2.2+
```

| Operation | Use |
|---|---|
| `*` | Element-wise |
| `@` / `np.matmul` | Matrix product; **batched** over leading axes |
| `np.dot` | Dot/matrix product (older; avoid for N-D) |
| `np.vecdot`, `np.matvec`, `np.vecmat` | Explicit batched vector/matrix ops (array-API style) |
| `np.einsum` | Any contraction with index notation |

```python
import numpy as np

X = np.ones((100, 3))      # 100 samples, 3 features
w = np.ones((3, 1))        # weights
(X @ w).shape              # -> (100, 1)

batch = np.ones((8, 4, 5)) @ np.ones((8, 5, 2))   # batched matmul
batch.shape                # -> (8, 4, 2)
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>X</code> شكلها (100, 3) و <code>w</code> شكلها (3,). <code>X @ w</code> شكلها؟</p>
<button>(3,)</button>
<button>(100,)</button>
<button>error</button>
<p class="why">100 صف، كل واحد طلع منه رقم. ده بالظبط prediction لـ 100 sample.</p>
</div>

### `einsum`

تكتب الأبعاد بحروف. اللي مش موجود في الناتج **بيتجمع**:

```python
import numpy as np

A = np.arange(6).reshape(2, 3); B = np.arange(12).reshape(3, 4)
np.einsum("ij,jk->ik", A, B).shape   # -> (2, 4)    matrix multiply
np.einsum("ii->", np.eye(3))          # -> np.float64(3.0)   trace
np.einsum("ij->ji", A).shape          # -> (3, 2)    transpose
np.einsum("bi,bi->b", A, A)           # -> array([ 5, 50])   row-wise dot products
```

## 2. الأساسيات

```python
import numpy as np

A = np.array([[4.0, 7.0], [2.0, 6.0]])

np.linalg.det(A)                 # -> np.float64(10.000000000000002)
A_inv = np.linalg.inv(A)
np.allclose(A @ A_inv, np.eye(2))   # -> True
np.linalg.matrix_rank(A)         # -> np.int64(2)
np.trace(A)                      # -> np.float64(10.0)
np.linalg.norm([3, 4])           # -> np.float64(5.0)     L2 norm
np.linalg.norm([3, -4], ord=1)   # -> np.float64(7.0)     L1 norm
np.linalg.norm(A, "fro")         # Frobenius norm
np.linalg.matrix_power(A, 2)     # A @ A
```

(الـ det طلع `10.000000000000002`: كسور الكمبيوتر، عادي.)

## 3. حل معادلات

```python
import numpy as np

# 2x + y = 5 ; x + 3y = 10
A = np.array([[2.0, 1.0], [1.0, 3.0]])
b = np.array([5.0, 10.0])
x = np.linalg.solve(A, b)
x                                # -> array([1., 3.])
np.allclose(A @ x, b)            # -> True
```

ليه مش `inv`؟ أبطأ، وأخطاء الـ rounding أكبر. تقريباً عمرك ما هتحتاج inverse صريح.

## 4. خط يعدّي وسط النقط

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 260" role="img" aria-label="Least squares fit">
<marker id="m082" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="60,220 660,220" marker-end="url(#m082)"/></g>
<g><polyline class="vz-arrow" points="60,220 60,30" marker-end="url(#m082)"/></g>
<g data-step="1" class="keep"></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="110" y="175" width="12" height="12" rx="3"/><text class="vz-label" x="116" y="186" text-anchor="middle"></text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="200" y="160" width="12" height="12" rx="3"/><text class="vz-label" x="206" y="171" text-anchor="middle"></text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="290" y="120" width="12" height="12" rx="3"/><text class="vz-label" x="296" y="131" text-anchor="middle"></text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="380" y="110" width="12" height="12" rx="3"/><text class="vz-label" x="386" y="121" text-anchor="middle"></text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="470" y="70" width="12" height="12" rx="3"/><text class="vz-label" x="476" y="81" text-anchor="middle"></text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="560" y="60" width="12" height="12" rx="3"/><text class="vz-label" x="566" y="71" text-anchor="middle"></text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="80,195 620,40" marker-end="url(#m082)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="520" y="180" text-anchor="middle">y = 3x + 2</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="520" y="180" text-anchor="middle">smallest sum of squared distances</text></g>
</svg>
<ol class="mld-captions">
<li>نقط مش على خط واحد بالظبط (الواقع فيه noise).</li>
<li><code>lstsq</code> بتلاقي أحسن خط.</li>
<li>"أحسن" = مجموع مربعات المسافات أقل ما يمكن. ده linear regression.</li>
</ol>
</div>

```python
import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 50)
y = 3.0 * x + 2.0 + rng.normal(0, 1, 50)

X = np.column_stack([x, np.ones_like(x)])         # design matrix [x, 1]
coef, residuals, rank, sv = np.linalg.lstsq(X, y, rcond=None)
slope, intercept = coef                            # ≈ 3, ≈ 2
round(float(slope))                                # -> 3

np.polyfit(x, y, deg=1)                            # same fit via polynomial helper
```

الحيلة: عمود `ones` جنب `x` علشان الـ intercept يبقى وزن عادي زي الباقي.

## 5. Decompositions

```python
import numpy as np

S = np.array([[2.0, 1.0], [1.0, 2.0]])     # symmetric

vals, vecs = np.linalg.eig(S)              # general eigen-decomposition
vals_h, vecs_h = np.linalg.eigh(S)         # symmetric/Hermitian: faster, sorted, real
vals_h                                     # -> array([1., 3.])

M = np.arange(6, dtype=float).reshape(2, 3)
U, s, Vt = np.linalg.svd(M, full_matrices=False)
np.allclose(U @ np.diag(s) @ Vt, M)        # -> True

Q, R = np.linalg.qr(np.array([[1.0, 2.0], [3.0, 4.0]]))
L = np.linalg.cholesky(S)                  # S = L @ L.T for positive-definite S
np.linalg.pinv(M).shape                    # -> (3, 2)   pseudo-inverse
```

| Function | Purpose |
|---|---|
| `eig`, `eigvals` | Eigenvalues/vectors (general) |
| `eigh`, `eigvalsh` | Symmetric/Hermitian (use for covariance matrices, PCA) |
| `svd` | Singular value decomposition (PCA, low-rank approx, recommender systems) |
| `qr` | QR decomposition |
| `cholesky` | Positive-definite matrices |
| `pinv` | Pseudo-inverse (non-square / singular) |
| `cond` | Condition number (numerical stability) |

### PCA في 5 سطور

```python
import numpy as np

rng = np.random.default_rng(1)
X = rng.normal(size=(200, 3)) @ np.array([[3, 0, 0], [1, 1, 0], [0, 0, 0.1]])

Xc = X - X.mean(axis=0)
U, s, Vt = np.linalg.svd(Xc, full_matrices=False)
explained = s**2 / (s**2).sum()
X2 = Xc @ Vt[:2].T          # project onto the first 2 principal components
X2.shape                    # -> (200, 2)
```

نقّص 100 feature لـ 2 علشان ترسمهم، وخليت أكتر حاجة بتتغير.

<div class="mld-quiz" data-answer="1">
<p class="q">أول خطوة في PCA ومن غيرها النتيجة غلط؟</p>
<button>normalise</button>
<button>تطرح المتوسط من كل عمود</button>
<button>تعمل inverse</button>
<p class="why">الـ SVD بيدوّر على الاتجاهات حوالين نقطة الأصل، فلازم الداتا تبقى حواليها.</p>
</div>

## Exercises

??? question "1. 3 شاي و 2 قهوة = 70 جنيه. 1 شاي و 4 قهوة = 90. سعر كل واحد؟"
    ```python
    import numpy as np
    A = np.array([[3.0, 2.0], [1.0, 4.0]])
    np.linalg.solve(A, np.array([70.0, 90.0])).round(2)   # -> array([10., 20.])
    ```

??? question "2. طول الـ vector (3, 4)؟ وخلّي طوله 1."
    ```python
    import numpy as np
    v = np.array([3.0, 4.0])
    v / np.linalg.norm(v)        # -> array([0.6, 0.8])
    ```

## Quick recap

- [x] `*` عنصر، `@` matrix.
- [x] (n, k) @ (k, m) ← (n, m).
- [x] `solve` مش `inv`.
- [x] `lstsq` regression، `svd` PCA، `eigh` للـ symmetric.

## Resources

- [numpy.linalg](https://numpy.org/doc/stable/reference/routines.linalg.html) · [3Blue1Brown: Essence of linear algebra](https://www.3blue1brown.com/topics/linear-algebra)
