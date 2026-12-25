---
tags:
  - NumPy
  - Python for ML
---

# Math, Statistics & Sorting

!!! abstract "الدرس ده في 30 ثانية"
    - الـ `axis` اللي بتكتبه هو اللي **بيختفي**. (2, 3) و `sum(axis=0)` ← (3,).
    - NumPy `std` بيقسم على **n**، و pandas على **n−1**. عايزهم زي بعض؟ `ddof=1`.
    - فيه NaN؟ `nanmean` و `nansum`.
    - Top-k: `argsort` أو `argpartition` (أسرع).

## 1. الـ axis

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 260" role="img" aria-label="sum over axis 0 and axis 1">
<marker id="m071" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-hw" x="60" y="50" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="88" y="72" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="119" y="50" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="147" y="72" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="178" y="50" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="206" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="60" y="87" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="88" y="109" text-anchor="middle">4</text><rect class="vz-box vz-hw" x="119" y="87" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="147" y="109" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="178" y="87" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="206" y="109" text-anchor="middle">6</text></g>
<g data-only="1"><polyline class="vz-arrow-accent vz-dash" points="88,125 88,160" marker-end="url(#m071)"/></g>
<g data-only="1"><polyline class="vz-arrow-accent vz-dash" points="147,125 147,160" marker-end="url(#m071)"/></g>
<g data-only="1"><polyline class="vz-arrow-accent vz-dash" points="206,125 206,160" marker-end="url(#m071)"/></g>
<g data-only="1"><rect class="vz-box vz-app" x="60" y="165" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="88" y="187" text-anchor="middle">5</text><rect class="vz-box vz-app" x="119" y="165" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="147" y="187" text-anchor="middle">7</text><rect class="vz-box vz-app" x="178" y="165" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="206" y="187" text-anchor="middle">9</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="100" text-anchor="middle">axis=0: rows disappear</text></g>
<g data-only="1"><text class="vz-sub" x="470" y="122" text-anchor="middle">one value per column, (3,)</text></g>
<g data-only="2"><polyline class="vz-arrow-accent vz-dash" points="237,67 275,67" marker-end="url(#m071)"/></g>
<g data-only="2"><polyline class="vz-arrow-accent vz-dash" points="237,104 275,104" marker-end="url(#m071)"/></g>
<g data-only="2"><rect class="vz-box vz-app" x="280" y="50" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="308" y="72" text-anchor="middle">6</text><rect class="vz-box vz-app" x="280" y="87" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="308" y="109" text-anchor="middle">15</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="530" y="100" text-anchor="middle">axis=1: columns disappear</text></g>
<g data-only="2"><text class="vz-sub" x="530" y="122" text-anchor="middle">one value per row, (2,)</text></g>
</svg>
<ol class="mld-captions">
<li><b>axis=0</b>: اجمع لتحت. الصفوف اختفت.</li>
<li><b>axis=1</b>: اجمع بالعرض. الأعمدة اختفت.</li>
</ol>
</div>

```python
import numpy as np

m = np.array([[1, 2, 3],
              [4, 5, 6]])

m.sum()               # -> np.int64(21)            all elements
m.sum(axis=0)         # -> array([5, 7, 9])        collapse rows -> one value per COLUMN
m.sum(axis=1)         # -> array([ 6, 15])         collapse columns -> one value per ROW
m.sum(axis=1, keepdims=True).shape   # -> (2, 1)

m.min(), m.max()      # -> (np.int64(1), np.int64(6))
m.mean(axis=0)        # -> array([2.5, 3.5, 4.5])
m.prod()              # -> np.int64(720)
m.argmax()            # -> np.int64(5)             index in the flattened array
m.argmax(axis=1)      # -> array([2, 2])           column index of max in each row
np.unravel_index(m.argmax(), m.shape)   # -> (np.int64(1), np.int64(2))
```

<div class="mld-quiz" data-answer="0">
<p class="q"><code>X</code> شكلها (1000 طالب, 5 مواد). متوسط كل **مادة**؟</p>
<button><code>X.mean(axis=0)</code></button>
<button><code>X.mean(axis=1)</code></button>
<button><code>X.mean()</code></button>
<p class="why">عايز 5 أرقام، يعني الـ 1000 هي اللي تختفي.</p>
</div>

## 2. إحصاء

