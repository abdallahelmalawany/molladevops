---
tags:
  - NumPy
  - Python for ML
---

# Indexing, Slicing, Views & Copies

!!! abstract "الدرس ده في 30 ثانية"
    - `m[row, col]` بقوس **واحد**. و `m[:, 0]` = العمود الأول كله.
    - mask: `a[a > 0]`. والشروط بـ `&` و `|` وكل واحد **بين أقواس**.
    - `np.where(cond, x, y)` = if/else على الكل.
    - الـ **slice = view**: عدّلته، الأصل اتعدّل! عايز نسخة؟ `.copy()`.

## 1. بُعد واحد

زي الـ list بالظبط:

```python
import numpy as np

a = np.arange(10)          # [0 1 2 3 4 5 6 7 8 9]

a[0]          # -> np.int64(0)
a[-1]         # -> np.int64(9)
a[2:5]        # -> array([2, 3, 4])
a[:3]         # -> array([0, 1, 2])
a[7:]         # -> array([7, 8, 9])
a[::2]        # -> array([0, 2, 4, 6, 8])
a[::-1]       # -> array([9, 8, 7, 6, 5, 4, 3, 2, 1, 0])   reversed
```

## 2. بُعدين

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 270" role="img" aria-label="Selecting from a 2-D array">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-hw" x="40" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="72" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="91" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="72" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="142" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="193" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="72" text-anchor="middle">4</text><rect class="vz-box vz-hw" x="40" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="109" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="91" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="109" text-anchor="middle">6</text><rect class="vz-box vz-kernel" x="142" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="109" text-anchor="middle">7</text><rect class="vz-box vz-hw" x="193" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="109" text-anchor="middle">8</text><rect class="vz-box vz-hw" x="40" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="146" text-anchor="middle">9</text><rect class="vz-box vz-hw" x="91" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="146" text-anchor="middle">10</text><rect class="vz-box vz-hw" x="142" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="146" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="193" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="146" text-anchor="middle">12</text></g>
<g data-only="1"><text class="vz-label vz-mono" x="320" y="90" text-anchor="start">m[1, 2]</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="120" text-anchor="start">row 1, column 2: one value</text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="40" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="72" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="91" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="72" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="142" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="193" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="72" text-anchor="middle">4</text><rect class="vz-box vz-kernel" x="40" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="109" text-anchor="middle">5</text><rect class="vz-box vz-kernel" x="91" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="109" text-anchor="middle">6</text><rect class="vz-box vz-kernel" x="142" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="109" text-anchor="middle">7</text><rect class="vz-box vz-kernel" x="193" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="109" text-anchor="middle">8</text><rect class="vz-box vz-hw" x="40" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="146" text-anchor="middle">9</text><rect class="vz-box vz-hw" x="91" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="146" text-anchor="middle">10</text><rect class="vz-box vz-hw" x="142" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="146" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="193" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="146" text-anchor="middle">12</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="320" y="90" text-anchor="start">m[1]</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="120" text-anchor="start">a whole row: shape (4,)</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="40" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="72" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="91" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="72" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="142" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="193" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="72" text-anchor="middle">4</text><rect class="vz-box vz-kernel" x="40" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="109" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="91" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="109" text-anchor="middle">6</text><rect class="vz-box vz-hw" x="142" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="109" text-anchor="middle">7</text><rect class="vz-box vz-hw" x="193" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="109" text-anchor="middle">8</text><rect class="vz-box vz-kernel" x="40" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="146" text-anchor="middle">9</text><rect class="vz-box vz-hw" x="91" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="146" text-anchor="middle">10</text><rect class="vz-box vz-hw" x="142" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="146" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="193" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="146" text-anchor="middle">12</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="320" y="90" text-anchor="start">m[:, 0]</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="120" text-anchor="start">a whole column: shape (3,)</text></g>
<g data-only="4"><rect class="vz-box vz-hw" x="40" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="72" text-anchor="middle">1</text><rect class="vz-box vz-kernel" x="91" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="72" text-anchor="middle">2</text><rect class="vz-box vz-kernel" x="142" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="193" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="72" text-anchor="middle">4</text><rect class="vz-box vz-hw" x="40" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="109" text-anchor="middle">5</text><rect class="vz-box vz-kernel" x="91" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="109" text-anchor="middle">6</text><rect class="vz-box vz-kernel" x="142" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="109" text-anchor="middle">7</text><rect class="vz-box vz-hw" x="193" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="109" text-anchor="middle">8</text><rect class="vz-box vz-hw" x="40" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="146" text-anchor="middle">9</text><rect class="vz-box vz-hw" x="91" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="146" text-anchor="middle">10</text><rect class="vz-box vz-hw" x="142" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="146" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="193" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="146" text-anchor="middle">12</text></g>
<g data-only="4"><text class="vz-label vz-mono" x="320" y="90" text-anchor="start">m[:2, 1:3]</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="120" text-anchor="start">a block: shape (2, 2)</text></g>
<g data-only="5"><rect class="vz-box vz-kernel" x="40" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="72" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="91" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="72" text-anchor="middle">2</text><rect class="vz-box vz-kernel" x="142" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="72" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="193" y="50" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="72" text-anchor="middle">4</text><rect class="vz-box vz-hw" x="40" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="109" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="91" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="109" text-anchor="middle">6</text><rect class="vz-box vz-hw" x="142" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="109" text-anchor="middle">7</text><rect class="vz-box vz-hw" x="193" y="87" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="109" text-anchor="middle">8</text><rect class="vz-box vz-kernel" x="40" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="64" y="146" text-anchor="middle">9</text><rect class="vz-box vz-hw" x="91" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="115" y="146" text-anchor="middle">10</text><rect class="vz-box vz-kernel" x="142" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="166" y="146" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="193" y="124" width="48" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="217" y="146" text-anchor="middle">12</text></g>
<g data-only="5"><text class="vz-label vz-mono" x="320" y="90" text-anchor="start">m[::2, ::2]</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="120" text-anchor="start">every other row and column</text></g>
</svg>
<ol class="mld-captions">
<li>عنصر واحد: صف، وبعدين عمود.</li>
<li>صف كامل.</li>
<li>عمود كامل: <code>:</code> معناها "كل الصفوف".</li>
<li>مربع: أول صفين، والأعمدة 1 و 2 (الـ 3 مش داخلة).</li>
<li>كل تاني صف وكل تاني عمود.</li>
</ol>
</div>

