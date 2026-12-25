---
tags:
  - NumPy
  - Python for ML
  - Machine learning
---

# NumPy for Machine Learning

!!! abstract "الدرس ده في 30 ثانية"
    - `X` = (samples, features)، و `y` = (samples,).
    - المتوسط والـ std من الـ **train بس**، وطبّقهم على الـ test. غير كده = **leakage**.
    - Training = كرر: توقّع ← احسب الغلط ← حرّك الأوزان عكسه.
    - لو فهمت الصفحة دي، PyTorch هيبقى نفس الكلام + GPU + gradients أوتوماتيك.

## 1. شكل الداتا

| Data | Typical shape |
|---|---|
| Tabular features `X` | `(n_samples, n_features)` |
| Labels `y` | `(n_samples,)` |
| Grayscale images | `(n, H, W)` |
| Colour images | `(n, H, W, C)` (TF/PIL) or `(n, C, H, W)` (PyTorch) |
| Time series | `(n, timesteps, features)` |
| Text (token IDs) | `(n, seq_len)` |

## 2. Train / test split

```python
import numpy as np

rng = np.random.default_rng(42)
X = rng.normal(size=(100, 3))
y = (X[:, 0] + X[:, 1] > 0).astype(int)

idx = rng.permutation(len(X))
split = int(0.8 * len(X))
train_idx, test_idx = idx[:split], idx[split:]
X_train, X_test = X[train_idx], X[test_idx]
y_train, y_test = y[train_idx], y[test_idx]
X_train.shape, X_test.shape          # -> ((80, 3), (20, 3))
```