```python
import numpy as np

x = np.array([2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0])

np.mean(x)                 # -> np.float64(5.0)
np.median(x)               # -> np.float64(4.5)
np.std(x)                  # -> np.float64(2.0)        population std (ddof=0)
np.std(x, ddof=1)          # sample std (divide by n-1) — matches pandas default
np.var(x)                  # -> np.float64(4.0)
np.percentile(x, [25, 50, 75])   # -> array([4. , 4.5, 5.5])
np.quantile(x, 0.9)        # 90th percentile
np.ptp(x)                  # -> np.float64(7.0)        max - min (peak to peak)
np.average(x, weights=np.arange(1, 9))   # weighted mean

a = np.array([1, 2, 3, 4, 5]); b = np.array([2, 4, 5, 4, 5])
np.corrcoef(a, b)[0, 1]    # Pearson correlation
np.cov(a, b)               # 2x2 covariance matrix

np.histogram([1, 2, 2, 3, 3, 3], bins=3)
# -> (array([1, 2, 3]), array([1.        , 1.66666667, 2.33333333, 3.        ]))
np.bincount([0, 1, 1, 3])  # -> array([1, 2, 0, 1])   counts of non-negative ints
```

!!! warning "ليه pandas بيديك رقم مختلف؟"
    `np.std` = population (`ddof=0`). و `df.std()` = sample (`ddof=1`). مش bug.

## 3. NaN

واحد بس بيبوّظ الكل:

```python
import numpy as np

x = np.array([1.0, np.nan, 3.0])
np.mean(x)          # -> np.float64(nan)     NaN propagates
np.nanmean(x)       # -> np.float64(2.0)
np.nansum(x)        # -> np.float64(4.0)
np.nanmax(x)        # -> np.float64(3.0)
np.isnan(x).sum()   # -> np.int64(1)         count missing
x[~np.isnan(x)]     # -> array([1., 3.])     drop missing
np.where(np.isnan(x), 0.0, x)   # -> array([1., 0., 3.])   fill missing
```

## 4. تراكمي

```python
import numpy as np

a = np.array([1, 2, 3, 4])
np.cumsum(a)        # -> array([ 1,  3,  6, 10])
np.cumprod(a)       # -> array([ 1,  2,  6, 24])
np.diff(a)          # -> array([1, 1, 1])
np.diff([1, 4, 9, 16], n=2)   # -> array([2, 2])
np.gradient([1.0, 4.0, 9.0, 16.0])   # -> array([3., 4., 6., 7.])
np.trapezoid([1, 2, 3])        # -> np.float64(4.0)   numerical integral
```

أسماء اتغيرت: `trapz` ← `trapezoid` · `product` ← `prod` · `cumproduct` ← `cumprod` · `alltrue` ← `all`.

## 5. أسئلة نعم ولا

```python
import numpy as np

a = np.array([3, 0, 5])
np.any(a == 0)        # -> np.True_
np.all(a >= 0)        # -> np.True_
(a > 2).sum()         # -> np.int64(2)     count matches
(a > 2).mean()        # fraction of matches
np.count_nonzero(a)   # -> 2
np.isin(a, [0, 5])    # -> array([False,  True,  True])
```

الحيلة: `(a > 2).sum()` = **كام** واحد. و `.mean()` = **نسبتهم**. لأن True = 1.

## 6. ترتيب وبحث

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="argsort gives positions, not values">
<marker id="m072" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="60" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="62" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="123" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="153" y="62" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="186" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="216" y="62" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="249" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="279" y="62" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="312" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="342" y="62" text-anchor="middle">4</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="400" y="62" text-anchor="start">a</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="90" y="95" text-anchor="middle">0</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="153" y="95" text-anchor="middle">1</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="216" y="95" text-anchor="middle">2</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="279" y="95" text-anchor="middle">3</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="342" y="95" text-anchor="middle">4</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="60" y="115" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="137" text-anchor="middle">1</text><rect class="vz-box vz-app" x="123" y="115" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="153" y="137" text-anchor="middle">2</text><rect class="vz-box vz-app" x="186" y="115" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="216" y="137" text-anchor="middle">3</text><rect class="vz-box vz-app" x="249" y="115" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="279" y="137" text-anchor="middle">4</text><rect class="vz-box vz-app" x="312" y="115" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="342" y="137" text-anchor="middle">5</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="400" y="137" text-anchor="start">np.sort(a): the values</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="60" y="175" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="197" text-anchor="middle">1</text><rect class="vz-box vz-shell" x="123" y="175" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="153" y="197" text-anchor="middle">2</text><rect class="vz-box vz-shell" x="186" y="175" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="216" y="197" text-anchor="middle">0</text><rect class="vz-box vz-shell" x="249" y="175" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="279" y="197" text-anchor="middle">4</text><rect class="vz-box vz-shell" x="312" y="175" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="342" y="197" text-anchor="middle">3</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="400" y="197" text-anchor="start">np.argsort(a): where they were</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="238" text-anchor="middle">names[np.argsort(a)] sorts names by score</text></g>
</svg>
<ol class="mld-captions">
<li>درجات.</li>
<li><b>sort</b>: الدرجات مترتبة، بس مين صاحبها؟</li>
<li><b>argsort</b>: أصغر واحدة كانت في مكان 1، وبعدها 2...</li>
<li>استخدمها ترتب <b>أي array تاني</b> بنفس الترتيب.</li>
</ol>
</div>

