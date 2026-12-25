---
tags:
  - NumPy
  - Python for ML
  - Exercises
---

# Exercises with Solutions

!!! abstract "إزاي تستفيد"
    - اكتب الحل **قبل** ما تفتحه. حتى لو غلط.
    - حليت 20 من 25 من غير مساعدة؟ إنت جاهز لـ pandas.
    - كل الحلول شغّلناها على NumPy 2.5.

## الأساس

**1.** اعمل array من 10 لحد 49.

??? success "الحل"

    ```python
    import numpy as np
    a = np.arange(10, 50)
    a.size            # -> 40
    ```

**2.** matrix 3×3 من 0 لـ 8.

??? success "الحل"

    ```python
    import numpy as np
    np.arange(9).reshape(3, 3)
    ```

**3.** 5×5 أصفار، والحواف 1. *(تلميح: ابدأ بـ ones وصفّر الجوه.)*

??? success "الحل"

    ```python
    import numpy as np
    z = np.ones((5, 5), dtype=int)
    z[1:-1, 1:-1] = 0
    int(z.sum())      # -> 16
    ```

**4.** اقلب array، وهات أماكن العناصر اللي مش صفر في `[1, 2, 0, 0, 4, 0]`.

??? success "الحل"

    ```python
    import numpy as np
    a = np.array([1, 2, 0, 0, 4, 0])
    a[::-1]           # -> array([0, 4, 0, 0, 2, 1])
    np.nonzero(a)[0]  # -> array([0, 1, 4])
    ```

**5.** رقعة شطرنج 8×8 من 0 و 1. *(تلميح: مجموع الصف والعمود % 2.)*

??? success "الحل"

    ```python
    import numpy as np
    board = np.indices((8, 8)).sum(axis=0) % 2
    board[:2, :4]     # -> array([[0, 1, 0, 1], [1, 0, 1, 0]])
    # alternative: np.tile([[0, 1], [1, 0]], (4, 4))
    ```

## Indexing و masks

**6.** من `np.arange(20)`: الزوجي اللي أكبر من 5.

??? success "الحل"

    ```python
    import numpy as np
    x = np.arange(20)
    x[(x % 2 == 0) & (x > 5)]   # -> array([ 6,  8, 10, 12, 14, 16, 18])
    ```

**7.** بدّل كل السالب بصفر من غير loop، وعدّ كام واحد اتبدّل.

??? success "الحل"

    ```python
    import numpy as np
    a = np.array([3, -1, 4, -5, 9, -2])
    n_neg = int((a < 0).sum())
    a[a < 0] = 0
    n_neg, a          # -> (3, array([3, 0, 4, 0, 9, 0]))
    ```

**8.** القطر الرئيسي والعكسي لـ 4×4.

??? success "الحل"

    ```python
    import numpy as np
    m = np.arange(16).reshape(4, 4)
    np.diag(m)            # -> array([ 0,  5, 10, 15])
    np.diag(np.fliplr(m)) # -> array([ 3,  6,  9, 12])
    ```

**9.** بدّل الصف 0 مع الصف 2.

??? success "الحل"

    ```python
    import numpy as np
    m = np.arange(9).reshape(3, 3)
    m[[0, 2]] = m[[2, 0]]
    m[0]                  # -> array([6, 7, 8])
    ```

## Broadcasting

**10.** خلّي مجموع كل **صف** = 1. *(تلميح: keepdims.)*

??? success "الحل"

    ```python
    import numpy as np
    m = np.array([[1.0, 3.0], [2.0, 2.0]])
    m / m.sum(axis=1, keepdims=True)   # -> array([[0.25, 0.75], [0.5 , 0.5 ]])
    ```

**11.** standardise كل **عمود**: mean 0 و std 1.

??? success "الحل"

    ```python
    import numpy as np
    X = np.random.default_rng(0).normal(5, 2, size=(100, 3))
    Z = (X - X.mean(axis=0)) / X.std(axis=0)
    np.allclose(Z.mean(axis=0), 0), np.allclose(Z.std(axis=0), 1)   # -> (True, True)
    ```

**12.** جدول ضرب 1–9 بـ broadcasting.

??? success "الحل"

    ```python
    import numpy as np
    t = np.arange(1, 10)[:, None] * np.arange(1, 10)
    t[6, 7]               # -> np.int64(56)   7 x 8
    ```

**13.** المسافات بين 5 نقط عشوائية من غير loops. *(تلميح: `p[:, None, :] - p[None, :, :]`)*

??? success "الحل"

    ```python
    import numpy as np
    p = np.random.default_rng(1).random((5, 2))
    d = np.sqrt(((p[:, None, :] - p[None, :, :]) ** 2).sum(-1))
    d.shape, np.allclose(np.diag(d), 0)   # -> ((5, 5), True)
    ```

