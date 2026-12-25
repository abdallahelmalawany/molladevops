---
tags:
  - Machine learning
  - ML Course
  - Supervised learning
---

# ML vs Rules & Supervised Learning

<span class="exam-tag">Lessons 1.1 – 1.3</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **ML** = بدل ما تكتب القواعد، تدي الكمبيوتر **أمثلة** وهو يطلّع القواعد.
    - **Features** = اللي نعرفه. **Target** = اللي عايزين نتوقعه. **Model** = اللي بينهم.
    - القواعد اليدوي بتتكسر كل ما الدنيا تتغير. الـ ML **بتعيد تدريبه** على داتا جديدة.
    - Supervised = `g(X) ≈ y`، وعندك الإجابات وقت التدريب.
    - الـ target رقم؟ **regression**. فئة؟ **classification**. ترتيب؟ **ranking**.

## 1. يعني إيه Machine Learning؟ {#what-is-ml}

تاجر عربيات مستعمل بيبص على العربية ويقولك سعرها. محدش اداله معادلة. شاف **آلاف** العربيات واتعلم. الـ ML بيعمل نفس الكلام بالداتا.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="Training, then prediction">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="40" width="170" height="70" rx="3"/><text class="vz-label" x="115" y="71.5" text-anchor="middle">cars + real prices</text><text class="vz-sub" x="115" y="89.5" text-anchor="middle">data with answers</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="280" y="40" width="150" height="70" rx="3"/><text class="vz-label" x="355" y="80" text-anchor="middle">training</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="200,75 277,75" marker-end="url(#m011)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="510" y="40" width="180" height="70" rx="3"/><text class="vz-label" x="600" y="71.5" text-anchor="middle">model</text><text class="vz-sub" x="600" y="89.5" text-anchor="middle">learned patterns</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="430,75 507,75" marker-end="url(#m011)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="280" y="180" width="150" height="70" rx="3"/><text class="vz-label" x="355" y="211.5" text-anchor="middle">a new car</text><text class="vz-sub" x="355" y="229.5" text-anchor="middle">no price yet</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="430,215 590,215 590,113" marker-end="url(#m011)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="30" y="180" width="170" height="70" rx="3"/><text class="vz-label" x="115" y="211.5" text-anchor="middle">13,200 USD</text><text class="vz-sub" x="115" y="229.5" text-anchor="middle">prediction</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow-accent vz-dash" points="640,113 640,275 115,275 115,253" marker-end="url(#m011)"/></g>
</svg>
<ol class="mld-captions">
<li>عربيات و<b>أسعارها الحقيقية</b>.</li>
<li><b>Training</b>: الـ algorithm بيدوّر على العلاقة بينهم.</li>
<li>اللي اتعلمه = <b>model</b>. في الآخر مجرد أرقام محفوظة.</li>
<li>عربية جديدة، من غير سعر.</li>
<li><b>Inference</b>: الـ model يتوقع السعر.</li>
</ol>
</div>

| Term | Meaning | Car example |
|---|---|---|
| **Features** | The information we know about an object (the inputs) | year, make, mileage, engine size |
| **Target** | The thing we want to predict (the output); also called **label** | price |
| **Model** | The patterns extracted from the data; a function that turns features into a prediction | "newer + low mileage → higher price", learned as numbers |

كلمتين هتسمعهم كل يوم: **training** (داتا + إجابات ← model) و **inference** (model + داتا جديدة ← توقع). شغلتين مختلفتين، وغالباً على أجهزة مختلفة.

## 2. الطريقة القديمة: قواعد {#rules}

spam filter بـ `if`:

```python
def is_spam_rules(email):
    if email["sender"] == "promotions@online.com":
        return True
    if "tax review" in email["title"] and email["sender"].endswith("@online.com"):
        return True
    if "deposit" in email["body"]:
        return True
    return False

emails = [
    {"sender": "promotions@online.com", "title": "Big sale", "body": "50% off"},
    {"sender": "boss@company.com", "title": "Report", "body": "Please send the deposit receipt"},
    {"sender": "friend@mail.com", "title": "Hi", "body": "Lunch tomorrow?"},
]
[is_spam_rules(e) for e in emails]   # -> [True, True, False]
```

الإيميل التاني من **مديرك**، واتحسب spam علشان فيه كلمة deposit! ده **false positive**. فتزوّد استثناء. والـ spammers يغيّروا الكلام. فتزوّد قاعدة. وهكذا.

| Problem | What happens in practice |
|---|---|
| **The world changes** | Spammers change words, senders and tricks every week — every change needs a new rule and a new release |
| **Rules conflict** | Rule 17 says spam, rule 42 says not spam; the order of `if` statements silently decides |
| **Hard to maintain** | Hundreds of rules nobody fully understands; adding one breaks another |
| **Binary answers only** | A rule says yes/no — no "how sure are we?" score to tune |
| **Doesn't use all the data** | You only encode what a human noticed; subtle combinations are missed |

<div class="mld-quiz" data-answer="1">
<p class="q">إيه أكبر مشكلة في القواعد اليدوي؟</p>
<button>بطيئة</button>
<button>كل تغيير في الدنيا = كود جديد و release جديد</button>
<button>محتاجة GPU</button>
<p class="why">مشكلة **maintenance**. زي 500 قاعدة iptables محدش فاهمها.</p>
</div>

## 3. طريقة الـ ML

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Rules versus machine learning">
<marker id="m012" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-hw" x="40" y="40" width="150" height="60" rx="3"/><text class="vz-label" x="115" y="75" text-anchor="middle">data</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="40" y="150" width="150" height="60" rx="3"/><text class="vz-label" x="115" y="185" text-anchor="middle">rules you wrote</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="290" y="95" width="150" height="70" rx="3"/><text class="vz-label" x="365" y="135" text-anchor="middle">software</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="540" y="95" width="140" height="70" rx="3"/><text class="vz-label" x="610" y="135" text-anchor="middle">answers</text></g>
<g data-only="1"><polyline class="vz-arrow" points="190,70 287,115" marker-end="url(#m012)"/></g>
<g data-only="1"><polyline class="vz-arrow" points="190,180 287,145" marker-end="url(#m012)"/></g>
<g data-only="1"><polyline class="vz-arrow" points="440,130 537,130" marker-end="url(#m012)"/></g>
<g data-only="2"><rect class="vz-box vz-hw" x="40" y="40" width="150" height="60" rx="3"/><text class="vz-label" x="115" y="75" text-anchor="middle">data</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="40" y="150" width="150" height="60" rx="3"/><text class="vz-label" x="115" y="185" text-anchor="middle">answers</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="290" y="95" width="150" height="70" rx="3"/><text class="vz-label" x="365" y="135" text-anchor="middle">ML training</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="540" y="95" width="140" height="70" rx="3"/><text class="vz-label" x="610" y="126.5" text-anchor="middle">the rules</text><text class="vz-sub" x="610" y="144.5" text-anchor="middle">= the model</text></g>
<g data-only="2"><polyline class="vz-arrow" points="190,70 287,115" marker-end="url(#m012)"/></g>
<g data-only="2"><polyline class="vz-arrow" points="190,180 287,145" marker-end="url(#m012)"/></g>
<g data-only="2"><polyline class="vz-arrow" points="440,130 537,130" marker-end="url(#m012)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="245" text-anchor="middle">the arrows are swapped</text></g>
</svg>
<ol class="mld-captions">
<li><b>برمجة عادية</b>: داتا + قواعد ← إجابات.</li>
<li><b>ML</b>: داتا + إجابات ← <b>القواعد</b>.</li>
</ol>
</div>

**1. الداتا**: كل ضغطة على *Report spam* = مثال بإجابته، ببلاش.

**2. الـ features**: الـ model بيفهم أرقام بس. والحيلة: **قواعدك القديمة تبقى features**.

```python
import numpy as np

def features(email):
    return [
        int(len(email["title"]) > 10),                    # long title?
        int(len(email["body"]) > 10),                     # long body?
        int(email["sender"] == "promotions@online.com"),  # known promo sender?
        int(email["sender"].endswith("@online.com")),     # sender domain
        int("deposit" in email["body"]),                  # contains "deposit"?
    ]

features({"sender": "promotions@online.com", "title": "Big sale", "body": "50% off"})   # -> [0, 0, 1, 1, 0]
```

**3. درّب وتوقّع**:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

# each row = one email's features: [long_title, long_body, promo_sender, online_domain, has_deposit]
X = np.array([
    [1, 1, 1, 1, 0],
    [0, 1, 0, 1, 1],
    [1, 0, 1, 1, 0],
    [0, 1, 0, 1, 0],
    [1, 1, 0, 0, 1],
    [0, 1, 0, 0, 0],
    [1, 1, 0, 0, 0],
    [0, 0, 0, 0, 1],
])
y = np.array([1, 1, 1, 1, 0, 0, 0, 0])   # labels from users

model = LogisticRegression()
model.fit(X, y)                           # training

new_email = np.array([[0, 1, 0, 1, 1]])   # online.com sender, mentions deposit
p = model.predict_proba(new_email)[0, 1]  # inference: probability of spam
bool(p > 0.5)                             # -> True

boss_email = np.array([[1, 1, 0, 0, 1]])  # company sender, mentions deposit
bool(model.predict_proba(boss_email)[0, 1] > 0.5)   # -> False   no false positive this time
```

الـ model فهم إن *deposit + online.com* مشبوه، و *deposit* لوحدها (المدير) عادي. محدش كتبله ده.

وبيرجّع **احتمال** مش أيوه/لا. إنت اللي بتختار الـ **threshold**: بنك ممكن يحطه 0.8 علشان مايضيعش إيميل مهم. قرار business، من غير تدريب جديد.

| | Rule-based | Machine learning |
|---|---|---|
| Logic comes from | A developer writing `if` statements | Patterns learned from labelled data |
| Output | Yes / no | A score / probability you can threshold |
| Adapting to change | Edit code, redeploy | Collect new data, retrain, redeploy the model |
| Needs | Domain knowledge | Domain knowledge **+ data** with labels |
| Explainability | Fully transparent | Depends on the model (linear models are easy, deep nets are hard) |
| Best when | Logic is simple, stable, or legally required | Logic is fuzzy, changes often, many signals interact |

!!! tip "القواعد لسه ليها مكان"
    الأنظمة الحقيقية خليط: قواعد للحاجات اللي **لازم** تحصل (block لـ domain معروف، قانون)، و ML للجزء الرمادي. ونصيحة Google: ابدأ بقاعدة بسيطة، وروح للـ ML لما تتعقد.

<div class="mld-quiz" data-answer="1">
<p class="q">خصم 10% لأي order فوق 1000 جنيه. ML؟</p>
<button>أيوه</button>
<button>لأ، <code>if</code></button>
<p class="why">قاعدة بسيطة وثابتة ومعروفة. الـ ML هنا تعقيد من غير فايدة.</p>
</div>

## 4. Supervised learning {#supervised}

"Supervised" لأن معاك **الإجابات** وقت التدريب.

```text
g(X) ≈ y
```

- **`X`**: جدول. صف لكل عربية، وعمود لكل feature. **دايماً 2-D**.
- **`y`**: الإجابات. **1-D**.
- **`g`**: الـ model. والتدريب = تدوّر على أحسن `g`.

```python
import numpy as np

X = np.array([
    [2018, 85_000, 1.6],    # year, mileage km, engine L
    [2021, 30_000, 2.0],
    [2015, 140_000, 1.4],
])
y = np.array([9_500, 18_000, 6_000])   # prices

X.shape   # -> (3, 3)   3 cars (rows) × 3 features (columns)
y.shape   # -> (3,)     one target per car
```

!!! warning "أول error هيقابلك"
    feature واحدة؟ لسه لازم `(n, 1)`: `X.reshape(-1, 1)`.

### أنواعه {#types}

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 280" role="img" aria-label="What is the target">
<marker id="m013" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="270" y="20" width="180" height="60" rx="3"/><text class="vz-label" x="360" y="55" text-anchor="middle">what is y?</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="30" y="130" width="180" height="60" rx="3"/><text class="vz-label" x="120" y="156.5" text-anchor="middle">regression</text><text class="vz-sub" x="120" y="174.5" text-anchor="middle">a number</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="300,80 150,127" marker-end="url(#m013)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="250" text-anchor="middle">price, delivery time, CPU next hour</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="270" y="130" width="180" height="60" rx="3"/><text class="vz-label" x="360" y="156.5" text-anchor="middle">classification</text><text class="vz-sub" x="360" y="174.5" text-anchor="middle">a category</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="360,80 360,127" marker-end="url(#m013)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="250" text-anchor="middle">spam or not, cat / dog / car</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="510" y="130" width="180" height="60" rx="3"/><text class="vz-label" x="600" y="156.5" text-anchor="middle">ranking</text><text class="vz-sub" x="600" y="174.5" text-anchor="middle">an order</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="420,80 570,127" marker-end="url(#m013)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="250" text-anchor="middle">search results, recommendations</text></g>
</svg>
<ol class="mld-captions">
<li>بص على الـ <b>target</b>. هو اللي بيحدد كل حاجة.</li>
<li><b>رقم</b> ← regression.</li>
<li><b>فئة</b> ← classification. اتنين = binary، أكتر = multiclass.</li>
<li><b>ترتيب</b> ← ranking. score لكل حاجة ورتّب.</li>
</ol>
</div>

| Type | Target `y` is… | Example | Typical output |
|---|---|---|---|
| **Regression** | A number | Car price, delivery time, CPU usage next hour | `17_850.0` |
| **Classification – binary** | One of **two** classes | Spam / not spam, churn / stay, fraud / legit | probability of class 1 |
| **Classification – multiclass** | One of **many** classes | Photo is cat / dog / car; ticket goes to team A/B/C | probability per class |
| **Ranking** | An order of items | Search results, recommendations | a score per item, sorted |

Regression في 5 أسطر:

```python
import numpy as np
from sklearn.linear_model import LinearRegression

X = np.array([[1], [2], [3], [4]])      # car age in years (2-D!)
y = np.array([20_000, 17_000, 14_000, 11_000])

model = LinearRegression().fit(X, y)
round(float(model.predict([[5]])[0]))   # -> 8000   price of a 5-year-old car
round(float(model.coef_[0]))            # -> -3000  each year costs 3000
```

Multiclass (الاحتمالات مجموعها 1):

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

# features: [weight_kg, has_whiskers]
X = np.array([[4, 1], [5, 1], [30, 0], [25, 0], [1500, 0], [1200, 0]])
y = np.array(["cat", "cat", "dog", "dog", "car", "car"])

model = LogisticRegression(max_iter=1000).fit(X, y)
model.classes_.tolist()                               # -> ['car', 'cat', 'dog']
model.predict([[1300, 0]]).tolist()                   # -> ['car']
round(float(model.predict_proba([[4, 1]]).sum()), 6)  # -> 1.0
```

<div class="mld-quiz" data-answer="0">
<p class="q">كام pod هتحتاج الساعة الجاية؟</p>
<button>Regression</button>
<button>Binary classification</button>
<button>Ranking</button>
<p class="why">رقم.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">ticket يروح لأنهي فريق من 5؟</p>
<button>Regression</button>
<button>Multiclass classification</button>
<button>Binary</button>
<p class="why"></p>
</div>

### وغير الـ supervised؟

| Family | Has labels? | Example |
|---|---|---|
| **Supervised** | Yes — `X` and `y` | Spam, prices, churn (this course, most industry ML) |
| **Unsupervised** | No — only `X` | Customer segmentation (clustering), anomaly detection on metrics |
| **Reinforcement** | Reward signal from actions | Game-playing agents, robotics, LLM fine-tuning with feedback |

## 5. عين الـ MLOps {#mlops}

- الـ model **artifact** زي الـ container image: version، تخزين، promotion.
- التدريب **batch job** (ساعات و GPU). الـ inference **service** (latency و autoscaling).
- الـ features لازم تتحسب **بنفس الكود** في التدريب والـ API. فرق بسيط = **training–serving skew**: الـ model يغلط ومفيش error.
- الداتا بتقدم. راقب، وعيد التدريب. **اللفة دي هي الـ MLOps**.

## 6. أخطاء شائعة

| Mistake | Better |
|---|---|
| "ML will figure it out" with no labelled data | Supervised ML **needs labels** — plan how you get them (user feedback, logs, manual labelling) |
| Replacing a 3-line rule with a model | If a simple rule is accurate and stable, keep the rule |
| Treating a probability as a decision | Pick the threshold based on the cost of false positives vs false negatives |
| Confusing classification and regression | Look at the target: number → regression, category → classification |
| Passing a 1-D `X` | `X` is always 2-D: `X.reshape(-1, 1)` for one feature |

## Exercises

??? question "1. كارت ائتمان: عملية نصب ولا لأ؟ النوع، و 3 features."
    Binary classification. المبلغ، البلد مختلفة عن المعتاد؟، كام عملية في آخر ساعة.

??? question "2. اذكر 3 أسباب إن قواعد الـ spam صعبة الصيانة."
    الـ spammers بيغيّروا، القواعد بتتعارض، وكل تعديل release. وفوقهم: مفيش درجة ثقة.

??? question "3. ليه احتمال مش أيوه/لا؟"
    علشان توازن بين الـ false positives والـ false negatives، وتغيّر الـ threshold من غير تدريب.

??? question "4. مفيش عندك labels. تعمل إيه؟"
    زرار feedback، أو logs فيها النتيجة، أو label يدوي لعينة. من غير labels مفيش supervised.

## Quick recap

- [x] أمثلة بدل قواعد.
- [x] Features ← model ← target.
- [x] داتا ← features ← تدريب ← احتمال ← threshold.
- [x] `X` 2-D، `y` 1-D.
- [x] regression · classification · ranking.

## Resources

- الفيديوهات: [1.1](https://www.youtube.com/watch?v=z064DoidiKg&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) · [1.2](https://www.youtube.com/watch?v=CeukwyUdaz8&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) · [1.3](https://www.youtube.com/watch?v=j9kcEuGcC2Y&list=PL3MmuxUbc_hIhxl5Ji8t4O6lPAOpHaCLR) · [Module 1 notes](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/01-intro)
- Google: [Supervised learning](https://developers.google.com/machine-learning/intro-to-ml/supervised) · [ML Crash Course](https://developers.google.com/machine-learning/crash-course) · [Rules of ML](https://developers.google.com/machine-learning/guides/rules-of-ml)
- [scikit-learn: Getting started](https://scikit-learn.org/stable/getting_started.html) · كتاب [Machine Learning Bookcamp](https://www.manning.com/books/machine-learning-bookcamp) chapter 1