```python
import numpy as np

a = np.array([3, 1, 2, 5, 4])

np.sort(a)                     # -> array([1, 2, 3, 4, 5])   returns a copy
np.sort(a, descending=True)    # -> array([5, 4, 3, 2, 1])   NumPy 2.5+
np.sort(a)[::-1]               # descending on older versions
np.argsort(a)                  # -> array([1, 2, 0, 4, 3])   indices that would sort
a.sort()                       # sorts in place

m = np.array([[3, 1], [2, 4]])
np.sort(m, axis=0)             # -> array([[2, 1], [3, 4]])   sort each column

b = np.array([7, 2, 9, 4, 1])
np.partition(b, 2)[:2]         # 2 smallest (unordered) — O(n), faster than sort
np.argpartition(b, -2)[-2:]    # indices of the 2 largest

sorted_arr = np.array([1, 3, 5, 7])
np.searchsorted(sorted_arr, 4) # -> np.int64(2)   insertion index

np.unique([3, 1, 3, 2, 1], return_counts=True)   # -> (array([1, 2, 3]), array([2, 1, 2]))

people = np.array([[25, 170], [30, 160], [25, 150]])
people[np.lexsort((people[:, 1], people[:, 0]))]  # sort by col 0, then col 1
```

### Top-k

```python
import numpy as np

scores = np.array([0.1, 0.7, 0.05, 0.9, 0.3])
k = 2
topk_idx = np.argsort(scores, descending=True)[:k]
topk_idx                      # -> array([3, 1])
scores[topk_idx]              # -> array([0.9, 0.7])
```

مليون score وعايز أحسن 10؟ `argpartition` مابيرتبش الباقي فأسرع.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>a.sort()</code> بترجّع إيه؟</p>
<button>array مترتب</button>
<button><code>None</code>، ورتّبت <code>a</code> نفسها</button>
<button>indices</button>
<p class="why"><code>b = a.sort()</code> هتلاقي b بـ None. عايز نسخة؟ <code>np.sort(a)</code>.</p>
</div>

## 7. Sets و rounding

```python
import numpy as np

a = np.array([1, 2, 3, 4]); b = np.array([3, 4, 5])
np.intersect1d(a, b)    # -> array([3, 4])
np.union1d(a, b)        # -> array([1, 2, 3, 4, 5])
np.setdiff1d(a, b)      # -> array([1, 2])
np.setxor1d(a, b)       # -> array([1, 2, 5])
```

```python
import numpy as np

x = np.array([-1.5, -0.5, 0.5, 1.5, 2.5])
np.round(x)        # -> array([-2., -0.,  0.,  2.,  2.])   round half to EVEN (banker's)
np.floor(x)        # -> array([-2., -1.,  0.,  1.,  2.])
np.ceil(x)         # -> array([-1., -0.,  1.,  2.,  3.])
np.trunc(x)        # -> array([-1., -0.,  0.,  1.,  2.])   toward zero (np.fix is deprecated)
```

`np.round(0.5)` = 0 و `np.round(1.5)` = 2. التقريب **لأقرب زوجي**، مش غلطة.

## Exercises

??? question "1. كام في المية من القيم NaN؟"
    `np.isnan(x).mean() * 100`

??? question "2. اسم أشطر 2."
    ```python
    import numpy as np
    names = np.array(["ali", "mona", "sara"])
    score = np.array([70, 95, 88])
    names[np.argsort(score)[::-1][:2]]     # -> array(['mona', 'sara'], dtype='<U4')
    ```

## Quick recap

- [x] الـ axis بيختفي.
- [x] `ddof=1` علشان تبقى زي pandas.
- [x] `nan*` functions.
- [x] `sort` نسخة، `.sort()` في مكانها، `argsort` أماكن.
- [x] mask `.sum()` عدد، `.mean()` نسبة.

## Resources

- [Statistics](https://numpy.org/doc/stable/reference/routines.statistics.html) · [Sorting](https://numpy.org/doc/stable/reference/routines.sort.html)
