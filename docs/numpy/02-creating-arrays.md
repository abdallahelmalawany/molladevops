---
tags:
  - NumPy
  - Python for ML
---

# Creating Arrays

!!! abstract "الدرس ده في 30 ثانية"
    - من list: `np.array`. جاهزة: `zeros` · `ones` · `full` · `eye`.
    - **`arange`**: بتحدد **الخطوة**، والنهاية **مش** داخلة.
    - **`linspace`**: بتحدد **العدد**، والنهاية **داخلة**.
    - عشوائي: `rng = np.random.default_rng(42)`.

## 1. من Python

```python
import numpy as np

a = np.array([1, 2, 3])                 # 1-D
b = np.array([[1, 2, 3], [4, 5, 6]])    # 2-D, shape (2, 3)
c = np.array([1, 2, 3], dtype=np.float32)
d = np.array([[1, 2], [3, 4]], ndmin=3) # force at least 3 dims -> shape (1, 2, 2)

b.shape            # -> (2, 3)
c.dtype            # -> dtype('float32')
np.array([1, 2.5]) # -> array([1. , 2.5])   (upcast to float64)
```

عندك array جاهز؟ `np.asarray(x)` مابينسخش. و `np.array(x)` بينسخ.

## 2. مليانة بحاجة

```python
import numpy as np

np.zeros(3)                 # -> array([0., 0., 0.])
np.zeros((2, 3), dtype=int) # 2x3 of 0
np.ones((2, 2))             # -> array([[1., 1.], [1., 1.]])
np.full((2, 3), 7)          # -> array([[7, 7, 7], [7, 7, 7]])
np.empty((2, 2))            # uninitialised memory — values are garbage, fast
np.eye(3)                   # 3x3 identity matrix
np.identity(3)              # same, always square
np.diag([1, 2, 3])          # diagonal matrix from a vector

x = np.array([[1, 2], [3, 4]])
np.zeros_like(x)            # -> array([[0, 0], [0, 0]])   same shape & dtype
np.ones_like(x, dtype=float)
np.full_like(x, 9)
np.empty_like(x)
```

!!! warning "`np.empty` مش أصفار"
    بتاخد memory زي ما هي بالزبالة اللي فيها. سريعة، بس لازم تملاها كلها بعدها.

الـ shape **tuple**: `np.zeros((2, 3))`. لو كتبت `np.zeros(2, 3)` هيفتكر الـ 3 دي dtype ويطلع error.

## 3. `arange` ولا `linspace`؟

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 240" role="img" aria-label="arange versus linspace">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label vz-mono" x="30" y="45" text-anchor="start">np.arange(0, 1, 0.25)</text></g>
<g><text class="vz-label vz-mono" x="30" y="150" text-anchor="start">np.linspace(0, 1, 5)</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="60" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="82" text-anchor="middle">0</text><rect class="vz-box vz-shell" x="103" y="60" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="82" text-anchor="middle">0.25</text><rect class="vz-box vz-shell" x="176" y="60" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="211" y="82" text-anchor="middle">0.5</text><rect class="vz-box vz-shell" x="249" y="60" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="284" y="82" text-anchor="middle">0.75</text></g>
<g data-step="1" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="420" y="84" text-anchor="start">step = 0.25, stop excluded</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="30" y="165" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="187" text-anchor="middle">0</text><rect class="vz-box vz-app" x="103" y="165" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="138" y="187" text-anchor="middle">0.25</text><rect class="vz-box vz-app" x="176" y="165" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="211" y="187" text-anchor="middle">0.5</text><rect class="vz-box vz-app" x="249" y="165" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="284" y="187" text-anchor="middle">0.75</text><rect class="vz-box vz-kernel" x="322" y="165" width="70" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="357" y="187" text-anchor="middle">1</text></g>
<g data-step="2" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="420" y="189" text-anchor="start">5 points, stop included</text></g>
</svg>
<ol class="mld-captions">
<li><b>arange</b>: "امشي 0.25 كل مرة، وقف <b>قبل</b> الـ 1".</li>
<li><b>linspace</b>: "عايز 5 نقط من 0 <b>لحد</b> 1".</li>
</ol>
</div>

