---
tags:
  - NumPy
  - Python for ML
---

# Performance & Memory

!!! abstract "الدرس ده في 30 ثانية"
    - أول سؤال: فيه **Python loop**؟ شيله.
    - ماتعملش `np.append` جوه loop. احجز الأول.
    - `float32` = نص الـ memory وغالباً أسرع.
    - **قيس قبل ما تحسّن**: `%timeit`.
    - NumPy مش كفاية؟ **Numba**.

## 1. شيل الـ loop

```python
import numpy as np

x = np.random.default_rng(0).random(1_000_000)

# Slow: Python loop
def loop_square_sum(arr):
    total = 0.0
    for v in arr:
        total += v * v
    return total

# Fast: vectorised
def vec_square_sum(arr):
    return float(np.dot(arr, arr))        # or (arr * arr).sum()

np.isclose(loop_square_sum(x[:1000]), vec_square_sum(x[:1000]))   # -> np.True_
```

| Loop pattern | Vectorised |
|---|---|
| `for i: out[i] = a[i] + b[i]` | `a + b` |
| `if x > 0: ... else: ...` per element | `np.where(x > 0, f(x), g(x))` |
| running total | `np.cumsum` |
| count matches | `(a > t).sum()` |
| nested loops over pairs | broadcasting `a[:, None] - b[None, :]` |
| loop of matrix products | batched `@` / `einsum` |

## 2. الترتيب في الـ memory

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="Row-major order and the CPU cache">
<marker id="m111" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="40" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="63" y="62" text-anchor="middle">0</text><rect class="vz-box vz-app" x="89" y="40" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="112" y="62" text-anchor="middle">1</text><rect class="vz-box vz-app" x="138" y="40" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="161" y="62" text-anchor="middle">2</text><rect class="vz-box vz-app" x="187" y="40" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="210" y="62" text-anchor="middle">3</text><rect class="vz-box vz-app" x="40" y="77" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="63" y="99" text-anchor="middle">4</text><rect class="vz-box vz-app" x="89" y="77" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="112" y="99" text-anchor="middle">5</text><rect class="vz-box vz-app" x="138" y="77" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="161" y="99" text-anchor="middle">6</text><rect class="vz-box vz-app" x="187" y="77" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="210" y="99" text-anchor="middle">7</text><rect class="vz-box vz-app" x="40" y="114" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="63" y="136" text-anchor="middle">8</text><rect class="vz-box vz-app" x="89" y="114" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="112" y="136" text-anchor="middle">9</text><rect class="vz-box vz-app" x="138" y="114" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="161" y="136" text-anchor="middle">10</text><rect class="vz-box vz-app" x="187" y="114" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="210" y="136" text-anchor="middle">11</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="63" y="207" text-anchor="middle">0</text><rect class="vz-box vz-app" x="89" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="112" y="207" text-anchor="middle">1</text><rect class="vz-box vz-app" x="138" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="161" y="207" text-anchor="middle">2</text><rect class="vz-box vz-app" x="187" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="210" y="207" text-anchor="middle">3</text><rect class="vz-box vz-app" x="236" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="259" y="207" text-anchor="middle">4</text><rect class="vz-box vz-app" x="285" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="308" y="207" text-anchor="middle">5</text><rect class="vz-box vz-app" x="334" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="357" y="207" text-anchor="middle">6</text><rect class="vz-box vz-app" x="383" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="406" y="207" text-anchor="middle">7</text><rect class="vz-box vz-app" x="432" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="455" y="207" text-anchor="middle">8</text><rect class="vz-box vz-app" x="481" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="504" y="207" text-anchor="middle">9</text><rect class="vz-box vz-app" x="530" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="553" y="207" text-anchor="middle">10</text><rect class="vz-box vz-app" x="579" y="185" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="602" y="207" text-anchor="middle">11</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="700" y="207" text-anchor="end">memory</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="400" y="60" text-anchor="start">along a row: neighbours, fast</text></g>
<g data-only="2"><polyline class="vz-arrow-accent vz-dash" points="55,232 230,232" marker-end="url(#m111)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="400" y="60" text-anchor="start">down a column: jumps, slower</text></g>
<g data-only="3"><polyline class="vz-arrow-accent vz-dash" points="63,182 110,165 259,182" marker-end="url(#m111)"/></g>
<g data-only="3"><polyline class="vz-arrow-accent vz-dash" points="259,182 310,165 455,182" marker-end="url(#m111)"/></g>
</svg>
<ol class="mld-captions">
<li>الـ matrix متخزنة صف ورا صف (<b>C order</b>).</li>
<li>ماشي في صف؟ الأرقام جنب بعض، والـ CPU بيجيبهم دفعة واحدة.</li>
<li>ماشي في عمود؟ كل خطوة قفزة.</li>
</ol>
</div>

