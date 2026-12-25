---
tags:
  - NumPy
  - Python for ML
---

# Operations, ufuncs & Broadcasting

!!! abstract "الدرس ده في 30 ثانية"
    - كل العمليات **عنصر بعنصر**. و `*` **مش** matrix multiplication (ده `@`).
    - **ufunc** = function سريعة على كل العناصر: `np.sqrt`, `np.exp`, `np.maximum`.
    - **Broadcasting**: قارن الـ shapes **من اليمين**. كل بُعد لازم يبقى **متساوي أو 1**.
    - عايز النتيجة تركب على الأصل؟ **`keepdims=True`**.

## 1. حساب عادي

```python
import numpy as np

a = np.array([1, 2, 3, 4])
b = np.array([10, 20, 30, 40])

a + b        # -> array([11, 22, 33, 44])
b - a        # -> array([ 9, 18, 27, 36])
a * b        # -> array([ 10,  40,  90, 160])   element-wise, NOT matrix product
b / a        # -> array([10., 10., 10., 10.])   true division -> float
b // 3       # -> array([ 3,  6, 10, 13])       floor division
b % 3        # -> array([1, 2, 0, 1])
a ** 2       # -> array([ 1,  4,  9, 16])
-a           # -> array([-1, -2, -3, -4])

a == b / 10  # -> array([ True,  True,  True,  True])
np.array_equal(a, b // 10)   # -> True
np.allclose(0.1 + 0.2, 0.3)  # -> True   compare floats with tolerance
```

الكسور: ماتقارنش بـ `==`. استخدم `np.allclose`.

في نفس المكان (من غير memory جديدة):

```python
import numpy as np

a = np.arange(5, dtype=np.float64)
a += 1           # modifies a in place (no new array allocated)
a *= 2
a                # -> array([ 2.,  4.,  6.,  8., 10.])
np.multiply(a, 3, out=a)   # write result into an existing array
```

`int_array += 0.5` بيطلع error، لأن النتيجة كسر والمكان integers.

## 2. ufuncs

| Category | ufuncs |
|---|---|
| Arithmetic | `add`, `subtract`, `multiply`, `divide`, `power`, `mod`, `negative`, `abs` |
| Exponential/log | `exp`, `expm1`, `log`, `log2`, `log10`, `log1p`, `sqrt`, `cbrt`, `square` |
| Trigonometric | `sin`, `cos`, `tan`, `arcsin`, `arctan2`, `hypot`, `deg2rad` |
| Rounding | `round`, `floor`, `ceil`, `trunc`, `rint` |
| Comparison | `greater`, `less`, `equal`, `maximum`, `minimum`, `fmax` |
| Logical | `logical_and`, `logical_or`, `logical_not`, `logical_xor` |
| Floating checks | `isnan`, `isinf`, `isfinite`, `sign` |

```python
import numpy as np

x = np.array([1.0, 4.0, 9.0])
np.sqrt(x)                     # -> array([1., 2., 3.])
np.exp([0, 1])                 # -> array([1.        , 2.71828183])
np.log(np.e)                   # -> np.float64(1.0)
np.maximum([1, 5, 3], [4, 2, 6])   # -> array([4, 5, 6])   element-wise max of two arrays
np.round(np.array([1.234, 5.678]), 1)   # -> array([1.2, 5.7])
np.trunc([-1.7, 1.7])          # -> array([-1.,  1.])
```

`np.max` غير `np.maximum`: الأولى أكبر رقم في الـ **array**، والتانية أكبر واحد من **كل زوج**.

```python
import numpy as np

np.add.reduce([1, 2, 3, 4])        # -> np.int64(10)       same as sum
np.add.accumulate([1, 2, 3, 4])    # -> array([ 1,  3,  6, 10])   same as cumsum
np.multiply.outer([1, 2, 3], [1, 10])
# -> array([[ 1, 10], [ 2, 20], [ 3, 30]])
np.maximum.reduce([3, 9, 2])       # -> np.int64(9)
```

### الأخطاء الحسابية

