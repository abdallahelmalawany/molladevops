---
tags:
  - NumPy
  - Python for ML
---

# Array Attributes & dtypes

!!! abstract "الدرس ده في 30 ثانية"
    - أول حاجة تعملها مع أي array: **`a.shape`** و **`a.dtype`**.
    - الافتراضي `int64` و `float64`. الـ ML بيحب **`float32`** (نص الـ memory).
    - `astype(int)` **بيقطع** مش بيقرّب.
    - الـ integer اللي يعدّي حدّه **بيلف من غير error**.

## 1. اعرف اللي قدامك

```python
import numpy as np

a = np.arange(12, dtype=np.int32).reshape(3, 4)

a.ndim        # -> 2            number of axes
a.shape       # -> (3, 4)       size of each axis
a.size        # -> 12           total elements
a.dtype       # -> dtype('int32')
a.itemsize    # -> 4            bytes per element
a.nbytes      # -> 48           total bytes = size * itemsize
a.strides     # -> (16, 4)      bytes to step along each axis
a.T.shape     # -> (4, 3)       transpose
len(a)        # -> 3            length of the first axis
```

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="Shape, size and bytes">
<marker id="m031" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="40" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="62" y="62" text-anchor="middle">0</text><rect class="vz-box vz-app" x="87" y="40" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="109" y="62" text-anchor="middle">1</text><rect class="vz-box vz-app" x="134" y="40" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="156" y="62" text-anchor="middle">2</text><rect class="vz-box vz-app" x="181" y="40" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="203" y="62" text-anchor="middle">3</text><rect class="vz-box vz-app" x="40" y="77" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="62" y="99" text-anchor="middle">4</text><rect class="vz-box vz-app" x="87" y="77" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="109" y="99" text-anchor="middle">5</text><rect class="vz-box vz-app" x="134" y="77" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="156" y="99" text-anchor="middle">6</text><rect class="vz-box vz-app" x="181" y="77" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="203" y="99" text-anchor="middle">7</text><rect class="vz-box vz-app" x="40" y="114" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="62" y="136" text-anchor="middle">8</text><rect class="vz-box vz-app" x="87" y="114" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="109" y="136" text-anchor="middle">9</text><rect class="vz-box vz-app" x="134" y="114" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="156" y="136" text-anchor="middle">10</text><rect class="vz-box vz-app" x="181" y="114" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="203" y="136" text-anchor="middle">11</text></g>
<g data-step="1" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="60" text-anchor="start">shape = (3, 4)</text></g>
<g data-step="2" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="90" text-anchor="start">size = 3 x 4 = 12</text></g>
<g data-step="3" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="120" text-anchor="start">dtype = int32: 4 bytes each</text></g>
<g data-step="4" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="150" text-anchor="start">nbytes = 12 x 4 = 48</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="180" text-anchor="start">strides = (16, 4)</text></g>
<g data-only="5"><polyline class="vz-arrow-accent vz-dash" points="62,155 62,185" marker-end="url(#m031)"/></g>
<g data-only="5"><text class="vz-sub" x="72" y="200" text-anchor="start">next row: jump 16 bytes</text></g>
</svg>
<ol class="mld-captions">
<li>3 صفوف و 4 أعمدة.</li>
<li>12 عنصر.</li>
<li>كل واحد 4 bytes.</li>
<li>يعني 48 byte.</li>
<li><b>strides</b>: للعمود اللي بعده امشي 4 bytes، وللصف اللي بعده 16. كده NumPy بيعمل slicing و transpose من غير ما ينقل داتا.</li>
</ol>
</div>

## 2. الأنواع

| Kind | dtypes | Character code |
|---|---|---|
| Boolean | `bool` | `?` |
| Signed int | `int8`, `int16`, `int32`, `int64` | `i1 i2 i4 i8` |
| Unsigned int | `uint8`, `uint16`, `uint32`, `uint64` | `u1 u2 u4 u8` |
| Float | `float16`, `float32`, `float64` | `f2 f4 f8` |
| Complex | `complex64`, `complex128` | `c8 c16` |
| Datetime / timedelta | `datetime64[D]`, `timedelta64[s]` | `M8 m8` |
| Fixed-width strings | `str_` (Unicode), `bytes_` | `U10`, `S10` |
| Variable-width string | `np.dtypes.StringDType()` | `T` |
| Python objects | `object` | `O` |

```python
import numpy as np

np.array([1, 2, 3]).dtype          # -> dtype('int64')
np.array([1.0, 2]).dtype           # -> dtype('float64')
np.array([True, False]).dtype      # -> dtype('bool')
np.array(["a", "bcd"]).dtype       # -> dtype('<U3')

np.dtype("float32").itemsize       # -> 4
np.iinfo(np.int8)                  # min -128, max 127
np.finfo(np.float32).eps           # -> np.float32(1.1920929e-07)
```

### تختار إيه؟

| Data | Good dtype | Why |
|---|---|---|
| Image pixels 0–255 | `uint8` | 1 byte per value |
| Deep-learning weights / features | `float32` (or `float16`/`bfloat16` in frameworks) | Half the memory of float64, GPU-friendly |
| Scientific precision | `float64` | Default, more precise |
| Flags / masks | `bool` | 1 byte |
| Counts / IDs | `int32` / `int64` | Range dependent |

