---
tags:
  - NumPy
  - Python for ML
---

# Reshaping, Stacking & Splitting

!!! abstract "الدرس ده في 30 ثانية"
    - `reshape(3, -1)`: الـ `-1` = "احسبها إنت". العدد الكلي ثابت.
    - `ravel` = view، و `flatten` = copy.
    - **`concatenate`** بيلزق على بُعد موجود، و **`stack`** بيعمل بُعد **جديد**.
    - صور: HWC ← CHW بـ `transpose(2, 0, 1)`.

## 1. `reshape`

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 250" role="img" aria-label="Reshape reads row by row">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-app" x="60" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="122" text-anchor="middle">0</text><rect class="vz-box vz-app" x="107" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="129" y="122" text-anchor="middle">1</text><rect class="vz-box vz-app" x="154" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="176" y="122" text-anchor="middle">2</text><rect class="vz-box vz-app" x="201" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="223" y="122" text-anchor="middle">3</text><rect class="vz-box vz-app" x="248" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="270" y="122" text-anchor="middle">4</text><rect class="vz-box vz-app" x="295" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="317" y="122" text-anchor="middle">5</text><rect class="vz-box vz-app" x="342" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="364" y="122" text-anchor="middle">6</text><rect class="vz-box vz-app" x="389" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="411" y="122" text-anchor="middle">7</text><rect class="vz-box vz-app" x="436" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="458" y="122" text-anchor="middle">8</text><rect class="vz-box vz-app" x="483" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="505" y="122" text-anchor="middle">9</text><rect class="vz-box vz-app" x="530" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="552" y="122" text-anchor="middle">10</text><rect class="vz-box vz-app" x="577" y="100" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="599" y="122" text-anchor="middle">11</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="70" text-anchor="middle">12 numbers in memory</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="270" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="292" y="82" text-anchor="middle">0</text><rect class="vz-box vz-app" x="317" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="339" y="82" text-anchor="middle">1</text><rect class="vz-box vz-app" x="364" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="386" y="82" text-anchor="middle">2</text><rect class="vz-box vz-app" x="411" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="433" y="82" text-anchor="middle">3</text><rect class="vz-box vz-app" x="270" y="97" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="292" y="119" text-anchor="middle">4</text><rect class="vz-box vz-app" x="317" y="97" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="339" y="119" text-anchor="middle">5</text><rect class="vz-box vz-app" x="364" y="97" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="386" y="119" text-anchor="middle">6</text><rect class="vz-box vz-app" x="411" y="97" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="433" y="119" text-anchor="middle">7</text><rect class="vz-box vz-app" x="270" y="134" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="292" y="156" text-anchor="middle">8</text><rect class="vz-box vz-app" x="317" y="134" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="339" y="156" text-anchor="middle">9</text><rect class="vz-box vz-app" x="364" y="134" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="386" y="156" text-anchor="middle">10</text><rect class="vz-box vz-app" x="411" y="134" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="433" y="156" text-anchor="middle">11</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="215" text-anchor="middle">reshape(3, 4)</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="220" y="80" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="242" y="102" text-anchor="middle">0</text><rect class="vz-box vz-app" x="267" y="80" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="289" y="102" text-anchor="middle">1</text><rect class="vz-box vz-app" x="314" y="80" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="336" y="102" text-anchor="middle">2</text><rect class="vz-box vz-app" x="361" y="80" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="383" y="102" text-anchor="middle">3</text><rect class="vz-box vz-app" x="408" y="80" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="430" y="102" text-anchor="middle">4</text><rect class="vz-box vz-app" x="455" y="80" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="477" y="102" text-anchor="middle">5</text><rect class="vz-box vz-app" x="220" y="117" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="242" y="139" text-anchor="middle">6</text><rect class="vz-box vz-app" x="267" y="117" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="289" y="139" text-anchor="middle">7</text><rect class="vz-box vz-app" x="314" y="117" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="336" y="139" text-anchor="middle">8</text><rect class="vz-box vz-app" x="361" y="117" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="383" y="139" text-anchor="middle">9</text><rect class="vz-box vz-app" x="408" y="117" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="430" y="139" text-anchor="middle">10</text><rect class="vz-box vz-app" x="455" y="117" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="477" y="139" text-anchor="middle">11</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="215" text-anchor="middle">reshape(2, -1): NumPy works out the 6</text></g>
</svg>
<ol class="mld-captions">
<li>في الـ memory: صف واحد من 12.</li>
<li><b>(3, 4)</b>: بيملا صف صف. الداتا مااتنقلتش، طريقة القراية بس.</li>
<li><b>(2, -1)</b>: 12 ÷ 2 = 6.</li>
</ol>
</div>