```python
import numpy as np

m = np.arange(1, 13).reshape(3, 4)
# [[ 1  2  3  4]
#  [ 5  6  7  8]
#  [ 9 10 11 12]]

m[1, 2]       # -> np.int64(7)        row 1, column 2
m[0]          # -> array([1, 2, 3, 4])   first row
m[:, 0]       # -> array([1, 5, 9])      first column
m[-1, -1]     # -> np.int64(12)
m[:2, 1:3]    # -> array([[2, 3], [6, 7]])   sub-matrix
m[::2, ::2]   # -> array([[ 1,  3], [ 9, 11]])
m[:, ::-1]    # columns reversed
```

### `...` و `None`

```python
import numpy as np

t = np.zeros((2, 3, 4, 5))
t[..., 0].shape           # -> (2, 3, 4)   "all leading axes"
t[0, ...].shape           # -> (3, 4, 5)

v = np.array([1, 2, 3])
v[np.newaxis, :].shape    # -> (1, 3)   row vector
v[:, None].shape          # -> (3, 1)   column vector (None == np.newaxis)
```

`v[:, None]` هتشوفها كتير: بتحوّل vector لعمود علشان الـ broadcasting.

## 3. Masks

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 220" role="img" aria-label="Boolean mask">
<marker id="m042" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="30" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="70" y="52" text-anchor="middle">4</text><rect class="vz-box vz-hw" x="103" y="30" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="133" y="52" text-anchor="middle">-1</text><rect class="vz-box vz-hw" x="166" y="30" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="196" y="52" text-anchor="middle">7</text><rect class="vz-box vz-hw" x="229" y="30" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="259" y="52" text-anchor="middle">0</text><rect class="vz-box vz-hw" x="292" y="30" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="322" y="52" text-anchor="middle">-5</text><rect class="vz-box vz-hw" x="355" y="30" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="385" y="52" text-anchor="middle">3</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="460" y="52" text-anchor="start">a</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="40" y="85" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="70" y="107" text-anchor="middle">True</text><rect class="vz-box vz-shell" x="103" y="85" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="133" y="107" text-anchor="middle">False</text><rect class="vz-box vz-shell" x="166" y="85" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="196" y="107" text-anchor="middle">True</text><rect class="vz-box vz-shell" x="229" y="85" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="259" y="107" text-anchor="middle">False</text><rect class="vz-box vz-shell" x="292" y="85" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="322" y="107" text-anchor="middle">False</text><rect class="vz-box vz-shell" x="355" y="85" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="385" y="107" text-anchor="middle">True</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="460" y="107" text-anchor="start">a &gt; 0</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="40" y="150" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="70" y="172" text-anchor="middle">4</text><rect class="vz-box vz-app" x="103" y="150" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="133" y="172" text-anchor="middle">7</text><rect class="vz-box vz-app" x="166" y="150" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="196" y="172" text-anchor="middle">3</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="260" y="172" text-anchor="start">a[a &gt; 0]</text></g>
</svg>
<ol class="mld-captions">
<li>الـ array.</li>
<li>المقارنة بترجّع True / False لكل عنصر.</li>
<li>حطها جوه الأقواس: بياخد اللي عليه True بس.</li>
</ol>
</div>