## إحصاء وترتيب

**14.** العمود صاحب أعلى متوسط، ومكان أكبر قيمة في كل عمود.

??? success "الحل"

    ```python
    import numpy as np
    m = np.array([[1, 9, 3], [4, 2, 8], [7, 5, 6]])
    int(m.mean(axis=0).argmax())   # -> 2
    m.argmax(axis=0)               # -> array([2, 0, 1])
    ```

**15.** أكبر 3 قيم وأماكنهم، من الكبير للصغير. *(تلميح: argsort.)*

??? success "الحل"

    ```python
    import numpy as np
    a = np.array([5, 1, 9, 3, 7, 8])
    idx = np.argsort(a, descending=True)[:3]
    idx, a[idx]           # -> (array([2, 5, 4]), array([9, 8, 7]))
    ```

**16.** أكتر قيمة متكررة في `[1, 2, 2, 3, 3, 3]`.

??? success "الحل"

    ```python
    import numpy as np
    vals, counts = np.unique([1, 2, 2, 3, 3, 3], return_counts=True)
    int(vals[counts.argmax()])     # -> 3
    ```

**17.** املا الـ NaN بمتوسط العمود. *(تلميح: nanmean + where.)*

??? success "الحل"

    ```python
    import numpy as np
    X = np.array([[1.0, np.nan], [3.0, 4.0], [np.nan, 6.0]])
    col_mean = np.nanmean(X, axis=0)
    X_filled = np.where(np.isnan(X), col_mean, X)
    X_filled              # -> array([[1., 5.], [3., 4.], [2., 6.]])
    ```

## Reshaping

**18.** 10 صور `(10, 28, 28)` لـ `(10, 784)` والعكس.

??? success "الحل"

    ```python
    import numpy as np
    imgs = np.zeros((10, 28, 28))
    flat = imgs.reshape(len(imgs), -1)
    flat.shape, flat.reshape(-1, 28, 28).shape   # -> ((10, 784), (10, 28, 28))
    ```

**19.** قسّم 10 samples على 3 folds.

??? success "الحل"

    ```python
    import numpy as np
    folds = np.array_split(np.arange(10), 3)
    [len(f) for f in folds]   # -> [4, 3, 3]
    ```

## Linear algebra و ML

**20.** حل: `x + 2y + z = 8` و `2x + y + 3z = 13` و `x + y + z = 6`.

??? success "الحل"

    ```python
    import numpy as np
    A = np.array([[1, 2, 1], [2, 1, 3], [1, 1, 1]], dtype=float)
    b = np.array([8, 13, 6], dtype=float)
    np.linalg.solve(A, b).round(6)   # -> array([1., 2., 3.])
    ```

**21.** softmax ثابت لـ batch، واتأكد إن كل صف مجموعه 1. *(تلميح: اطرح الـ max الأول.)*

??? success "الحل"

    ```python
    import numpy as np
    def softmax(z):
        z = z - z.max(axis=1, keepdims=True)
        e = np.exp(z)
        return e / e.sum(axis=1, keepdims=True)
    p = softmax(np.array([[1000.0, 1001.0], [1.0, 1.0]]))
    np.allclose(p.sum(axis=1), 1)    # -> True
    ```

**22.** one-hot لـ `[0, 2, 1]`، وبعدين accuracy لـ `[0, 1, 1]`.

??? success "الحل"

    ```python
    import numpy as np
    y = np.array([0, 2, 1])
    Y = np.eye(3)[y]
    pred = np.array([0, 1, 1])
    float((pred == Y.argmax(axis=1)).mean())   # -> 0.6666666666666666
    ```

**23.** لاقي a و b في `y = a·x + b` بـ `lstsq` (الحقيقي 2 و −1).

??? success "الحل"

    ```python
    import numpy as np
    rng = np.random.default_rng(3)
    x = np.linspace(0, 10, 100)
    y = 2 * x - 1 + rng.normal(0, 0.5, 100)
    A = np.column_stack([x, np.ones_like(x)])
    (a, b), *_ = np.linalg.lstsq(A, y, rcond=None)
    round(float(a)), round(float(b))   # -> (2, -1)
    ```

**24.** moving average على 3 نقط من غير loop.

??? success "الحل"

    ```python
    import numpy as np
    x = np.array([1.0, 2.0, 3.0, 4.0, 5.0])
    np.convolve(x, np.ones(3) / 3, mode="valid")   # -> array([2., 3., 4.])
    ```

**25.** أحسن 2 classes لكل sample.

??? success "الحل"

    ```python
    import numpy as np
    s = np.array([[0.1, 0.5, 0.4], [0.7, 0.2, 0.1]])
    np.argsort(s, axis=1, descending=True)[:, :2]   # -> array([[1, 2], [0, 1]])
    ```
