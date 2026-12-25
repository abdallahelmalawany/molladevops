---
tags:
  - NumPy
  - Python for ML
  - What's new
---

# NumPy 2 Migration

!!! abstract "الدرس ده في 30 ثانية"
    - NumPy **2.0** (يونيو 2024) كسر كود قديم كتير. أغلب الشروحات على النت لسه NumPy 1.
    - أغلب المشاكل **أسماء اتشالت**: `np.float_`, `np.NaN`, `np.product`.
    - صلّح كله بأمر واحد: `ruff check --select NPY201 --fix .`
    - `np.float32(3) + 3.0` بقى **float32** (كان float64).

## 1. الإصدارات

| Version | Date | Highlights |
|---|---|---|
| **2.0** | Jun 2024 | Cleaned-up namespace, NEP 50 promotion rules, 64-bit default int on Windows, `numpy.strings`, `StringDType`, Array API support, new ABI |
| **2.1** | Aug 2024 | Python 3.13, preliminary free-threaded Python support |
| **2.2** | Dec 2024 | `np.matvec` / `np.vecmat`, StringDType improvements |
| **2.3** | Jun 2025 | Better free-threading & typing, Windows on ARM |
| **2.4** | Dec 2025 | `casting="same_value"`, typing/introspection improvements, Python 3.11–3.14 |
| **2.5** | Jun 2026 | `sort(..., descending=True)`, pattern matching on arrays, N-D polynomial evaluators; removed `numpy.distutils`, `np.row_stack`; Python 3.12–3.14 |

```bash
pip install ruff
ruff check --select NPY201 --fix .
```

الأول شغّل `ruff`، وبعدين الـ tests، وبعدين شوف الباقي.

## 2. أسماء اتشالت

| Removed | Replacement |
|---|---|
| `np.float_` | `np.float64` |
| `np.complex_`, `np.cfloat` | `np.complex128` |
| `np.longfloat` / `np.longcomplex` | `np.longdouble` / `np.clongdouble` |
| `np.string_` / `np.unicode_` | `np.bytes_` / `np.str_` |
| `np.NaN` | `np.nan` |
| `np.Inf`, `np.Infinity`, `np.infty`, `np.PINF` | `np.inf` |
| `np.NINF` | `-np.inf` |
| `np.alltrue`, `np.sometrue` | `np.all`, `np.any` |
| `np.product`, `np.cumproduct` | `np.prod`, `np.cumprod` |
| `np.round_` | `np.round` |
| `np.cast` | `np.asarray(a, dtype=...)` |
| `np.asfarray` | `np.asarray(a, dtype=float)` |
| `np.find_common_type` | `np.result_type` / `np.promote_types` |
| `np.recfromcsv`, `np.recfromtxt` | `np.genfromtxt` |
| `np.safe_eval` | `ast.literal_eval` |
| `arr.ptp()`, `arr.newbyteorder()` | `np.ptp(arr)`, `arr.view(arr.dtype.newbyteorder())` |
| `np.row_stack` (removed in 2.5) | `np.vstack` |
| `numpy.distutils` (removed in 2.5) | meson / setuptools / scikit-build |

Deprecated (غيّرها من دلوقتي): `in1d` ← `isin` · `trapz` ← `trapezoid` · `fix` ← `trunc` · `np.char` ← `np.strings` · `a.shape = ...` ← `reshape`.

## 3. الـ promotion