## 3. Scaling

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 240" role="img" aria-label="Fit on train, apply to both">
<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="40" width="160" height="60" rx="3"/><text class="vz-label" x="110" y="75" text-anchor="middle">train</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="150" width="160" height="60" rx="3"/><text class="vz-label" x="110" y="185" text-anchor="middle">test</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="290" y="40" width="170" height="60" rx="3"/><text class="vz-label" x="375" y="75" text-anchor="middle">mean, std</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="190,70 287,70" marker-end="url(#m121)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="550" y="40" width="150" height="60" rx="3"/><text class="vz-label" x="625" y="75" text-anchor="middle">train scaled</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="460,70 547,70" marker-end="url(#m121)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="550" y="150" width="150" height="60" rx="3"/><text class="vz-label" x="625" y="185" text-anchor="middle">test scaled</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="440,100 547,165" marker-end="url(#m121)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="190,180 547,180" marker-end="url(#m121)"/></g>
<g data-only="4"><path d="M226 111L254 139M254 111L226 139" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="340" y="228" text-anchor="middle">never compute them from the test set</text></g>
</svg>
<ol class="mld-captions">
<li>عندك train و test.</li>
<li>احسب المتوسط والـ std من <b>الـ train بس</b>.</li>
<li>واستخدم نفس الرقمين على الاتنين.</li>
<li>حسبتهم من الكل؟ الـ model شاف معلومة من الـ test. النتيجة هتبان أحسن من الحقيقة.</li>
</ol>
</div>

```python
import numpy as np

rng = np.random.default_rng(0)
X_train = rng.normal(50, 10, size=(80, 3))
X_test = rng.normal(50, 10, size=(20, 3))

# Standardisation (z-score): fit on TRAIN only, apply to both
mu, sigma = X_train.mean(axis=0), X_train.std(axis=0)
X_train_s = (X_train - mu) / sigma
X_test_s = (X_test - mu) / sigma
np.allclose(X_train_s.mean(axis=0), 0)     # -> True

# Min-max scaling to [0, 1]
mn, mx = X_train.min(axis=0), X_train.max(axis=0)
X_train_mm = (X_train - mn) / (mx - mn)
```

<div class="mld-quiz" data-answer="1">
<p class="q">عملت scaling على الداتا كلها وبعدين split. المشكلة؟</p>
<button>بطيء</button>
<button>data leakage</button>
<button>مفيش</button>
<p class="why">متوسط الـ test دخل في التدريب. دايماً: split ← fit على train ← transform.</p>
</div>

## 4. Encoding

```python
import numpy as np

labels = np.array([2, 0, 1, 2])
num_classes = 3
one_hot = np.eye(num_classes)[labels]         # fancy indexing trick
one_hot
# -> array([[0., 0., 1.], [1., 0., 0.], [0., 1., 0.], [0., 0., 1.]])
one_hot.argmax(axis=1)                        # -> array([2, 0, 1, 2])   back to labels

cats = np.array(["cat", "dog", "cat", "bird"])
classes, codes = np.unique(cats, return_inverse=True)
classes                                       # -> array(['bird', 'cat', 'dog'], dtype='<U4')
codes                                         # -> array([1, 2, 1, 0])
```

`np.eye(3)[labels]`: كل label بياخد الصف بتاعه من الـ identity matrix. حيلة حلوة.

## 5. Activations و losses

```python
import numpy as np

def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))

def relu(z):
    return np.maximum(z, 0)

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)        # subtract max for numerical stability
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

def mse(y_true, y_pred):
    return np.mean((y_true - y_pred) ** 2)

def binary_cross_entropy(y_true, p, eps=1e-12):
    p = np.clip(p, eps, 1 - eps)
    return -np.mean(y_true * np.log(p) + (1 - y_true) * np.log(1 - p))

def cross_entropy(y_onehot, probs, eps=1e-12):
    return -np.mean(np.sum(y_onehot * np.log(probs + eps), axis=1))

sigmoid(0.0)                                  # -> np.float64(0.5)
relu(np.array([-1.0, 2.0]))                   # -> array([0., 2.])
np.isclose(softmax(np.array([[1.0, 2.0, 3.0]])).sum(), 1.0)   # -> np.True_
mse(np.array([1.0, 2.0]), np.array([1.0, 4.0]))   # -> np.float64(2.0)
```

ليه softmax بيطرح الـ max؟ `np.exp(1000)` = inf. بعد الطرح أكبر رقم 0، والنتيجة نفسها رياضياً.

## 6. Linear regression من الصفر

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 270" role="img" aria-label="Gradient descent">
<marker id="m122" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="40,230 690,230" marker-end="url(#m122)"/></g>
<g><polyline class="vz-arrow" points="40,230 40,30" marker-end="url(#m122)"/></g>
<g><text class="vz-sub" x="680" y="250" text-anchor="end">w</text></g>
<g><text class="vz-sub" x="50" y="40" text-anchor="start">loss</text></g>
<g><polyline class="vz-arrow" points="80,50 160,130 250,185 360,205 470,185 560,130 640,50" marker-end="url(#m122)"/></g>
<g data-only="1"><rect class="vz-box vz-kernel" x="86" y="58" width="16" height="16" rx="3"/><text class="vz-label" x="94" y="71" text-anchor="middle"></text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="230" y="60" text-anchor="middle">w = 0, big loss</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="170" y="138" width="16" height="16" rx="3"/><text class="vz-label" x="178" y="151" text-anchor="middle"></text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="110" text-anchor="middle">step down the slope</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="255" y="180" width="16" height="16" rx="3"/><text class="vz-label" x="263" y="193" text-anchor="middle"></text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="150" text-anchor="middle">smaller slope, smaller step</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="352" y="197" width="16" height="16" rx="3"/><text class="vz-label" x="360" y="210" text-anchor="middle"></text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="170" text-anchor="middle">w = 3, slope is 0</text></g>
</svg>
<ol class="mld-captions">
<li>بدأنا بوزن غلط. الـ loss عالي.</li>
<li>احسب <b>الميل</b> (gradient) وامشي <b>عكسه</b>.</li>
<li>كل ما نقرب، الميل يقل فالخطوة تصغر.</li>
<li>وصلنا للقاع. دي قيمة w.</li>
</ol>
</div>

```python
import numpy as np

rng = np.random.default_rng(1)
X = rng.uniform(-1, 1, size=(200, 2))
true_w, true_b = np.array([3.0, -2.0]), 0.5
y = X @ true_w + true_b + rng.normal(0, 0.1, 200)

w = np.zeros(2); b = 0.0; lr = 0.1
for epoch in range(500):
    y_hat = X @ w + b                      # forward pass (vectorised over all samples)
    err = y_hat - y
    grad_w = 2 * X.T @ err / len(X)        # dMSE/dw
    grad_b = 2 * err.mean()                # dMSE/db
    w -= lr * grad_w
    b -= lr * grad_b

np.round(w, 1), round(float(b), 1)         # -> (array([ 3., -2.]), 0.5)
```

السطر المهم: `X.T @ err / len(X)`. ده الـ gradient لكل الأوزان مرة واحدة.

## 7. Logistic regression

```python
import numpy as np

rng = np.random.default_rng(2)
X = rng.normal(size=(300, 2))
y = (X[:, 0] - X[:, 1] > 0).astype(float)

w = np.zeros(2); b = 0.0; lr = 0.5
for _ in range(300):
    p = 1 / (1 + np.exp(-(X @ w + b)))
    w -= lr * X.T @ (p - y) / len(X)
    b -= lr * (p - y).mean()

pred = (1 / (1 + np.exp(-(X @ w + b))) > 0.5).astype(float)
accuracy = (pred == y).mean()
accuracy > 0.95                            # -> np.True_
```

نفس الـ loop، بس sigmoid على الناتج. والـ gradient نفس الشكل: `X.T @ (p - y)`.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ loss بيكبر كل epoch لحد ما بقى nan. السبب الأول؟</p>
<button>الداتا قليلة</button>
<button>الـ learning rate كبير</button>
<button>epochs كتير</button>
<p class="why">بينط من ناحية للتانية وبيبعد. قلله 10 مرات. وبعدها شوف الـ features محتاجة scaling؟</p>
</div>

## 8. Mini-batches

```python
import numpy as np

def iterate_minibatches(X, y, batch_size, rng):
    idx = rng.permutation(len(X))
    for start in range(0, len(X), batch_size):
        batch = idx[start:start + batch_size]
        yield X[batch], y[batch]

rng = np.random.default_rng(0)
X = np.arange(20).reshape(10, 2); y = np.arange(10)
sizes = [len(xb) for xb, yb in iterate_minibatches(X, y, 4, rng)]
sizes                                      # -> [4, 4, 2]
```

## 9. Metrics

```python
import numpy as np

y_true = np.array([1, 0, 1, 1, 0, 1])
y_pred = np.array([1, 0, 0, 1, 1, 1])

tp = np.sum((y_pred == 1) & (y_true == 1))   # 3
fp = np.sum((y_pred == 1) & (y_true == 0))   # 1
fn = np.sum((y_pred == 0) & (y_true == 1))   # 1
accuracy = np.mean(y_pred == y_true)
precision = tp / (tp + fp)
recall = tp / (tp + fn)
f1 = 2 * precision * recall / (precision + recall)
round(float(f1), 2)                          # -> 0.75

# Confusion matrix for k classes
k = 2
cm = np.zeros((k, k), dtype=int)
np.add.at(cm, (y_true, y_pred), 1)           # unbuffered in-place add
cm                                           # -> array([[1, 1], [1, 3]])
```

- **Precision**: من اللي قلت عليهم "أيوه"، كام صح؟
- **Recall**: من كل الـ "أيوه" الحقيقيين، لقيت كام؟

## 10. Distances و similarity

```python
import numpy as np

train = np.array([[0.0, 0.0], [1.0, 1.0], [5.0, 5.0]])
labels = np.array([0, 0, 1])
query = np.array([[0.9, 0.8], [4.0, 4.5]])

# Pairwise squared Euclidean distances via broadcasting: (2,1,2) - (1,3,2)
d2 = ((query[:, None, :] - train[None, :, :]) ** 2).sum(axis=-1)   # (2, 3)
nearest = d2.argmin(axis=1)
labels[nearest]                              # -> array([0, 1])

# Cosine similarity (embeddings / semantic search)
def cosine_sim(a, b):
    a = a / np.linalg.norm(a, axis=1, keepdims=True)
    b = b / np.linalg.norm(b, axis=1, keepdims=True)
    return a @ b.T

cosine_sim(np.array([[1.0, 0.0]]), np.array([[1.0, 0.0], [0.0, 1.0]]))   # -> array([[1., 0.]])
```

الـ cosine similarity دي هي قلب الـ [vector databases](../vector-db/04-similarity.md).

## 11. صور

```python
import numpy as np

img = np.random.default_rng(0).integers(0, 256, size=(64, 64, 3), dtype=np.uint8)

gray = img @ np.array([0.299, 0.587, 0.114])          # weighted RGB -> (64, 64)
normalized = img.astype(np.float32) / 255.0           # scale to [0, 1]
flipped = img[:, ::-1]                                # horizontal flip (augmentation)
crop = img[16:48, 16:48]                              # center crop (32, 32, 3)
batch = np.stack([img, flipped])                      # (2, 64, 64, 3)
chw = batch.transpose(0, 3, 1, 2)                     # NHWC -> NCHW for PyTorch
chw.shape                                             # -> (2, 3, 64, 64)
```

## 12. لـ PyTorch و TensorFlow

| NumPy | PyTorch | TensorFlow |
|---|---|---|
| `np.array(x)` | `torch.tensor(x)` | `tf.constant(x)` |
| `a.shape` | `t.shape` | `t.shape` |
| `a.reshape(2, -1)` | `t.reshape(2, -1)` / `view` | `tf.reshape(t, (2, -1))` |
| `a @ b` | `t @ u` | `t @ u` |
| `a.mean(axis=0)` | `t.mean(dim=0)` | `tf.reduce_mean(t, axis=0)` |
| `np.random.default_rng(0)` | `torch.manual_seed(0)` | `tf.random.set_seed(0)` |

## Exercises

??? question "1. زوّد L2 regularization على الـ linear regression."
    `grad_w = 2 * X.T @ err / len(X) + 2 * lam * w`

??? question "2. model بيقول 0 دايماً، و 95% من الداتا 0. الـ accuracy والـ recall؟"
    accuracy = **95%** و recall = **0**. علشان كده الـ accuracy لوحدها كدّابة.

## Quick recap

- [x] (samples, features).
- [x] fit على train بس.
- [x] one-hot بـ `np.eye`.
- [x] `w -= lr * X.T @ err / n`.
- [x] softmax بعد طرح الـ max.

## Resources

- [NumPy tutorials: deep learning on MNIST](https://numpy.org/numpy-tutorials/) · [كورس الـ ML هنا](../ml-course/index.md)