```python
import numpy as np

a = np.array([4, -1, 7, 0, -5, 3])

mask = a > 0
mask                    # -> array([ True, False,  True, False, False,  True])
a[mask]                 # -> array([4, 7, 3])
a[a % 2 == 0]           # -> array([4, 0])
a[(a > 0) & (a < 5)]    # -> array([4, 3])     use & | ~ with parentheses
a[~(a > 0)]             # -> array([-1,  0, -5])

a[a < 0] = 0            # assign through a mask
a                       # -> array([4, 0, 7, 0, 0, 3])
```

!!! warning "أشهر error في NumPy"
    `a[a > 0 and a < 5]` ← `ValueError: The truth value of an array ... is ambiguous`. استخدم `&`، وحط **أقواس**: `(a > 0) & (a < 5)`.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>a[a &gt; 2 &amp; a &lt; 5]</code> ليه بيقع؟</p>
<button><code>&amp;</code> غلط</button>
<button>ناقص أقواس حوالين كل شرط</button>
<button>لازم <code>and</code></button>
<p class="why">الـ <code>&amp;</code> أقوى من <code>&gt;</code>، فبيتحسب <code>2 &amp; a</code> الأول.</p>
</div>

### if/else من غير loop

```python
import numpy as np

a = np.array([4, -1, 7, 0, -5, 3])

np.where(a > 0)                     # -> (array([0, 2, 5]),)   indices
np.where(a > 0, a, 0)               # -> array([4, 0, 7, 0, 0, 3])   if/else element-wise
np.nonzero(a)                       # -> (array([0, 1, 2, 4, 5]),)
np.argwhere(a < 0)                  # -> array([[1], [4]])
np.select([a < 0, a == 0], ["neg", "zero"], default="pos")
# -> array(['pos', 'neg', 'pos', 'zero', 'neg', 'pos'], dtype='<U4')
np.clip(a, -2, 5)                   # -> array([ 4, -1,  5,  0, -2,  3])
```

## 4. تختار بأرقام (fancy)

```python
import numpy as np

a = np.array([10, 20, 30, 40, 50])
a[[0, 2, 4]]            # -> array([10, 30, 50])
a[[4, 4, 0]]            # -> array([50, 50, 10])   repeats allowed

m = np.arange(1, 13).reshape(3, 4)
m[[0, 2]]               # rows 0 and 2
m[[0, 1, 2], [3, 2, 1]] # -> array([4, 7, 10])   pairs (0,3), (1,2), (2,1)
m[np.ix_([0, 2], [1, 3])]   # -> array([[ 2,  4], [10, 12]])   cross-product selection

np.take(a, [1, 3])      # -> array([20, 40])
```

لاحظ: `m[[0,1,2],[3,2,1]]` بياخد **أزواج** (3 قيم) مش مربع. عايز مربع؟ `np.ix_`.

## 5. View ولا copy؟