```python
import numpy as np

with np.errstate(divide="ignore", invalid="ignore"):
    r = np.array([1.0, 0.0, -1.0]) / 0.0
r                      # -> array([ inf,  nan, -inf])
np.isnan(r)            # -> array([False,  True, False])
np.nan_to_num(r)       # replace nan/inf with numbers
```

`np.nan != np.nan`! استخدم `np.isnan`.

### ماتنخدعش بـ `np.vectorize`

```python
import numpy as np

def relu_scalar(x):
    return x if x > 0 else 0

relu = np.vectorize(relu_scalar)        # convenience only — still a Python loop!
relu(np.array([-2, 3]))                 # -> array([0, 3])

np.maximum(np.array([-2, 3]), 0)        # -> array([0, 3])   truly vectorised — prefer this
```

اسمها vectorize بس جواها Python loop. لا أسرع ولا حاجة.

<div class="mld-quiz" data-answer="1">
<p class="q">عايز ReLU: السالب يبقى صفر. الأسرع؟</p>
<button><code>np.vectorize(lambda x: max(x, 0))(a)</code></button>
<button><code>np.maximum(a, 0)</code></button>
<button><code>np.max(a, 0)</code></button>
<p class="why">التالتة بتجيب أكبر قيمة على axis 0، حاجة تانية خالص.</p>
</div>

## 3. Broadcasting

إزاي تجمع جدول (3, 4) على صف (4,)؟ NumPy **بيمد** الصغير كأنه متكرر، من غير ما ينسخ فعلاً.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 260" role="img" aria-label="Broadcasting a row over a matrix">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="52" y="72" text-anchor="middle">0</text><rect class="vz-box vz-hw" x="77" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="99" y="72" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="124" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="146" y="72" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="171" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="193" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="30" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="52" y="109" text-anchor="middle">4</text><rect class="vz-box vz-hw" x="77" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="99" y="109" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="124" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="146" y="109" text-anchor="middle">6</text><rect class="vz-box vz-hw" x="171" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="193" y="109" text-anchor="middle">7</text><rect class="vz-box vz-hw" x="30" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="52" y="146" text-anchor="middle">8</text><rect class="vz-box vz-hw" x="77" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="99" y="146" text-anchor="middle">9</text><rect class="vz-box vz-hw" x="124" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="146" y="146" text-anchor="middle">10</text><rect class="vz-box vz-hw" x="171" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="193" y="146" text-anchor="middle">11</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="122" y="185" text-anchor="middle">(3, 4)</text></g>
<g data-step="2" class="keep"><text class="vz-label" x="235" y="105" text-anchor="middle">+</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="260" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="282" y="72" text-anchor="middle">0</text><rect class="vz-box vz-app" x="307" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="329" y="72" text-anchor="middle">10</text><rect class="vz-box vz-app" x="354" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="376" y="72" text-anchor="middle">20</text><rect class="vz-box vz-app" x="401" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="423" y="72" text-anchor="middle">30</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="352" y="185" text-anchor="middle">(4,)</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="260" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="282" y="72" text-anchor="middle">0</text><rect class="vz-box vz-app" x="307" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="329" y="72" text-anchor="middle">10</text><rect class="vz-box vz-app" x="354" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="376" y="72" text-anchor="middle">20</text><rect class="vz-box vz-app" x="401" y="50" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="423" y="72" text-anchor="middle">30</text><rect class="vz-box vz-app" x="260" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="282" y="109" text-anchor="middle">0</text><rect class="vz-box vz-app" x="307" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="329" y="109" text-anchor="middle">10</text><rect class="vz-box vz-app" x="354" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="376" y="109" text-anchor="middle">20</text><rect class="vz-box vz-app" x="401" y="87" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="423" y="109" text-anchor="middle">30</text><rect class="vz-box vz-app" x="260" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="282" y="146" text-anchor="middle">0</text><rect class="vz-box vz-app" x="307" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="329" y="146" text-anchor="middle">10</text><rect class="vz-box vz-app" x="354" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="376" y="146" text-anchor="middle">20</text><rect class="vz-box vz-app" x="401" y="124" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="423" y="146" text-anchor="middle">30</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="352" y="225" text-anchor="middle">stretched, not copied</text></g>
<g data-step="4" class="keep"><text class="vz-label" x="465" y="105" text-anchor="middle">=</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="490" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="514" y="72" text-anchor="middle">0</text><rect class="vz-box vz-shell" x="541" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="72" text-anchor="middle">11</text><rect class="vz-box vz-shell" x="592" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="72" text-anchor="middle">22</text><rect class="vz-box vz-shell" x="643" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="667" y="72" text-anchor="middle">33</text><rect class="vz-box vz-shell" x="490" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="514" y="109" text-anchor="middle">4</text><rect class="vz-box vz-shell" x="541" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="109" text-anchor="middle">15</text><rect class="vz-box vz-shell" x="592" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="109" text-anchor="middle">26</text><rect class="vz-box vz-shell" x="643" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="667" y="109" text-anchor="middle">37</text><rect class="vz-box vz-shell" x="490" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="514" y="146" text-anchor="middle">8</text><rect class="vz-box vz-shell" x="541" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="146" text-anchor="middle">19</text><rect class="vz-box vz-shell" x="592" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="146" text-anchor="middle">30</text><rect class="vz-box vz-shell" x="643" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="667" y="146" text-anchor="middle">41</text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="592" y="185" text-anchor="middle">(3, 4)</text></g>
</svg>
<ol class="mld-captions">
<li>جدول 3×4.</li>
<li>وصف فيه 4.</li>
<li>NumPy بيتخيّل إن الصف متكرر 3 مرات.</li>
<li>والجمع عادي.</li>
</ol>
</div>