```python
import numpy as np

a = np.zeros((1000, 1000))          # C-order (row-major) by default
a.flags["C_CONTIGUOUS"]             # -> True
a.T.flags["C_CONTIGUOUS"]           # -> False   transpose is a strided view
a.strides                           # -> (8000, 8)

b = np.ascontiguousarray(a.T)       # make contiguous copy when a library needs it
```

## 3. قلل النسخ

```python
import numpy as np

a = np.ones(1_000_000)

b = a * 2          # allocates a new array
a *= 2             # in place, no allocation
np.add(a, 1, out=a)

v = a[100:200]     # view — free
c = a[[1, 2, 3]]   # fancy indexing — copy
np.asarray(a) is a # -> True   no copy when already an ndarray
```

`y = a * 2 + b * 3 - c` بيعمل كذا array مؤقت. arrays ضخمة؟ `out=` أو **numexpr**.

## 4. نوع أصغر

```python
import numpy as np

n = 10_000_000
np.zeros(n, dtype=np.float64).nbytes // 1_000_000   # -> 80 (MB)
np.zeros(n, dtype=np.float32).nbytes // 1_000_000   # -> 40
np.zeros(n, dtype=np.uint8).nbytes // 1_000_000     # -> 10
```

## 5. احجز، ماتزوّدش

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="np.append copies everything every time">
<marker id="m112" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-app" x="60" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="82" text-anchor="middle">0</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="420" y="82" text-anchor="start">append 1: copy 1</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="60" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="82" text-anchor="middle">0</text><rect class="vz-box vz-app" x="107" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="129" y="82" text-anchor="middle">1</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="420" y="82" text-anchor="start">append 2: copy 2</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="60" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="82" text-anchor="middle">0</text><rect class="vz-box vz-app" x="107" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="129" y="82" text-anchor="middle">1</text><rect class="vz-box vz-app" x="154" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="176" y="82" text-anchor="middle">2</text><rect class="vz-box vz-app" x="201" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="223" y="82" text-anchor="middle">3</text><rect class="vz-box vz-app" x="248" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="270" y="82" text-anchor="middle">4</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="420" y="82" text-anchor="start">append 5: copy 5</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="100" text-anchor="middle">1000 appends = 500,000 copied values</text></g>
<g data-only="4"><text class="vz-sub" x="360" y="125" text-anchor="middle">np.empty(1000) then fill: 1000</text></g>
</svg>
<ol class="mld-captions">
<li>كل <code>append</code> بتعمل array جديد وتنقل كل القديم.</li>
<li>واحد زيادة = نقل الكل.</li>
<li>وكل مرة أكتر.</li>
<li>المجموع O(n²). احجز المكان مرة واحدة، أو اجمع في Python list.</li>
</ol>
</div>

```python
import numpy as np

# Bad: O(n²) copying
out = np.array([])
for i in range(1000):
    out = np.append(out, i * i)

# Good: pre-allocate
out = np.empty(1000)
for i in range(1000):
    out[i] = i * i

# Best: vectorise
out = np.arange(1000) ** 2
```