```python
import numpy as np

a = np.arange(12)

a.reshape(3, 4).shape       # -> (3, 4)
a.reshape(2, -1).shape      # -> (2, 6)    -1 = "infer this dimension"
a.reshape(-1, 3).shape      # -> (4, 3)
a.reshape(2, 3, 2).shape    # -> (2, 3, 2)
np.reshape(a, (4, 3)).shape # -> (4, 3)
```

```python
import numpy as np

np.arange(6).reshape(2, 3)              # -> array([[0, 1, 2], [3, 4, 5]])
np.arange(6).reshape(2, 3, order="F")   # -> array([[0, 2, 4], [1, 3, 5]])
```

!!! warning "Deprecated في 2.5"
    `a.shape = (3, 4)` و `a.resize(...)`. استخدم `a = a.reshape(3, 4)`.

!!! danger "reshape مش transpose"
    (2, 3) لـ (3, 2) بـ `reshape` = أرقام اتلخبطت. بـ `.T` = صفوف بقت أعمدة. الاتنين نفس الـ shape ومعنى مختلف تماماً.

## 2. تفرد أو تزوّد بُعد

```python
import numpy as np

m = np.arange(6).reshape(2, 3)
m.ravel()      # -> array([0, 1, 2, 3, 4, 5])   view if possible (fast)
m.flatten()    # -> array([0, 1, 2, 3, 4, 5])   always a copy
m.reshape(-1)  # -> array([0, 1, 2, 3, 4, 5])
```

```python
import numpy as np

v = np.array([1, 2, 3])                  # (3,)
np.expand_dims(v, axis=0).shape           # -> (1, 3)
np.expand_dims(v, axis=1).shape           # -> (3, 1)
v[None, :, None].shape                    # -> (1, 3, 1)

x = np.zeros((1, 3, 1))
np.squeeze(x).shape                       # -> (3,)     remove all size-1 axes
np.squeeze(x, axis=0).shape               # -> (3, 1)
```

الـ model عايز batch وعندك صورة واحدة؟ `img[None, ...]`: (H, W, C) ← (1, H, W, C).

## 3. تبديل الأبعاد

```python
import numpy as np

m = np.arange(6).reshape(2, 3)
m.T.shape                                 # -> (3, 2)

img = np.zeros((32, 64, 3))               # (H, W, C) — TensorFlow/PIL layout
chw = np.transpose(img, (2, 0, 1))        # (C, H, W) — PyTorch layout
chw.shape                                 # -> (3, 32, 64)
np.moveaxis(img, -1, 0).shape             # -> (3, 32, 64)   same thing
np.swapaxes(img, 0, 1).shape              # -> (64, 32, 3)
```

<div class="mld-quiz" data-answer="1">
<p class="q">صورة من PIL شكلها (224, 224, 3) و PyTorch عايز (3, 224, 224).</p>
<button><code>img.reshape(3, 224, 224)</code></button>
<button><code>img.transpose(2, 0, 1)</code></button>
<button><code>img.T</code></button>
<p class="why">الـ reshape بيخلط الـ pixels. و <code>.T</code> بيقلب **كل** الأبعاد: (3, W, H).</p>
</div>

