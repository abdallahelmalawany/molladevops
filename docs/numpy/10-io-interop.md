---
tags:
  - NumPy
  - Python for ML
---

# File I/O & Interoperability

!!! abstract "الدرس ده في 30 ثانية"
    - `.npy` لـ array واحد، و `.npz` لكذا واحد. سريع وبيحفظ الـ dtype والـ shape.
    - CSV؟ `np.loadtxt`، بس الأحسن **pandas**.
    - أكبر من الـ RAM؟ **`mmap_mode="r"`**.
    - `allow_pickle=True` من ملف غريب = ممكن ينفذ كود على جهازك.

## 1. `.npy` و `.npz`

```python
import numpy as np
import tempfile, os

d = tempfile.mkdtemp()
a = np.arange(10)
b = np.eye(3)

np.save(os.path.join(d, "a.npy"), a)                     # one array -> .npy
np.load(os.path.join(d, "a.npy"))                        # -> array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])

np.savez(os.path.join(d, "data.npz"), features=a, matrix=b)          # many arrays
np.savez_compressed(os.path.join(d, "data_c.npz"), features=a, matrix=b)

with np.load(os.path.join(d, "data.npz")) as data:       # lazy, dict-like
    print(data.files)                                    # ['features', 'matrix']
    m = data["matrix"]
```

| Format | Use |
|---|---|
| `.npy` | One array; keeps dtype & shape exactly; fast |
| `.npz` | Several named arrays (zip); `savez_compressed` for smaller files |
| Text (CSV) | Human-readable, slower, may lose precision |

!!! danger "pickle"
    `np.load` بيرفض الـ pickled objects افتراضياً. ماتحطش `allow_pickle=True` لملف من النت.

## 2. نصوص

```python
import numpy as np
import tempfile, os

path = os.path.join(tempfile.mkdtemp(), "scores.csv")
data = np.array([[1, 85.5], [2, 90.0], [3, 77.25]])

np.savetxt(path, data, delimiter=",", header="id,score", comments="", fmt=["%d", "%.2f"])

loaded = np.loadtxt(path, delimiter=",", skiprows=1)
loaded.shape                                     # -> (3, 2)

ids = np.loadtxt(path, delimiter=",", skiprows=1, usecols=0, dtype=int)
ids                                              # -> array([1, 2, 3])

# genfromtxt handles missing values and named columns
rec = np.genfromtxt(path, delimiter=",", names=True)
rec["score"]                                     # -> array([85.5 , 90.  , 77.25])
```

