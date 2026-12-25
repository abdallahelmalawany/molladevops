---
tags:
  - NumPy
  - Python for ML
---

# Random Numbers

!!! abstract "الدرس ده في 30 ثانية"
    - اعمل generator **واحد** في الأول: `rng = np.random.default_rng(42)`، وابعته لكل حاجة.
    - نفس الـ **seed** = نفس الأرقام. ضروري علشان تعيد تجربتك.
    - `rng.integers(0, 10)`: الـ 10 **مش** داخلة.
    - `X` و `y` لازم يتلخبطوا **بنفس الترتيب**.

## 1. الـ generator

```python
import numpy as np

rng = np.random.default_rng(seed=42)   # create ONE generator and pass it around

rng.random(3)                     # floats in [0.0, 1.0)
rng.random((2, 3))                # shape (2, 3)
rng.uniform(-1, 1, size=5)        # uniform in [low, high)
rng.integers(0, 10, size=5)       # ints in [0, 10)   (high excluded)
rng.integers(1, 7, size=3, endpoint=True)   # dice 1..6 inclusive
rng.normal(loc=0.0, scale=1.0, size=(2, 2)) # Gaussian
rng.standard_normal(4)
```

```python
import numpy as np

a = np.random.default_rng(7).integers(0, 100, 5)
b = np.random.default_rng(7).integers(0, 100, 5)
np.array_equal(a, b)             # -> True
```

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 220" role="img" aria-label="A seed fixes the whole sequence">
<marker id="m091" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="40" width="130" height="50" rx="3"/><text class="vz-label" x="95" y="70" text-anchor="middle">seed 7</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="210" y="48" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="238" y="70" text-anchor="middle">94</text><rect class="vz-box vz-app" x="269" y="48" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="297" y="70" text-anchor="middle">62</text><rect class="vz-box vz-app" x="328" y="48" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="356" y="70" text-anchor="middle">68</text><rect class="vz-box vz-app" x="387" y="48" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="415" y="70" text-anchor="middle">89</text><rect class="vz-box vz-app" x="446" y="48" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="474" y="70" text-anchor="middle">57</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="30" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="95" y="160" text-anchor="middle">seed 7</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="210" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="238" y="160" text-anchor="middle">94</text><rect class="vz-box vz-app" x="269" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="297" y="160" text-anchor="middle">62</text><rect class="vz-box vz-app" x="328" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="356" y="160" text-anchor="middle">68</text><rect class="vz-box vz-app" x="387" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="415" y="160" text-anchor="middle">89</text><rect class="vz-box vz-app" x="446" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="474" y="160" text-anchor="middle">57</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="115" text-anchor="middle">same, every time</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="30" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="95" y="160" text-anchor="middle">seed 8</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="210" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="238" y="160" text-anchor="middle">?</text><rect class="vz-box vz-kernel" x="269" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="297" y="160" text-anchor="middle">?</text><rect class="vz-box vz-kernel" x="328" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="356" y="160" text-anchor="middle">?</text><rect class="vz-box vz-kernel" x="387" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="415" y="160" text-anchor="middle">?</text><rect class="vz-box vz-kernel" x="446" y="138" width="56" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="474" y="160" text-anchor="middle">?</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="115" text-anchor="middle">another sequence</text></g>
</svg>
<ol class="mld-captions">
<li>الأرقام مش عشوائية فعلاً: معادلة بتبدأ من الـ <b>seed</b>.</li>
<li>نفس الـ seed عند زميلك = نفس الأرقام بالظبط.</li>
<li>seed تاني = تسلسل تاني.</li>
</ol>
</div>

## 2. القديم والجديد

`np.random.seed(42)` بتغيّر حالة **global**: أي مكتبة تانية ممكن تغيّرها من وراك.

| القديم | الجديد |
|---|---|
| `np.random.seed(0)` | `rng = np.random.default_rng(0)` |
| `np.random.rand(3)` | `rng.random(3)` |
| `np.random.randn(3)` | `rng.standard_normal(3)` |
| `np.random.randint(0, 10, 3)` | `rng.integers(0, 10, 3)` |
| `np.random.shuffle(a)` | `rng.shuffle(a)` |

## 3. توزيعات

| Method | Distribution |
|---|---|
| `rng.normal(mu, sigma, size)` | Normal / Gaussian |
| `rng.uniform(low, high, size)` | Uniform |
| `rng.binomial(n, p, size)` | Binomial (coin flips) |
| `rng.poisson(lam, size)` | Poisson (event counts) |
| `rng.exponential(scale, size)` | Exponential (waiting times) |
| `rng.beta(a, b, size)` | Beta |
| `rng.gamma(shape, scale, size)` | Gamma |
| `rng.lognormal(mean, sigma, size)` | Log-normal |
| `rng.multivariate_normal(mean, cov, size)` | Correlated Gaussians |
| `rng.dirichlet(alpha, size)` | Dirichlet |

```python
import numpy as np

rng = np.random.default_rng(0)
heights = rng.normal(170, 10, size=10_000)
round(float(heights.mean()))      # -> 170
flips = rng.binomial(1, 0.5, size=1000)     # 0/1 coin flips
clicks = rng.poisson(3, size=7)             # events per day
```