```python
import numpy as np

(np.float32(3) + 3.0).dtype                     # -> dtype('float32')   NumPy 1.x: float64
(np.array([1], dtype=np.float32) + np.float64(3)).dtype   # -> dtype('float64')
(np.array([100], dtype=np.uint8) + 200)         # -> array([44], dtype=uint8)   overflow wraps
```

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 210" role="img" aria-label="Python scalars are weak in NumPy 2">
<marker id="m151" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="60" width="180" height="60" rx="3"/><text class="vz-label" x="120" y="95" text-anchor="middle">float32 array</text></g>
<g data-step="1" class="keep"><text class="vz-label" x="240" y="97" text-anchor="middle">+</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="270" y="60" width="120" height="60" rx="3"/><text class="vz-label" x="330" y="86.5" text-anchor="middle">3.0</text><text class="vz-sub" x="330" y="104.5" text-anchor="middle">Python float</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="470" y="60" width="200" height="60" rx="3"/><text class="vz-label" x="570" y="86.5" text-anchor="middle">NumPy 1: scalars</text><text class="vz-sub" x="570" y="104.5" text-anchor="middle">float64, sometimes</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="170" text-anchor="middle">depended on the value!</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="470" y="60" width="200" height="60" rx="3"/><text class="vz-label" x="570" y="86.5" text-anchor="middle">NumPy 2</text><text class="vz-sub" x="570" y="104.5" text-anchor="middle">float32, always</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="170" text-anchor="middle">the Python number adapts to the array</text></g>
</svg>
<ol class="mld-captions">
<li>array بـ float32، ورقم Python عادي.</li>
<li>زمان: النتيجة كانت بتعتمد على <b>القيمة</b>. مفاجآت.</li>
<li>دلوقتي: النوع بيعتمد على الأنواع بس. الرقم بيتأقلم.</li>
</ol>
</div>

!!! warning "integers صغيرة"
    `np.uint8(100) + 200` ممكن يلف أو يطلع error. حوّل لنوع أكبر بإيدك.

<div class="mld-quiz" data-answer="1">
<p class="q">بعد الـ upgrade الـ model بقى نتايجه مختلفة شوية. احتمال كبير إن…</p>
<button>الداتا اتغيرت</button>
<button>حسابات كانت بتطلع float64 وبقت float32</button>
<button>الـ seed اتغير</button>
<p class="why">قارن الـ dtypes في كل خطوة. محتاج دقة؟ <code>.astype(np.float64)</code> صراحةً.</p>
</div>

## 4. `copy=`

```python
import numpy as np

a = np.arange(3)
np.asarray(a) is a                # -> True    copy only if needed (replaces copy=False)
b = np.array(a, copy=True)        # always copy
c = np.array(a, copy=None)        # copy only if needed
# np.array(a, copy=False) now raises ValueError if a copy would be required
```

## 5. حاجات تانية

- الـ default int بقى **64-bit على Windows** كمان.
- `np.core` بقى private. و `np.lib` فيه submodules بس.
- الـ exceptions في `numpy.exceptions`.

## 6. جديد يستاهل

| Feature | Example |
|---|---|
| `numpy.strings` ufuncs | `np.strings.upper(names)`, `np.strings.str_len(s)` |
| `StringDType` | `np.array(texts, dtype=np.dtypes.StringDType())` |
| Array API standard | `x.__array_namespace__()`, `np.vecdot`, `np.matrix_transpose`, `np.unique_values` |
| Batched matrix-vector | `np.matvec(A, v)`, `np.vecmat(v, A)` |
| Descending sort | `np.sort(a, descending=True)`, `np.argsort(a, descending=True)` (2.5) |
| Pattern matching | `match arr: case [x, y]: ...` (2.5) |
| Free-threaded Python | NumPy works on `python3.13t` / `python3.14t` |

## Exercises

??? question "1. صلّح: `x = np.array([1.5, np.NaN]).astype(np.float_); np.product(x)`"
    ```python
    import numpy as np
    x = np.array([1.5, np.nan]).astype(np.float64)
    np.prod(x)            # -> np.float64(nan)
    ```

??? question "2. مكتبة قديمة بتقول: A module that was compiled using NumPy 1.x cannot be run in NumPy 2."
    الـ package مبني على الـ ABI القديم. حدّثه. مفيش نسخة أحدث؟ `pip install "numpy<2"` في environment لوحده.

## Quick recap

- [x] `ruff --select NPY201 --fix`.
- [x] `np.nan`, `np.inf`, `np.float64`, `np.prod`.
- [x] Python scalars ضعيفة.
- [x] `asarray` بدل `array(copy=False)`.

## Resources

- [NumPy 2.0 migration guide](https://numpy.org/doc/stable/numpy_2_0_migration_guide.html) · [Release notes](https://numpy.org/doc/stable/release.html)
