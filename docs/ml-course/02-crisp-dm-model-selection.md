---
tags:
  - Machine learning
  - ML Course
  - Model selection
---

# CRISP-DM & Model Selection

<span class="exam-tag">Lessons 1.4 – 1.5</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **CRISP-DM** = 6 خطوات لأي مشروع ML، وهي **لفة** مش سلم.
    - أول خطوة: هدف **بيتقاس**. "نقلل الـ spam" لأ. "نقلل الشكاوي 50%" أيوه.
    - قسّم الداتا: **Train** يتعلم · **Validation** تختار · **Test** مرة واحدة في الآخر.
    - جربت 100 model؟ واحد فيهم هيطلع حلو **بالحظ**. الـ test بيكشفه.

## 1. ليه محتاج process؟

الـ `model.fit()` حوالي **10–20%** من المشروع. الباقي: تفهم المشكلة، تجيب الداتا وتنضفها، وتشغّله. من غير process ناس كتير بتعمل model ممتاز بيحل مشكلة غلط.

## 2. CRISP-DM {#crisp-dm}

من أواخر التسعينات، ولسه الأشهر.

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 330" role="img" aria-label="The CRISP-DM loop">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="40" y="40" width="180" height="70" rx="3"/><text class="vz-label" x="130" y="71.5" text-anchor="middle">1 business</text><text class="vz-sub" x="130" y="89.5" text-anchor="middle">goal you can measure</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="270" y="40" width="180" height="70" rx="3"/><text class="vz-label" x="360" y="71.5" text-anchor="middle">2 data</text><text class="vz-sub" x="360" y="89.5" text-anchor="middle">do we have it?</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="220,65 267,65" marker-end="url(#m021)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="270,90 223,90" marker-end="url(#m021)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="500" y="40" width="180" height="70" rx="3"/><text class="vz-label" x="590" y="71.5" text-anchor="middle">3 preparation</text><text class="vz-sub" x="590" y="89.5" text-anchor="middle">X and y</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="450,75 497,75" marker-end="url(#m021)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="500" y="200" width="180" height="70" rx="3"/><text class="vz-label" x="590" y="231.5" text-anchor="middle">4 modeling</text><text class="vz-sub" x="590" y="249.5" text-anchor="middle">try several</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="575,110 575,197" marker-end="url(#m021)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="610,200 610,113" marker-end="url(#m021)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="270" y="200" width="180" height="70" rx="3"/><text class="vz-label" x="360" y="231.5" text-anchor="middle">5 evaluation</text><text class="vz-sub" x="360" y="249.5" text-anchor="middle">goal reached?</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="500,235 453,235" marker-end="url(#m021)"/></g>
<g data-step="6" class="keep"><rect class="vz-box vz-app" x="40" y="200" width="180" height="70" rx="3"/><text class="vz-label" x="130" y="231.5" text-anchor="middle">6 deployment</text><text class="vz-sub" x="130" y="249.5" text-anchor="middle">real users</text></g>
<g data-step="6" class="keep"><polyline class="vz-arrow" points="270,235 223,235" marker-end="url(#m021)"/></g>
<g data-only="7"><polyline class="vz-arrow-accent vz-dash" points="130,200 130,113" marker-end="url(#m021)"/></g>
<g data-only="7"><polyline class="vz-arrow-accent vz-dash" points="330,200 330,155 160,155 160,113" marker-end="url(#m021)"/></g>
<g data-only="7"><text class="vz-label" style="fill:var(--vz-accent)" x="410" y="310" text-anchor="middle">and around again</text></g>
</svg>
<ol class="mld-captions">
<li><b>Business</b>: المشكلة إيه؟ وهنعرف إننا نجحنا إزاي؟</li>
<li><b>Data understanding</b>: الداتا موجودة؟ موثوقة؟ كفاية؟ (وممكن ترجّعك للأولى.)</li>
<li><b>Preparation</b>: نضّف وطلّع X و y. <b>أكبر جزء في الشغل</b>.</li>
<li><b>Modeling</b>: جرّب كذا واحد. محتاج features أحسن؟ ارجع خطوة.</li>
<li><b>Evaluation</b>: وصلنا للهدف بتاع خطوة 1؟</li>
<li><b>Deployment</b>: لشوية مستخدمين الأول، وبعدين الكل.</li>
<li>ومن الأول. داتا جديدة ومشاكل جديدة.</li>
</ol>
</div>

### على مثال الـ spam

| الخطوة | نسأل إيه |
|---|---|
| 1. Business | كام في المية بيشتكوا؟ محتاجين ML أصلاً؟ الهدف: **الشكاوي تقل 50%** |
| 2. Data | بنسجل زرار *Report spam*؟ الناس بتدوسه غلط؟ عندنا كام مثال؟ |
| 3. Preparation | نشيل المكرر، pipeline من raw لـ features |
| 4. Modeling | logistic regression، tree، boosting… ونقارن بعدل |
| 5. Evaluation | الشكاوي **فعلاً** قلت؟ |
| 6. Deployment | canary / A/B، وبعدين monitoring و logging |

!!! note "زي الـ SLO"
    هدف بيتقاس قبل ما تبني. من غيره مش هتعرف تقول المشروع نجح.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ model accuracy 95%، بس الشكاوي زي ما هي. نجحنا؟</p>
<button>أيوه</button>
<button>لأ</button>
<p class="why">الـ evaluation بتقيس **هدف الـ business**. ممكن بيمسك spam محدش كان بيشتكي منه.</p>
</div>

نصيحة الكورس: **ابدأ بسيط، انزل production، واتعلم.** model بسيط شغال أحسن من واحد مثالي في notebook.

### فين الـ MLOps؟

الخطوات 3 ← 6 لما تبقى **أوتوماتيك**:

| CRISP-DM step | MLOps / DevOps equivalent |
|---|---|
| Business understanding | Requirements, SLOs |
| Data understanding / preparation | Data pipelines, data validation, feature store |
| Modeling | Experiment tracking (MLflow), training pipelines |
| Evaluation | Offline metrics + online A/B tests |
| Deployment | Model serving, CI/CD for models, canary releases, monitoring & drift detection |

**CRISP-ML(Q)** (2021) زوّدت مرحلة monitoring صريحة.

## 3. إزاي تختار أحسن model؟ {#model-selection}

غلطة البداية: "ده جايب 99% على الداتا اللي اتدرب عليها". طبعاً! **حفظها**. زي طالب شاف الامتحان قبلها.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 290" role="img" aria-label="Train, validation and test">
<marker id="m022" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="40" width="400" height="60" rx="3"/><text class="vz-label" x="230" y="66.5" text-anchor="middle">train 60%</text><text class="vz-sub" x="230" y="84.5" text-anchor="middle">learn</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="436" y="40" width="128" height="60" rx="3"/><text class="vz-label" x="500" y="66.5" text-anchor="middle">val 20%</text><text class="vz-sub" x="500" y="84.5" text-anchor="middle">choose</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="570" y="40" width="128" height="60" rx="3"/><text class="vz-label" x="634" y="66.5" text-anchor="middle">test 20%</text><text class="vz-sub" x="634" y="84.5" text-anchor="middle">once</text></g>
<g data-only="4"><rect class="vz-box vz-hw" x="100" y="150" width="120" height="50" rx="3"/><text class="vz-label" x="160" y="180" text-anchor="middle">model A</text></g>
<g data-only="4"><rect class="vz-box vz-hw" x="240" y="150" width="120" height="50" rx="3"/><text class="vz-label" x="300" y="180" text-anchor="middle">model B</text></g>
<g data-only="4"><rect class="vz-box vz-hw" x="380" y="150" width="120" height="50" rx="3"/><text class="vz-label" x="440" y="180" text-anchor="middle">model C</text></g>
<g data-only="4"><polyline class="vz-arrow" points="160,100 160,147" marker-end="url(#m022)"/></g>
<g data-only="4"><polyline class="vz-arrow" points="300,100 300,147" marker-end="url(#m022)"/></g>
<g data-only="4"><polyline class="vz-arrow" points="400,100 430,147" marker-end="url(#m022)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="240" text-anchor="middle">all trained on train</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="100" y="150" width="120" height="50" rx="3"/><text class="vz-label" x="160" y="171.5" text-anchor="middle">model A</text><text class="vz-sub" x="160" y="189.5" text-anchor="middle">val 0.81</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="240" y="150" width="120" height="50" rx="3"/><text class="vz-label" x="300" y="171.5" text-anchor="middle">model B</text><text class="vz-sub" x="300" y="189.5" text-anchor="middle">val 0.90</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="380" y="150" width="120" height="50" rx="3"/><text class="vz-label" x="440" y="171.5" text-anchor="middle">model C</text><text class="vz-sub" x="440" y="189.5" text-anchor="middle">val 0.95</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="300" y="240" text-anchor="middle">the best on validation wins</text></g>
<g data-only="6"><polyline class="vz-arrow" points="500,175 634,175 634,103" marker-end="url(#m022)"/></g>
<g data-only="6"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="260" text-anchor="middle">test 0.92: close to 0.95, trust it</text></g>
</svg>
<ol class="mld-captions">
<li><b>Train</b>: المذاكرة.</li>
<li><b>Validation</b>: امتحان تجريبي تقارن بيه.</li>
<li><b>Test</b>: الامتحان النهائي. <b>مقفول</b>.</li>
<li>درّب كل الـ models على الـ train.</li>
<li>قارنهم على الـ validation.</li>
<li>الكسبان بس يتجرب على الـ test، <b>مرة واحدة</b>.</li>
</ol>
</div>

| Split | Used for | Rule |
|---|---|---|
| **Training** | Fitting the model (`fit`) | The model sees it |
| **Validation** | Comparing models / settings and choosing the best | The model never trains on it |
| **Test** | One final, honest estimate of performance | Look at it **once**, at the very end |

### ليه test و validation الاتنين؟

ارمي 100 عملة 7 مرات. غالباً واحدة هتجيب 7 صور. عملة سحرية؟ لأ، حظ. ده اسمه **multiple comparisons problem**.

100 "model" بيخمنوا عشوائي:

```python
import numpy as np

rng = np.random.default_rng(0)
y_val = rng.integers(0, 2, 200)      # true labels, validation set
y_test = rng.integers(0, 2, 200)     # true labels, test set

val_acc, test_acc = [], []
for _ in range(100):                 # 100 random-guess "models"
    val_acc.append((rng.integers(0, 2, 200) == y_val).mean())
    test_acc.append((rng.integers(0, 2, 200) == y_test).mean())

best = int(np.argmax(val_acc))
round(float(val_acc[best]), 3)       # -> 0.58    "best model" on validation… pure luck
round(float(test_acc[best]), 3)      # -> 0.495   on unseen test data: back to a coin flip
```

أحسن واحد 58% على الـ validation، ورجع لـ 49.5% على الـ test.

<div class="mld-quiz" data-answer="1">
<p class="q">استخدمت الـ test علشان تختار بين 20 model. إيه اللي حصل؟</p>
<button>عادي</button>
<button>الـ test بقى validation، ومابقاش عندك تقييم محايد</button>
<button>الـ model هيتحسن</button>
<p class="why">أي قرار مبني على الـ test بيحرقه.</p>
</div>

### الكود

```python
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

X, y = make_classification(n_samples=1000, n_features=10, n_informative=5, random_state=42)

# 1. split: 20% test, then 25% of the remaining 80% = 20% validation
X_full_train, X_test, y_full_train, y_test = train_test_split(X, y, test_size=0.2, random_state=1)
X_train, X_val, y_train, y_val = train_test_split(X_full_train, y_full_train, test_size=0.25, random_state=1)
(len(X_train), len(X_val), len(X_test))   # -> (600, 200, 200)

# 2-4. train each candidate on train, score on validation
candidates = {
    "logistic_regression": LogisticRegression(),
    "decision_tree": DecisionTreeClassifier(random_state=1),
    "random_forest": RandomForestClassifier(n_estimators=100, random_state=1),
}
val_scores = {}
for name, model in candidates.items():
    model.fit(X_train, y_train)
    val_scores[name] = round(model.score(X_val, y_val), 3)   # accuracy
val_scores   # -> {'logistic_regression': 0.81, 'decision_tree': 0.895, 'random_forest': 0.95}

# 5. select
best_name = max(val_scores, key=val_scores.get)
best_name    # -> 'random_forest'

# 6. test once
round(candidates[best_name].score(X_test, y_test), 3)   # -> 0.92   close to 0.95 → we trust it
```

??? info "اختياري: درّب الكسبان على train + validation"
    داتا أكتر غالباً أحسن:

    ```python
    from sklearn.datasets import make_classification
    from sklearn.model_selection import train_test_split
    from sklearn.ensemble import RandomForestClassifier

    X, y = make_classification(n_samples=1000, n_features=10, n_informative=5, random_state=42)
    X_full_train, X_test, y_full_train, y_test = train_test_split(X, y, test_size=0.2, random_state=1)

    final = RandomForestClassifier(n_estimators=100, random_state=1).fit(X_full_train, y_full_train)
    round(final.score(X_test, y_test), 3)   # -> 0.93
    ```

### النتايج مش منطقية؟

| Symptom | Likely cause | What to do |
|---|---|---|
| Test ≪ validation | You tuned too much on validation (lucky winner), or leakage | Use fewer comparisons, cross-validation, check for leakage |
| Training ≫ validation | **Overfitting** — model memorised training data | Simpler model, more data, regularisation |
| All scores low | Weak features or wrong problem framing | Back to **data preparation** / business understanding |

<div class="mld-quiz" data-answer="0">
<p class="q">Train 0.99 و validation 0.72.</p>
<button>Overfitting: حفظ</button>
<button>Underfitting</button>
<button>ممتاز</button>
<p class="why">model أبسط، داتا أكتر، أو regularization.</p>
</div>

داتا قليلة؟ **K-fold cross-validation**: كل جزء ياخد دوره في الـ validation، وخد المتوسط.

## 4. عين الـ MLOps {#mlops}

- ثبّت `random_state`. زي تثبيت الـ image tag.
- سجّل كل تجربة (**MLflow**): model، parameters، version الداتا، score.
- داتا فيها وقت؟ **split بالوقت**. عشوائي = بتشوف المستقبل.
- الـ offline score مش النتيجة. لسه فيه canary و A/B.

## 5. أخطاء شائعة

| Mistake | Better |
|---|---|
| Jumping straight to modeling | Start at **business understanding**: goal + metric first |
| "Reduce spam" as a goal | Make it measurable: "−50 % spam complaints in 3 months" |
| Evaluating on the training data | Always score on data the model has **not** seen |
| Choosing models by test score | Choose on **validation**, confirm on **test** once |
| Preprocessing (e.g. scaling, filling NaNs) using statistics from **all** data before splitting | Split first; compute statistics on the training part only (avoid **data leakage**) |
| Random split on time-series data | Split by time |
| Treating CRISP-DM as a one-way waterfall | Loop back whenever you learn something new |

## Exercises

??? question "1. رتّب: evaluation, data preparation, business, deployment, modeling, data understanding."
    Business ← data understanding ← preparation ← modeling ← evaluation ← deployment.

??? question "2. حوّل 'نحسّن خدمة العملاء' لهدف بيتقاس."
    "نقلل متوسط وقت أول رد من 4 ساعات لساعة خلال 3 شهور".

??? question "3. Validation 0.95 و test 0.70. تعمل إيه؟"
    حظ، أو leakage، أو الـ splits مختلفين. دوّر قبل أي deploy، وماتجربش model تاني على نفس الـ test.

??? question "4. توقع مبيعات بكرة، وعملت split عشوائي والنتيجة ممتازة."
    الـ model شاف أيام بعد اللي بيتوقعه. قسّم بالوقت.

## Quick recap

- [x] 6 خطوات، ولفة.
- [x] هدف بيتقاس.
- [x] train 60 / val 20 / test 20.
- [x] اختار بـ val، واتأكد بـ test مرة.

## Resources

- الفيديوهات: [1.4](https://www.youtube.com/watch?v=dCa3JvmJbr0&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) · [1.5](https://www.youtube.com/watch?v=OH_R0Sl9neM&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR)
- [IBM: CRISP-DM Guide](https://www.ibm.com/docs/en/SS3RA7_18.6.0/pdf/ModelerCRISPDM.pdf) · [CRISP-ML(Q) paper](https://arxiv.org/abs/2003.05155)
- [Google: Dividing datasets](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) · [scikit-learn: Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html)