### القاعدة

1. حطهم فوق بعض **من اليمين**.
2. ناقص بُعد؟ حط 1 على الشمال.
3. كل عمود: **متساوي** أو واحد فيهم **1**. غير كده error.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="Comparing shapes from the right">
<marker id="m052" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><text class="vz-label vz-mono" x="60" y="60" text-anchor="start">A:   (3, 4)</text></g>
<g data-only="1"><text class="vz-label vz-mono" x="60" y="90" text-anchor="start">B:   (   4)</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="60" text-anchor="start">4 = 4  ok</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="90" text-anchor="start">3 vs nothing = 1  ok</text></g>
<g data-only="1"><text class="vz-label" x="60" y="150" text-anchor="start">result (3, 4)</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="60" y="60" text-anchor="start">A:   (3, 4)</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="60" y="90" text-anchor="start">B:   (   3)</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="75" text-anchor="start">4 vs 3: ERROR</text></g>
<g data-only="2"><text class="vz-label" x="60" y="150" text-anchor="start">fix: B[:, None] makes it (3, 1)</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="60" y="60" text-anchor="start">A:   (3, 1)</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="60" y="90" text-anchor="start">B:   (1, 4)</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="60" text-anchor="start">1 vs 4: stretch</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="90" text-anchor="start">3 vs 1: stretch</text></g>
<g data-only="3"><text class="vz-label" x="60" y="150" text-anchor="start">result (3, 4)</text></g>
</svg>
<ol class="mld-captions">
<li>(3,4) مع (4,): تمام. بيتجمع على كل <b>صف</b>.</li>
<li>(3,4) مع (3,): <b>error</b>، مع إن فيه 3 في الاتنين! المقارنة من اليمين. الحل <code>[:, None]</code>.</li>
<li>(3,1) مع (1,4): الاتنين بيتمدوا.</li>
</ol>
</div>

| A shape | B shape | Result |
|---|---|---|
| `(3, 4)` | `()` scalar | `(3, 4)` |
| `(3, 4)` | `(4,)` | `(3, 4)` |
| `(3, 4)` | `(3, 1)` | `(3, 4)` |
| `(3, 1)` | `(1, 4)` | `(3, 4)` |
| `(8, 1, 6)` | `(7, 1)` | `(8, 7, 6)` |
| `(3, 4)` | `(3,)` | **Error** (4 vs 3) |