أطوال ناس؟ normal. عدد orders في الساعة؟ poisson. الوقت بين order والتاني؟ exponential. حد ضغط ولا لأ؟ binomial.

<div class="mld-quiz" data-answer="1">
<p class="q">عايز زهر: أرقام 1 لـ 6.</p>
<button><code>rng.integers(1, 6)</code></button>
<button><code>rng.integers(1, 7)</code></button>
<button><code>rng.random(6)</code></button>
<p class="why">النهاية مش داخلة. أو <code>rng.integers(1, 6, endpoint=True)</code>.</p>
</div>

## 4. عينات ولخبطة

```python
import numpy as np

rng = np.random.default_rng(1)
items = np.array(["a", "b", "c", "d"])

rng.choice(items)                          # one element
rng.choice(items, size=3, replace=False)   # sample without replacement
rng.choice(items, size=5, p=[0.7, 0.1, 0.1, 0.1])   # weighted
rng.permutation(10)                        # shuffled copy of arange(10)
a = np.arange(10); rng.shuffle(a)          # shuffle in place (first axis)
rng.permuted(np.arange(6).reshape(2, 3), axis=1)    # shuffle each row independently
```

`shuffle` بتغيّر الأصل وبترجّع `None`. و `permutation` بترجّع نسخة.

### X و y مع بعض

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 270" role="img" aria-label="Shuffle X and y with one index">
<marker id="m092" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="60" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="70" y="82" text-anchor="middle">x0</text><rect class="vz-box vz-app" x="40" y="97" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="70" y="119" text-anchor="middle">x1</text><rect class="vz-box vz-app" x="40" y="134" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="70" y="156" text-anchor="middle">x2</text><rect class="vz-box vz-app" x="40" y="171" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="70" y="193" text-anchor="middle">x3</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="120" y="60" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="145" y="82" text-anchor="middle">y0</text><rect class="vz-box vz-shell" x="120" y="97" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="145" y="119" text-anchor="middle">y1</text><rect class="vz-box vz-shell" x="120" y="134" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="145" y="156" text-anchor="middle">y2</text><rect class="vz-box vz-shell" x="120" y="171" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="145" y="193" text-anchor="middle">y3</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="280" y="60" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="82" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="280" y="97" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="119" text-anchor="middle">0</text><rect class="vz-box vz-hw" x="280" y="134" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="156" text-anchor="middle">3</text><rect class="vz-box vz-hw" x="280" y="171" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="305" y="193" text-anchor="middle">1</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="305" y="225" text-anchor="middle">idx</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="460" y="60" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="490" y="82" text-anchor="middle">x2</text><rect class="vz-box vz-app" x="460" y="97" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="490" y="119" text-anchor="middle">x0</text><rect class="vz-box vz-app" x="460" y="134" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="490" y="156" text-anchor="middle">x3</text><rect class="vz-box vz-app" x="460" y="171" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="490" y="193" text-anchor="middle">x1</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="540" y="60" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="82" text-anchor="middle">y2</text><rect class="vz-box vz-shell" x="540" y="97" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="119" text-anchor="middle">y0</text><rect class="vz-box vz-shell" x="540" y="134" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="156" text-anchor="middle">y3</text><rect class="vz-box vz-shell" x="540" y="171" width="50" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="565" y="193" text-anchor="middle">y1</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="520" y="235" text-anchor="middle">pairs stay together</text></g>
</svg>
<ol class="mld-captions">
<li>كل x ليها y.</li>
<li>اعمل ترتيب عشوائي <b>واحد</b>.</li>
<li>طبّقه على الاتنين. لو لخبطت كل واحد لوحده، الـ labels بقت غلط ومفيش error.</li>
</ol>
</div>

```python
import numpy as np

rng = np.random.default_rng(42)
X = np.arange(10).reshape(5, 2)
y = np.array([0, 1, 0, 1, 1])

idx = rng.permutation(len(X))
X_shuf, y_shuf = X[idx], y[idx]            # same order for both
```

## 5. تجارب تتعاد

```python
import numpy as np

SEED = 2026
rng = np.random.default_rng(SEED)

# Independent streams for parallel workers
child_seeds = np.random.SeedSequence(SEED).spawn(4)
streams = [np.random.default_rng(s) for s in child_seeds]
```

عندك workers بالتوازي؟ `spawn` بيدي كل واحد stream مستقل. ماتديهمش نفس الـ seed! وفي الـ ML كمان: `torch.manual_seed`، وسجّل versions المكتبات.

```python
import numpy as np

rng = np.random.Generator(np.random.Philox(seed=1))
```

## Exercises

??? question "1. اسحب 3 فايزين من 100 مشترك من غير تكرار."
    `rng.choice(100, size=3, replace=False)`

??? question "2. 80/20 split."
    ```python
    import numpy as np
    rng = np.random.default_rng(0)
    idx = rng.permutation(50)
    train, test = idx[:40], idx[40:]
    len(train), len(test), len(np.intersect1d(train, test))   # -> (40, 10, 0)
    ```

## Quick recap

- [x] `default_rng(seed)` واحد.
- [x] `integers` من غير النهاية.
- [x] permutation واحد لـ X و y.
- [x] `spawn` للتوازي.

## Resources

- [Random sampling](https://numpy.org/doc/stable/reference/random/index.html)