```python
import numpy as np

big64 = np.zeros((1000, 1000))                    # float64
big32 = np.zeros((1000, 1000), dtype=np.float32)
big64.nbytes / 1e6, big32.nbytes / 1e6            # -> (8.0, 4.0)  MB
```

10 مليون صف × 100 feature: بـ float64 = **8 GB**، وبـ float32 = **4 GB**. الفرق ممكن يكون إن الـ laptop يستحمل ولا لأ.

## 3. التحويل

```python
import numpy as np

a = np.array([1.7, -2.3, 3.9])
a.astype(np.int64)                 # -> array([ 1, -2,  3])   truncates toward 0
a.astype(np.int64, copy=False)     # avoid a copy if the dtype already matches
np.round(a).astype(int)            # -> array([ 2, -2,  4])

np.array([300]).astype(np.uint8)   # -> array([44], dtype=uint8)   wraps around silently!
np.can_cast(np.int64, np.float32)  # -> False (may lose precision)
np.can_cast(np.int8, np.int16)     # -> True
```

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 220" role="img" aria-label="uint8 wraps around at 256">
<marker id="m032" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="40,120 690,120" marker-end="url(#m032)"/></g>
<g><text class="vz-sub" x="60" y="145" text-anchor="middle">0</text></g>
<g><text class="vz-sub" x="600" y="145" text-anchor="middle">255</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="540" y="65" width="90" height="36" rx="3"/><text class="vz-label" x="585" y="88" text-anchor="middle">250</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="40" text-anchor="middle">np.uint8: only 0 to 255</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="585,65 585,20 90,20 90,62" marker-end="url(#m032)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="45" y="65" width="90" height="36" rx="3"/><text class="vz-label" x="90" y="88" text-anchor="middle">4</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="190" text-anchor="middle">250 + 10 = 4, no error at all</text></g>
</svg>
<ol class="mld-captions">
<li><code>uint8</code> أقصاه 255. ده نوع الـ pixels.</li>
<li>زوّدت 10 على 250؟ لف زي عدّاد العربية: <b>4</b>. ومفيش تحذير.</li>
</ol>
</div>

!!! warning "ده بيخرب صور كتير"
    جمعت صورتين `uint8` علشان تعمل blending والنتيجة ألوان مجنونة؟ حوّل لـ `float32` الأول، احسب، `clip(0, 255)`، ورجّع.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>np.array([1.9, -1.9]).astype(int)</code>؟</p>
<button><code>[2, -2]</code></button>
<button><code>[1, -1]</code></button>
<button><code>[1, -2]</code></button>
<p class="why">بيقطع ناحية الصفر. عايز تقريب؟ <code>np.round(a).astype(int)</code>.</p>
</div>

## 4. نوعين مع بعض

```python
import numpy as np

(np.array([1, 2]) + np.array([0.5, 1.5])).dtype   # -> dtype('float64')  int + float -> float
(np.array([1], dtype=np.int8) + np.array([1], dtype=np.int16)).dtype  # -> dtype('int16')

# NumPy 2: Python scalars are "weak" — they don't upcast the array
(np.array([1, 2], dtype=np.float32) + 3.0).dtype  # -> dtype('float32')
(np.float32(3) + 3.0).dtype                       # -> dtype('float32')   (was float64 in NumPy 1.x)

np.result_type(np.int8, np.float32)               # -> dtype('float32')
np.promote_types("int32", "float32")              # -> dtype('float64')
```

القاعدة من NumPy 2: رقم Python العادي (`3.0`) **ضعيف** ومابيغيّرش نوع الـ array. ده بيحافظ على الـ float32 بتاعك.

## 5. نصوص وتواريخ

```python
import numpy as np

names = np.array(["alice", "bob"])              # fixed-width '<U5'
np.strings.upper(names)                          # -> array(['ALICE', 'BOB'], dtype='<U5')
np.strings.str_len(names)                        # -> array([5, 3])

s = np.array(["short", "a much longer string"], dtype=np.dtypes.StringDType())
s.dtype                                          # -> StringDType()  variable-width UTF-8
```

استخدم **`np.strings`**، و `np.char` قديم.

```python
import numpy as np

d = np.array(["2026-01-01", "2026-03-15"], dtype="datetime64[D]")
d[1] - d[0]                                     # -> np.timedelta64(73,'D')
np.arange("2026-01", "2026-04", dtype="datetime64[M]")
# -> array(['2026-01', '2026-02', '2026-03'], dtype='datetime64[M]')
np.datetime64("2026-11-01") + np.timedelta64(7, "D")   # -> np.datetime64('2026-11-08')
```

## Exercises

??? question "1. عندك `X` بـ float64 حجمه 800 MB. خليه 400."
    `X = X.astype(np.float32)`.

??? question "2. `np.array([200], dtype=np.uint8) * 2`؟"
    ```python
    import numpy as np
    np.array([200], dtype=np.uint8) * 2     # -> array([144], dtype=uint8)
    ```
    400 − 256 = 144.

## Quick recap

- [x] `shape` · `dtype` · `size` · `nbytes`.
- [x] float32 للـ ML، uint8 للصور.
- [x] `astype` بيقطع، والـ overflow صامت.
- [x] Python scalars ضعيفة في NumPy 2.

## Resources

- [Data types](https://numpy.org/doc/stable/user/basics.types.html) · [NEP 50](https://numpy.org/neps/nep-0050-scalar-promotion.html)