## 6. الـ function الصح

| Instead of | Use | Why |
|---|---|---|
| `np.linalg.inv(A) @ b` | `np.linalg.solve(A, b)` | Faster, more accurate |
| `np.sort(a)[-k:]` | `np.partition(a, -k)[-k:]` | O(n) vs O(n log n) |
| `np.vectorize(f)` | Real ufunc expressions | `vectorize` is a Python loop |
| `eig` on symmetric matrices | `eigh` | Faster, real results |
| Python `sum(arr)` | `arr.sum()` | C loop |
| `a.astype(float)` repeatedly | Create with the right dtype once | Avoid copies |

<div class="mld-quiz" data-answer="1">
<p class="q">عايز أكبر 5 من 10 مليون score، مش مهم ترتيبهم.</p>
<button><code>np.sort(a)[-5:]</code></button>
<button><code>np.partition(a, -5)[-5:]</code></button>
<button>loop</button>
<p class="why">O(n) بدل O(n log n).</p>
</div>

## 7. Sliding window

```python
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view

x = np.arange(8)
w = sliding_window_view(x, window_shape=3)     # (6, 3) view, no copy
w[:2]                                          # -> array([[0, 1, 2], [1, 2, 3]])
w.mean(axis=1)                                 # moving average
# -> array([1., 2., 3., 4., 5., 6.])
```

moving average من غير loop ومن غير نسخ. (الـ view ده read-only.)

## 8. قيس

```python
import numpy as np
import timeit

a = np.random.default_rng(0).random(100_000)
t_vec = timeit.timeit(lambda: np.sqrt(a), number=100)
t_loop = timeit.timeit(lambda: [v ** 0.5 for v in a], number=5) * 20
print(f"vectorised {t_vec:.3f}s vs loop {t_loop:.3f}s for 100 runs")
```

- Jupyter: `%timeit` · `%prun` · `%memit`.
- الـ BLAS بياخد كل الـ cores؟ `OMP_NUM_THREADS=1` أو **threadpoolctl**. مهم جداً جوه container عليه CPU limit.

## 9. لما NumPy مايكفيش

| Tool | When |
|---|---|
| **Numba** (`@njit`) | Loops that can't be vectorised — compiles Python to machine code |
| **numexpr** | Large element-wise expressions without temporaries |
| **CuPy** / **JAX** | GPU acceleration with a NumPy-like API |
| **Dask** | Arrays larger than memory / parallel chunks |
| **Cython** | Hand-written C extensions |
| Free-threaded Python (3.13t/3.14t) | NumPy 2.x supports it — true multi-threading without the GIL |

<div class="mld-quiz" data-answer="0">
<p class="q">loop كل خطوة فيه محتاجة نتيجة اللي قبلها، ومينفعش vectorise. أسهل حل؟</p>
<button>Numba <code>@njit</code></button>
<button><code>np.vectorize</code></button>
<button>Dask</button>
<p class="why">بيحوّل الـ loop لـ machine code بـ decorator واحد. و vectorize مابيسرّعش حاجة.</p>
</div>

## Exercises

??? question "1. سرّع: `[x**2 if x > 0 else 0 for x in a]`."
    `np.where(a > 0, a**2, 0)`

??? question "2. الـ pod عليه limit 2 CPU و NumPy بطيء أوي. ليه؟"
    الـ BLAS شايف 64 core بتاعة الـ node وبيفتح 64 thread، والـ CFS بيخنقهم. `OMP_NUM_THREADS=2` في الـ env.

## Quick recap

- [x] loop ← masks, where, broadcasting.
- [x] view و in-place و float32.
- [x] احجز الأول.
- [x] solve · partition · eigh.
- [x] قيس، وبعدين Numba.

## Resources

- [Numba](https://numba.readthedocs.io/) · [From Python to NumPy](https://www.labri.fr/perso/nrougier/from-python-to-numpy/)