## 4. تلزق

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 270" role="img" aria-label="concatenate versus stack">
<marker id="m062" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-app" x="30" y="40" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="50" y="62" text-anchor="middle">1</text><rect class="vz-box vz-app" x="73" y="40" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="93" y="62" text-anchor="middle">2</text><rect class="vz-box vz-app" x="30" y="77" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="50" y="99" text-anchor="middle">3</text><rect class="vz-box vz-app" x="73" y="77" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="93" y="99" text-anchor="middle">4</text></g>
<g><rect class="vz-box vz-shell" x="30" y="150" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="50" y="172" text-anchor="middle">5</text><rect class="vz-box vz-shell" x="73" y="150" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="93" y="172" text-anchor="middle">6</text><rect class="vz-box vz-shell" x="30" y="187" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="50" y="209" text-anchor="middle">7</text><rect class="vz-box vz-shell" x="73" y="187" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="93" y="209" text-anchor="middle">8</text></g>
<g><text class="vz-sub" x="72" y="135" text-anchor="middle">a</text></g>
<g><text class="vz-sub" x="72" y="245" text-anchor="middle">b</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="300" y="40" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="320" y="62" text-anchor="middle">1</text><rect class="vz-box vz-app" x="343" y="40" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="363" y="62" text-anchor="middle">2</text><rect class="vz-box vz-app" x="300" y="77" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="320" y="99" text-anchor="middle">3</text><rect class="vz-box vz-app" x="343" y="77" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="363" y="99" text-anchor="middle">4</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="300" y="114" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="320" y="136" text-anchor="middle">5</text><rect class="vz-box vz-shell" x="343" y="114" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="363" y="136" text-anchor="middle">6</text><rect class="vz-box vz-shell" x="300" y="151" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="320" y="173" text-anchor="middle">7</text><rect class="vz-box vz-shell" x="343" y="151" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="363" y="173" text-anchor="middle">8</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="520" y="100" text-anchor="middle">concatenate axis=0</text></g>
<g data-only="1"><text class="vz-sub" x="520" y="122" text-anchor="middle">(4, 2)  more rows</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="260" y="80" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="280" y="102" text-anchor="middle">1</text><rect class="vz-box vz-app" x="303" y="80" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="323" y="102" text-anchor="middle">2</text><rect class="vz-box vz-app" x="260" y="117" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="280" y="139" text-anchor="middle">3</text><rect class="vz-box vz-app" x="303" y="117" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="323" y="139" text-anchor="middle">4</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="346" y="80" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="366" y="102" text-anchor="middle">5</text><rect class="vz-box vz-shell" x="389" y="80" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="102" text-anchor="middle">6</text><rect class="vz-box vz-shell" x="346" y="117" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="366" y="139" text-anchor="middle">7</text><rect class="vz-box vz-shell" x="389" y="117" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="409" y="139" text-anchor="middle">8</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="570" y="100" text-anchor="middle">concatenate axis=1</text></g>
<g data-only="2"><text class="vz-sub" x="570" y="122" text-anchor="middle">(2, 4)  more columns</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="280" y="60" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="300" y="82" text-anchor="middle">1</text><rect class="vz-box vz-app" x="323" y="60" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="343" y="82" text-anchor="middle">2</text><rect class="vz-box vz-app" x="280" y="97" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="300" y="119" text-anchor="middle">3</text><rect class="vz-box vz-app" x="323" y="97" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="343" y="119" text-anchor="middle">4</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="310" y="100" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="330" y="122" text-anchor="middle">5</text><rect class="vz-box vz-shell" x="353" y="100" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="373" y="122" text-anchor="middle">6</text><rect class="vz-box vz-shell" x="310" y="137" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="330" y="159" text-anchor="middle">7</text><rect class="vz-box vz-shell" x="353" y="137" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="373" y="159" text-anchor="middle">8</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="100" text-anchor="middle">stack</text></g>
<g data-only="3"><text class="vz-sub" x="540" y="122" text-anchor="middle">(2, 2, 2)  a new axis</text></g>
</svg>
<ol class="mld-captions">
<li><b>axis=0</b>: تحت بعض. صفوف أكتر.</li>
<li><b>axis=1</b>: جنب بعض. أعمدة أكتر.</li>
<li><b>stack</b>: فوق بعض زي ورق. بُعد جديد. كده بتعمل batch.</li>
</ol>
</div>

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
b = np.array([[5, 6], [7, 8]])