أهم جزء في الدرس. الـ slice زي **شباك** على نفس الأوضة، مش أوضة تانية.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 260" role="img" aria-label="A slice is a window on the same data">
<marker id="m043" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="60" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="72" text-anchor="middle">0</text><rect class="vz-box vz-app" x="123" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="153" y="72" text-anchor="middle">1</text><rect class="vz-box vz-app" x="186" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="216" y="72" text-anchor="middle">2</text><rect class="vz-box vz-app" x="249" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="279" y="72" text-anchor="middle">3</text><rect class="vz-box vz-app" x="312" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="342" y="72" text-anchor="middle">4</text></g>
<g data-step="1" class="keep"><text class="vz-label vz-mono" x="400" y="72" text-anchor="start">a</text></g>
<g data-step="2" class="keep"><rect x="118" y="42" width="195" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="128" y="60"></text></g>
<g data-step="2" class="keep"><text class="vz-label vz-mono" x="400" y="130" text-anchor="start">v = a[1:4]</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="60" y="130" text-anchor="start">v is a window, not a copy</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="60" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="72" text-anchor="middle">0</text><rect class="vz-box vz-kernel" x="123" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="153" y="72" text-anchor="middle">99</text><rect class="vz-box vz-app" x="186" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="216" y="72" text-anchor="middle">2</text><rect class="vz-box vz-app" x="249" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="279" y="72" text-anchor="middle">3</text><rect class="vz-box vz-app" x="312" y="50" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="342" y="72" text-anchor="middle">4</text></g>
<g data-only="3"><rect x="118" y="42" width="195" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="128" y="60"></text></g>
<g data-only="3"><text class="vz-label vz-mono" x="400" y="160" text-anchor="start">v[0] = 99</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="60" y="130" text-anchor="start">a changed too!</text></g>
<g data-only="4"><rect class="vz-box vz-shell" x="60" y="190" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="212" text-anchor="middle">1</text><rect class="vz-box vz-shell" x="123" y="190" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="153" y="212" text-anchor="middle">2</text><rect class="vz-box vz-shell" x="186" y="190" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="216" y="212" text-anchor="middle">3</text></g>
<g data-only="4"><text class="vz-label vz-mono" x="400" y="212" text-anchor="start">c = a[1:4].copy()</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="60" y="160" text-anchor="start">now it is independent</text></g>
</svg>
<ol class="mld-captions">
<li>عندك array.</li>
<li><code>v = a[1:4]</code> مابينقلش أي حاجة. مجرد "بص من هنا لهنا".</li>
<li>غيّرت في v؟ <b>a اتغيرت</b>. دي نفس الـ memory.</li>
<li>عايز تلعب براحتك؟ <code>.copy()</code>.</li>
</ol>
</div>

| Operation | Returns |
|---|---|
| Basic slicing `a[1:3]`, `a[::2]`, `a[:, 0]` | **View** (shares data) |
| `reshape`, `ravel`, `.T`, `.view()` | Usually a **view** |
| Boolean / fancy indexing `a[mask]`, `a[[0, 2]]` | **Copy** |
| `a.copy()`, `np.array(a)`, `flatten()` | **Copy** |

```python
import numpy as np

a = np.arange(5)
v = a[1:4]          # view
v[0] = 99
a                   # -> array([ 0, 99,  2,  3,  4])   original changed!

c = a[1:4].copy()   # independent copy
c[0] = -1
a[1]                # -> np.int64(99)   unchanged

np.shares_memory(a, v)   # -> True
v.base is a              # -> True
np.shares_memory(a, c)   # -> False

f = a[[1, 2]]            # fancy indexing -> copy
f.base is None           # -> True
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>b = a[a &gt; 0]</code> وبعدين <code>b[0] = 100</code>. الـ <code>a</code> اتغيرت؟</p>
<button>أيوه</button>
<button>لأ</button>
<p class="why">الـ mask بيرجّع **copy**. بس <code>a[a &gt; 0] = 100</code> على طول بتغيّر <code>a</code>.</p>
</div>

## 6. Loops (وليه لأ)

```python
import numpy as np

m = np.arange(6).reshape(2, 3)
for row in m:               # iterates over the first axis
    print(row)
for x in m.flat:            # every element
    pass
for idx, val in np.ndenumerate(m):   # (index tuple, value)
    pass
```

## Exercises

??? question "1. من صورة (H, W, 3): هات القناة الحمرا، واقلبها أفقي."
    `img[:, :, 0]` و `img[:, ::-1]`.

??? question "2. بدّل كل قيمة فوق 100 بـ 100، من غير loop."
    ```python
    import numpy as np
    a = np.array([50, 120, 99, 300])
    a[a > 100] = 100
    a                      # -> array([ 50, 100,  99, 100])
    ```
    أو `np.clip(a, None, 100)`.

??? question "3. function بتاخد X وتعمل `X[:, 0] = 0`. الـ X بره اتغير؟"
    **أيوه**. ابدأ الـ function بـ `X = X.copy()`.

## Quick recap

- [x] `m[r, c]` · `m[:, 0]` · `m[:2, 1:3]`.
- [x] masks بـ `& | ~` وأقواس.
- [x] `np.where(c, x, y)`.
- [x] slice = view. mask / fancy = copy.

## Resources

- [Indexing](https://numpy.org/doc/stable/user/basics.indexing.html) · [Copies and views](https://numpy.org/doc/stable/user/basics.copies.html)