```python
import numpy as np

m = np.arange(12).reshape(3, 4)

m + 100                            # scalar broadcast to every element
m + np.array([0, 10, 20, 30])      # (3,4) + (4,): added to each ROW
m + np.array([[0], [100], [200]])  # (3,4) + (3,1): added to each COLUMN

col = np.array([1, 2, 3])[:, None]  # (3, 1)
row = np.array([10, 20])            # (2,)
col * row                           # -> array([[10, 20], [20, 40], [30, 60]])   outer product (3, 2)
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>X</code> شكلها (100, 3) و <code>w</code> شكلها (100,). عايز تضرب كل صف في الوزن بتاعه.</p>
<button><code>X * w</code></button>
<button><code>X * w[:, None]</code></button>
<button><code>X @ w</code></button>
<p class="why">(100,3) مع (100,) = 3 ضد 100 error. مع (100,1) بيتمد على الـ 3 أعمدة.</p>
</div>

### هتستخدمها فين؟

```python
import numpy as np

X = np.array([[1.0, 200.0], [2.0, 300.0], [3.0, 400.0]])   # 3 samples, 2 features

X_centered = X - X.mean(axis=0)                        # subtract per-column mean (2,)
X_scaled = (X - X.mean(axis=0)) / X.std(axis=0)        # standardise each feature
row_normalized = X / X.sum(axis=1, keepdims=True)      # keepdims -> (3,1) so rows divide

pts = np.array([[0, 0], [3, 4], [6, 8]])
diff = pts[:, None, :] - pts[None, :, :]               # (3,1,2) - (1,3,2) -> (3,3,2)
dist = np.sqrt((diff ** 2).sum(axis=-1))               # pairwise distance matrix (3,3)
dist[0, 1]                                             # -> np.float64(5.0)
```

### `keepdims`

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="keepdims makes the result broadcast back">
<marker id="m053" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="50" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="72" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="93" y="50" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="40" y="87" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="65" y="109" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="93" y="87" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="118" y="109" text-anchor="middle">2</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="90" y="150" text-anchor="middle">m (2, 2)</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="250" y="50" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="275" y="72" text-anchor="middle">4</text><rect class="vz-box vz-kernel" x="303" y="50" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="328" y="72" text-anchor="middle">4</text></g>
<g data-only="2"><text class="vz-sub" x="300" y="150" text-anchor="middle">sum(axis=1): (2,)</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="80" text-anchor="middle">divides columns: wrong!</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="250" y="50" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="275" y="72" text-anchor="middle">4</text><rect class="vz-box vz-app" x="250" y="87" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="275" y="109" text-anchor="middle">4</text></g>
<g data-only="3"><text class="vz-sub" x="275" y="150" text-anchor="middle">keepdims=True: (2, 1)</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="80" text-anchor="middle">divides each row: right</text></g>
</svg>
<ol class="mld-captions">
<li>عايز كل صف مجموعه 1.</li>
<li><code>sum(axis=1)</code> بيرجّع (2,)، واللي هيتقسم <b>الأعمدة</b>. ومفيش error، النتيجة غلط وبس!</li>
<li><code>keepdims=True</code> بيخليها (2, 1) فتركب على الصفوف.</li>
</ol>
</div>

```python
import numpy as np

np.broadcast_shapes((8, 1, 6), (7, 1))     # -> (8, 7, 6)
a, b = np.broadcast_arrays(np.zeros((3, 1)), np.zeros(4))
a.shape                                     # -> (3, 4)
```

## Exercises

??? question "1. اطرح من كل عمود المتوسط بتاعه."
    `X - X.mean(axis=0)` ← (n, f) − (f,) تمام من غير keepdims.

??? question "2. جدول ضرب 1–5 بسطر."
    ```python
    import numpy as np
    n = np.arange(1, 6)
    (n[:, None] * n)[4]        # -> array([ 5, 10, 15, 20, 25])
    ```

??? question "3. (8, 1, 6) + (7, 1)؟"
    `(8, 7, 6)`.

## Quick recap

- [x] عنصر بعنصر، و `@` للـ matrices.
- [x] `np.maximum` غير `np.max`.
- [x] من اليمين: متساوي أو 1.
- [x] `[:, None]` و `keepdims=True` بيحلوا 90% من مشاكل الـ shapes.

## Resources

- [Broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html) · [ufuncs](https://numpy.org/doc/stable/reference/ufuncs.html)