np.concatenate([a, b], axis=0)   # -> array([[1, 2], [3, 4], [5, 6], [7, 8]])   (4, 2)
np.concatenate([a, b], axis=1)   # -> array([[1, 2, 5, 6], [3, 4, 7, 8]])       (2, 4)
np.vstack([a, b]).shape          # -> (4, 2)    vertical (rows)
np.hstack([a, b]).shape          # -> (2, 4)    horizontal (columns)
np.stack([a, b]).shape           # -> (2, 2, 2) NEW axis 0
np.stack([a, b], axis=-1).shape  # -> (2, 2, 2) new last axis
np.dstack([a, b]).shape          # -> (2, 2, 2) along depth (axis 2)
np.column_stack([[1, 2], [3, 4]])   # -> array([[1, 3], [2, 4]])   1-D arrays as columns
np.block([[a, b], [b, a]]).shape    # -> (4, 4)   build from blocks
```

| Function | Joins along | New axis? |
|---|---|---|
| `concatenate(axis=k)` | Existing axis `k` | No |
| `vstack` | Axis 0 (rows) | No (1-D treated as rows) |
| `hstack` | Axis 1 (or 0 for 1-D) | No |
| `stack(axis=k)` | **New** axis `k` | Yes — all inputs must have the same shape |
| `column_stack` | 1-D arrays become columns | — |

`np.row_stack` اتشالت في 2.5 ← `np.vstack`.

<div class="mld-quiz" data-answer="1">
<p class="q">عندك 32 صورة، كل واحدة (28, 28)، وعايز (32, 28, 28).</p>
<button><code>np.concatenate(imgs)</code></button>
<button><code>np.stack(imgs)</code></button>
<button><code>np.hstack(imgs)</code></button>
<p class="why">concatenate هتديك (896, 28).</p>
</div>

## 5. تقسّم

```python
import numpy as np

a = np.arange(12)
np.split(a, 3)                    # 3 equal parts (must divide evenly)
np.split(a, [3, 8])               # split at indices -> [0:3], [3:8], [8:]
np.array_split(a, 5)              # nearly equal parts, uneven allowed

m = np.arange(16).reshape(4, 4)
top, bottom = np.vsplit(m, 2)     # along rows
left, right = np.hsplit(m, 2)     # along columns
top.shape, left.shape             # -> ((2, 4), (4, 2))
```

`split` لازم يقسم بالظبط. `array_split` مش فارق معاها (للـ k-fold).

## 6. تكرار و padding وقلب

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
np.repeat(a, 2, axis=0)        # each row twice
np.tile(a, (1, 2))             # -> array([[1, 2, 1, 2], [3, 4, 3, 4]])
np.pad(a, 1).shape             # -> (4, 4)   zero padding (e.g. images)
np.pad(a, ((0, 0), (1, 1)), mode="edge")
# -> array([[1, 1, 2, 2], [3, 3, 4, 4]])
np.flip(a, axis=0)             # -> array([[3, 4], [1, 2]])
np.flipud(a); np.fliplr(a)
np.rot90(a)                    # -> array([[2, 4], [1, 3]])
np.roll(np.arange(5), 2)       # -> array([3, 4, 0, 1, 2])
```

## 7. إضافة ومسح

```python
import numpy as np

a = np.array([1, 2, 3])
np.append(a, [4, 5])          # -> array([1, 2, 3, 4, 5])
np.insert(a, 1, 99)           # -> array([ 1, 99,  2,  3])
np.delete(a, 0)               # -> array([2, 3])
np.unique([3, 1, 3, 2, 1])    # -> array([1, 2, 3])
```

كل واحدة فيهم بتعمل **array جديد كامل**. جوه loop = كارثة. اجمع في list وفي الآخر `np.array(list)`.

## Exercises

??? question "1. (10, 28, 28) لـ (10, 784)."
    `imgs.reshape(len(imgs), -1)`.

??? question "2. زوّد عمود ones لـ X شكلها (n, 3) (الـ bias)."
    ```python
    import numpy as np
    X = np.zeros((5, 3))
    np.column_stack([np.ones(len(X)), X]).shape    # -> (5, 4)
    ```

## Quick recap

- [x] `reshape(-1)` · `ravel` · `flatten`.
- [x] `None` يزوّد، `squeeze` يشيل.
- [x] concatenate = بُعد موجود. stack = جديد.
- [x] transpose مش reshape.

## Resources

- [Array manipulation routines](https://numpy.org/doc/stable/reference/routines.array-manipulation.html)