```python
import numpy as np

np.arange(5)              # -> array([0, 1, 2, 3, 4])
np.arange(2, 10, 3)       # -> array([2, 5, 8])            start, stop (excluded), step
np.arange(0, 1, 0.25)     # -> array([0.  , 0.25, 0.5 , 0.75])

np.linspace(0, 1, 5)      # -> array([0.  , 0.25, 0.5 , 0.75, 1.  ])  stop INCLUDED
np.linspace(0, 1, 5, endpoint=False)  # -> array([0. , 0.2, 0.4, 0.6, 0.8])
np.logspace(0, 3, 4)      # -> array([   1.,   10.,  100., 1000.])

xs, ys = np.meshgrid(np.arange(3), np.arange(2))   # coordinate grids
xs                        # -> array([[0, 1, 2], [0, 1, 2]])
ys                        # -> array([[0, 0, 0], [1, 1, 1]])
```

مع كسور استخدم `linspace`. الـ `arange` بالكسور ممكن يديك عنصر زيادة أو ناقص بسبب الـ rounding.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>np.arange(0, 10, 2)</code> فيها كام عنصر؟</p>
<button>6</button>
<button>5</button>
<button>10</button>
<p class="why">0, 2, 4, 6, 8. الـ 10 مش داخلة.</p>
</div>

## 4. عشوائي

```python
import numpy as np

rng = np.random.default_rng(seed=42)   # modern Generator API
rng.random((2, 3))                     # uniform [0, 1)
rng.integers(0, 10, size=5)            # ints in [0, 10)
rng.normal(loc=0, scale=1, size=(3,))  # Gaussian
```

التفاصيل في [الدرس 09](09-random.md).

## 5. طرق تانية

```python
import numpy as np

np.fromfunction(lambda i, j: i * 10 + j, (2, 3), dtype=int)
# -> array([[ 0,  1,  2], [10, 11, 12]])

np.fromiter((x * x for x in range(5)), dtype=np.int64)
# -> array([ 0,  1,  4,  9, 16])

np.tri(3, dtype=int)        # lower-triangular ones
# -> array([[1, 0, 0], [1, 1, 0], [1, 1, 1]])

np.repeat([1, 2], 3)        # -> array([1, 1, 1, 2, 2, 2])
np.tile([1, 2], 3)          # -> array([1, 2, 1, 2, 1, 2])
```

`repeat` بيكرر **كل عنصر**، و `tile` بيكرر **الكل**. ومن ملفات: [الدرس 10](10-io-interop.md).

| Function | Creates |
|---|---|
| `np.array`, `np.asarray` | From lists/tuples/other arrays |
| `np.zeros`, `np.ones`, `np.full`, `np.empty` | Filled arrays of a shape |
| `*_like` versions | Same shape/dtype as another array |
| `np.eye`, `np.identity`, `np.diag` | Identity / diagonal matrices |
| `np.arange` | Evenly spaced by **step** |
| `np.linspace`, `np.logspace` | Evenly spaced by **count** (linear / log) |
| `np.meshgrid` | Coordinate matrices |
| `np.fromfunction`, `np.fromiter` | From a function / iterator |
| `rng.random`, `rng.integers`, `rng.normal` | Random values |

## Exercises

??? question "1. اعمل 5×5 كلها 7 من نوع float32."
    ```python
    import numpy as np
    a = np.full((5, 5), 7, dtype=np.float32)
    a.dtype          # -> dtype('float32')
    ```

??? question "2. 100 نقطة من 0 لـ 2π علشان ترسم sin."
    ```python
    import numpy as np
    x = np.linspace(0, 2 * np.pi, 100)
    x.size           # -> 100
    ```

??? question "3. نفس شكل ونوع `x` بس أصفار."
    `np.zeros_like(x)`.

## Quick recap

- [x] `array` / `asarray`. و `zeros` `ones` `full` `empty` ومعاهم `_like`.
- [x] `arange` = خطوة. `linspace` = عدد.
- [x] الـ shape دايماً tuple.

## Resources

- [Array creation](https://numpy.org/doc/stable/user/basics.creation.html)
