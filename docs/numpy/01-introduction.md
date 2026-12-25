---
tags:
  - NumPy
  - Python for ML
---

# Introduction & Setup

!!! abstract "الدرس ده في 30 ثانية"
    - NumPy بيديك **`ndarray`**: array من نوع واحد، بيتخزن جنب بعضه في الـ memory.
    - بتكتب العملية على الـ array **كله** (vectorisation)، والـ loop بيحصل في C. النتيجة عادة **10–100×** أسرع.
    - `axis 0` = لتحت (الصفوف)، و `axis 1` = بالعرض (الأعمدة).
    - pandas و scikit-learn و PyTorch كلهم مبنيين على الفكرة دي.

## 1. ليه مش list وخلاص؟

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 280" role="img" aria-label="List of pointers versus contiguous array">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="30" y="30" text-anchor="start">Python list</text></g>
<g><text class="vz-label" x="30" y="175" text-anchor="start">NumPy array</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="45" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="53" y="67" text-anchor="middle">ptr</text><rect class="vz-box vz-hw" x="79" y="45" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="102" y="67" text-anchor="middle">ptr</text><rect class="vz-box vz-hw" x="128" y="45" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="151" y="67" text-anchor="middle">ptr</text><rect class="vz-box vz-hw" x="177" y="45" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="200" y="67" text-anchor="middle">ptr</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="300" y="20" width="90" height="36" rx="3"/><text class="vz-label" x="345" y="43" text-anchor="middle">int 1</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="560" y="45" width="90" height="36" rx="3"/><text class="vz-label" x="605" y="68" text-anchor="middle">int 2</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="420" y="75" width="90" height="36" rx="3"/><text class="vz-label" x="465" y="98" text-anchor="middle">int 3</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="300" y="100" width="90" height="36" rx="3"/><text class="vz-label" x="345" y="123" text-anchor="middle">int 4</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="60,79 60,110 285,110 297,45" marker-end="url(#m011)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="200,62 417,92" marker-end="url(#m011)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="30" y="190" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="53" y="212" text-anchor="middle">1</text><rect class="vz-box vz-app" x="79" y="190" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="102" y="212" text-anchor="middle">2</text><rect class="vz-box vz-app" x="128" y="190" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="151" y="212" text-anchor="middle">3</text><rect class="vz-box vz-app" x="177" y="190" width="46" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="200" y="212" text-anchor="middle">4</text></g>
<g data-step="3" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="260" y="212" text-anchor="start">values side by side, one type</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">one CPU instruction handles several values at once</text></g>
</svg>
<ol class="mld-captions">
<li>الـ list مش شايلة الأرقام. شايلة <b>عناوين</b>.</li>
<li>كل رقم object كامل في مكان مختلف في الـ memory. كل عملية = تروح تجيبه وتسأل نوعه.</li>
<li>الـ NumPy array شايل <b>القيم نفسها</b> جنب بعض، وكلهم نفس النوع.</li>
<li>فالـ CPU بيحمّل كذا رقم ويعمل العملية عليهم مرة واحدة (SIMD).</li>
</ol>
</div>

زي الفرق بين إنك تلم 100 كتاب متوزعين في 100 بيت، أو على رف واحد.

| | Python list | NumPy ndarray |
|---|---|---|
| Element types | Mixed | One dtype for all elements |
| Memory | Array of pointers to objects | Contiguous raw values |
| Size | Grows/shrinks (`append`) | Fixed at creation |
| Math | Loops / comprehensions | Vectorised operators & ufuncs |
| Dimensions | Nested lists | True N-D with `shape` |
| Speed | Slow for numerics | Fast (C, SIMD, BLAS) |

```python
import numpy as np

py_list = [1, 2, 3, 4]
arr = np.array([1, 2, 3, 4])

py_list * 2        # -> [1, 2, 3, 4, 1, 2, 3, 4]   (repetition)
arr * 2            # -> array([2, 4, 6, 8])        (element-wise math)

[x ** 2 for x in py_list]   # -> [1, 4, 9, 16]   Python loop
arr ** 2                    # -> array([ 1,  4,  9, 16])  vectorised
```

لاحظ: `py_list * 2` **بيكرر** الـ list. مع NumPy بيضرب. أول فخ بيقع فيه أي حد.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>[1, 2] + [3, 4]</code> و <code>np.array([1, 2]) + np.array([3, 4])</code>؟</p>
<button>الاتنين <code>[4, 6]</code></button>
<button><code>[1, 2, 3, 4]</code> و <code>array([4, 6])</code></button>
<button>error في الاتنين</button>
<p class="why">الـ <code>+</code> في الـ list = لزق. في NumPy = جمع عنصر بعنصر.</p>
</div>

## 2. التسطيب

```bash
pip install numpy               # or: uv add numpy / conda install numpy
python -c "import numpy as np; print(np.__version__)"
```

NumPy 2.5 محتاج Python **3.12–3.14**. والاسم **دايماً** `np`:

```python
import numpy as np      # universal convention — always use "np"
```

## 3. شوف السرعة بنفسك

```python
import numpy as np
import time

n = 1_000_000
data = list(range(n))
arr = np.arange(n)

t = time.perf_counter(); total = sum(x * x for x in data); t_list = time.perf_counter() - t
t = time.perf_counter(); total_np = int((arr * arr).sum()); t_np = time.perf_counter() - t

assert total == total_np
print(f"list: {t_list:.4f}s   numpy: {t_np:.4f}s")   # NumPy is usually 10–50x faster
```

في Jupyter: `%timeit arr * arr`.

## 4. القاموس

| Term | Meaning |
|---|---|
| **ndarray** | NumPy's N-dimensional array object |
| **axis** | A dimension. In a 2-D array, **axis 0 = rows (down)**, **axis 1 = columns (across)** |
| **shape** | Tuple of sizes per axis, e.g. `(3, 4)` = 3 rows × 4 columns |
| **ndim / rank** | Number of axes |
| **dtype** | Element data type (`int64`, `float32`, `bool`…) |
| **vectorisation** | Operating on whole arrays without explicit Python loops |
| **ufunc** | Universal function — element-wise function like `np.sqrt`, `np.add` |
| **broadcasting** | Rules that let arrays of different shapes combine |
| **view** | A new array object looking at the **same data** (no copy) |

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="From scalar to tensor">
<marker id="m012" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="40" y="90" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="60" y="112" text-anchor="middle">7</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="60" y="160" text-anchor="middle">0-D: ()</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="150" y="90" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="170" y="112" text-anchor="middle">1</text><rect class="vz-box vz-app" x="193" y="90" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="213" y="112" text-anchor="middle">2</text><rect class="vz-box vz-app" x="236" y="90" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="256" y="112" text-anchor="middle">3</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="213" y="160" text-anchor="middle">1-D: (3,)</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="330" y="70" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="350" y="92" text-anchor="middle">1</text><rect class="vz-box vz-kernel" x="373" y="70" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="393" y="92" text-anchor="middle">2</text><rect class="vz-box vz-kernel" x="416" y="70" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="436" y="92" text-anchor="middle">3</text><rect class="vz-box vz-kernel" x="330" y="107" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="350" y="129" text-anchor="middle">4</text><rect class="vz-box vz-kernel" x="373" y="107" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="393" y="129" text-anchor="middle">5</text><rect class="vz-box vz-kernel" x="416" y="107" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="436" y="129" text-anchor="middle">6</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="393" y="160" text-anchor="middle">2-D: (2, 3)</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="520" y="60" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540" y="82" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="563" y="60" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="583" y="82" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="606" y="60" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="626" y="82" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="520" y="97" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540" y="119" text-anchor="middle">4</text><rect class="vz-box vz-hw" x="563" y="97" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="583" y="119" text-anchor="middle">5</text><rect class="vz-box vz-hw" x="606" y="97" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="626" y="119" text-anchor="middle">6</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="545" y="90" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="112" text-anchor="middle">7</text><rect class="vz-box vz-hw" x="588" y="90" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608" y="112" text-anchor="middle">8</text><rect class="vz-box vz-hw" x="631" y="90" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="651" y="112" text-anchor="middle">9</text><rect class="vz-box vz-hw" x="545" y="127" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="149" text-anchor="middle">0</text><rect class="vz-box vz-hw" x="588" y="127" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608" y="149" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="631" y="127" width="40" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="651" y="149" text-anchor="middle">2</text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="600" y="185" text-anchor="middle">3-D: (2, 2, 3)</text></g>
</svg>
<ol class="mld-captions">
<li>رقم واحد: <b>scalar</b>.</li>
<li>صف أرقام: <b>vector</b>.</li>
<li>جدول: <b>matrix</b>. الـ shape = (صفوف، أعمدة).</li>
<li>جداول فوق بعض: <b>tensor</b>. زي صورة ملوّنة (H, W, 3).</li>
</ol>
</div>

## 5. نسيت function؟

```python
import numpy as np
help(np.linspace)          # docstring
np.info(np.linspace)       # NumPy-style info
# In IPython/Jupyter:  np.linspace?   or   np.linspace??  (source)
```

## Exercises

??? question "1. من غير ما تشغّل: `np.array([1, 2, 3]) * np.array([10, 20, 30])`؟"
    `array([10, 40, 90])`. عنصر في عنصر، مش matrix multiplication.

??? question "2. ليه `np.array([1, 'a', 2.5])` فكرة وحشة؟"
    NumPy هيحوّل **كله** لنص (`<U32`) علشان النوع لازم يبقى واحد. ضاعت الأرقام.

## Quick recap

- [x] `ndarray`: نوع واحد، حجم ثابت، N أبعاد.
- [x] اكتب على الـ array كله، مش loop.
- [x] axis 0 لتحت، axis 1 بالعرض.

## Resources

- [NumPy: the absolute basics](https://numpy.org/doc/stable/user/absolute_beginners.html) · [What is NumPy?](https://numpy.org/doc/stable/user/whatisnumpy.html)