## 3. أكبر من الـ RAM

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 240" role="img" aria-label="Memory mapping reads only what you touch">
<marker id="m101" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="40" width="260" height="150" rx="3"/><text class="vz-label" x="160" y="111.5" text-anchor="middle">big.npy on disk</text><text class="vz-sub" x="160" y="129.5" text-anchor="middle">40 GB</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="480" y="60" width="200" height="110" rx="3"/><text class="vz-label" x="580" y="111.5" text-anchor="middle">RAM</text><text class="vz-sub" x="580" y="129.5" text-anchor="middle">8 GB</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="480,115 293,115" marker-end="url(#m101)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="385" y="100" text-anchor="middle">mmap</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="60" y="135" width="80" height="36" rx="3"/><text class="vz-label" x="100" y="158" text-anchor="middle">rows 0-9</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="140,153 477,153" marker-end="url(#m101)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="225" text-anchor="middle">only these pages are loaded</text></g>
</svg>
<ol class="mld-captions">
<li>ملف 40 GB.</li>
<li>عندك 8 GB. <code>np.load</code> العادية هتقع.</li>
<li>مع <b>memmap</b> بيجيب من الـ disk الجزء اللي لمسته بس.</li>
</ol>
</div>

```python
import numpy as np
import tempfile, os

path = os.path.join(tempfile.mkdtemp(), "big.dat")
mm = np.memmap(path, dtype=np.float32, mode="w+", shape=(1000, 100))
mm[:10] = 1.0
mm.flush()

ro = np.memmap(path, dtype=np.float32, mode="r", shape=(1000, 100))
float(ro[:10].sum())                              # -> 1000.0

# .npy files can also be memory-mapped:
np.save(path + ".npy", np.zeros((1000, 100)))
lazy = np.load(path + ".npy", mmap_mode="r")      # reads pages on demand
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>np.load("big.npy", mmap_mode="r").mean()</code> على ملف 40 GB و RAM 8 GB؟</p>
<button>هيقع</button>
<button>هيشتغل، بس لازم يقرا الملف كله من الـ disk</button>
<button>هيرجّع متوسط جزء</button>
<p class="why">الـ OS بيدخّل ويخرّج pages. شغال بس بطيء.</p>
</div>

## 4. pandas

```python
import numpy as np
import pandas as pd

df = pd.DataFrame({"x": [1, 2, 3], "y": [0.5, 1.5, 2.5]})
arr = df.to_numpy()                 # DataFrame -> ndarray
df["z"] = np.sqrt(df["x"])          # ufuncs work on Series
back = pd.DataFrame(arr, columns=["x", "y"])
```

DataFrame فيه نصوص؟ `to_numpy()` هيرجّع `object` بطيء. اختار الأعمدة الرقمية الأول.

## 5. Python

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
a.tolist()               # -> [[1, 2], [3, 4]]   nested Python lists (JSON-serialisable)
a[0, 0].item()           # -> 1                  Python int
float(np.float32(1.5))   # -> 1.5
```

`json.dumps` بيقول `Object of type int64 is not JSON serializable`؟ `.item()` أو `.tolist()`.

## 6. PyTorch و DLPack

```python
# no-run — requires PyTorch
import numpy as np
import torch

a = np.arange(6, dtype=np.float32).reshape(2, 3)
t = torch.from_numpy(a)        # shares memory with the NumPy array (CPU)
back = t.numpy()               # shares memory again
t_copy = torch.tensor(a)       # independent copy

t2 = torch.from_dlpack(a)      # zero-copy exchange via the DLPack protocol
a2 = np.from_dlpack(t)         # works with PyTorch, JAX, CuPy, TensorFlow…
```

- `torch.from_numpy(a)` **بيشارك الـ memory**: عدّلت واحد، التاني اتعدّل. عايز نسخة؟ `torch.tensor(a)`.
- على GPU: `t.cpu().numpy()` الأول. وعليه gradient؟ `t.detach().cpu().numpy()`.
- **CuPy** نفس الـ API على GPU، و **JAX** فيه `jax.numpy`.

### Array API

كود واحد يشتغل على NumPy و CuPy و PyTorch:

```python
import numpy as np

def softmax(x):
    xp = x.__array_namespace__()           # get the library of the input array
    e = xp.exp(x - xp.max(x, axis=-1, keepdims=True))
    return e / xp.sum(e, axis=-1, keepdims=True)

softmax(np.array([1.0, 2.0, 3.0])).round(3)   # -> array([0.09 , 0.245, 0.665])
```

## 7. صور

```python
# no-run — requires Pillow
import numpy as np
from PIL import Image

img = np.asarray(Image.open("photo.jpg"))   # (H, W, 3) uint8
gray = img.mean(axis=2).astype(np.uint8)
Image.fromarray(gray).save("gray.png")
```

## Exercises

??? question "1. احفظ X_train و y_train في ملف واحد مضغوط، ورجّعهم."
    ```python
    import numpy as np
    import tempfile, os
    f = os.path.join(tempfile.mkdtemp(), "train.npz")
    np.savez_compressed(f, X=np.zeros((5, 2)), y=np.arange(5))
    with np.load(f) as d:
        shapes = d["X"].shape, d["y"].shape
    shapes                 # -> ((5, 2), (5,))
    ```

??? question "2. بتبعت prediction من API وطلع error JSON."
    `return {"pred": y_pred.tolist()}`.

## Quick recap

- [x] `.npy` / `.npz`، و `allow_pickle=False`.
- [x] pandas للجداول.
- [x] memmap للكبير.
- [x] `.tolist()` و `.item()` للـ JSON.
- [x] `from_numpy` بيشارك الـ memory.

## Resources

- [Input and output](https://numpy.org/doc/stable/reference/routines.io.html) · [Interoperability](https://numpy.org/doc/stable/user/basics.interoperability.html)
