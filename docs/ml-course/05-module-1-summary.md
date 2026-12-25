---
tags:
  - Machine learning
  - ML Course
  - Cheat sheet
---

# Module 1 Summary & Self-Check

<span class="exam-tag">Lesson 1.10</span>

!!! abstract "الموديول كله في 5 أسطر"
    - Model = patterns من داتا: features ← توقع.
    - `g(X) ≈ y`، ونوع الـ target بيحدد المشكلة.
    - CRISP-DM لفة، وأولها هدف بيتقاس.
    - train يتعلم، validation تختار، test مرة.
    - التوقع = `w0 + X @ w`.

## صفحة واحدة للمراجعة

| الدرس | الفكرة | افتكر | |
|---|---|---|---|
| 1.1 | ML إيه | أمثلة بدل قواعد | [راجع](01-ml-vs-rules-supervised.md#what-is-ml) |
| 1.2 | ML ضد rules | الدنيا بتتغير ← retrain | [راجع](01-ml-vs-rules-supervised.md#rules) |
| 1.3 | Supervised | regression / classification / ranking | [راجع](01-ml-vs-rules-supervised.md#supervised) |
| 1.4 | CRISP-DM | 6 خطوات ولفة | [راجع](02-crisp-dm-model-selection.md#crisp-dm) |
| 1.5 | Model selection | train / val / test | [راجع](02-crisp-dm-model-selection.md#model-selection) |
| 1.6 | Environment | versions مثبتة | [راجع](03-environment-numpy-linear-algebra.md#environment) |
| 1.7 | NumPy | `X.shape == (n, d)` | [راجع](03-environment-numpy-linear-algebra.md#numpy) |
| 1.8 | Linear algebra | `X @ w` | [راجع](03-environment-numpy-linear-algebra.md#3-linear-algebra-refresher-18) |
| 1.9 | pandas | نضّف ← افهم ← X, y | [راجع](04-pandas-car-price.md) |

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 250" role="img" aria-label="The whole workflow">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="20" y="60" width="100" height="70" rx="3"/><text class="vz-label" x="70" y="91.5" text-anchor="middle">goal</text><text class="vz-sub" x="70" y="109.5" text-anchor="middle">measurable</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="145" y="60" width="100" height="70" rx="3"/><text class="vz-label" x="195" y="91.5" text-anchor="middle">data</text><text class="vz-sub" x="195" y="109.5" text-anchor="middle">pandas</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="120,95 142,95" marker-end="url(#m051)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="270" y="60" width="100" height="70" rx="3"/><text class="vz-label" x="320" y="91.5" text-anchor="middle">X, y</text><text class="vz-sub" x="320" y="109.5" text-anchor="middle">NumPy</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="245,95 267,95" marker-end="url(#m051)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="395" y="60" width="100" height="70" rx="3"/><text class="vz-label" x="445" y="91.5" text-anchor="middle">split</text><text class="vz-sub" x="445" y="109.5" text-anchor="middle">60/20/20</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="370,95 392,95" marker-end="url(#m051)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="520" y="60" width="80" height="70" rx="3"/><text class="vz-label" x="560" y="100" text-anchor="middle">train</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="495,95 517,95" marker-end="url(#m051)"/></g>
<g data-step="6" class="keep"><rect class="vz-box vz-app" x="625" y="60" width="80" height="70" rx="3"/><text class="vz-label" x="665" y="100" text-anchor="middle">deploy</text></g>
<g data-step="6" class="keep"><polyline class="vz-arrow" points="600,95 622,95" marker-end="url(#m051)"/></g>
<g data-only="7"><polyline class="vz-arrow-accent vz-dash" points="665,130 665,190 195,190 195,133" marker-end="url(#m051)"/></g>
<g data-only="7"><text class="vz-label" style="fill:var(--vz-accent)" x="430" y="220" text-anchor="middle">new data: go again</text></g>
</svg>
<ol class="mld-captions">
<li>هدف بيتقاس.</li>
<li>داتا نضيفة.</li>
<li>X و y.</li>
<li>قسّم.</li>
<li>درّب، اختار على validation، اتأكد على test.</li>
<li>انشر وراقب.</li>
<li>داتا جديدة ← لفة جديدة. ده الـ MLOps.</li>
</ol>
</div>

## اختبر نفسك

<div class="mld-quiz" data-answer="1">
<p class="q">بنك عايز يعرف العملية نصب ولا لأ، وعنده عمليات قديمة معروف نتيجتها.</p>
<button>Unsupervised</button>
<button>Supervised، binary classification</button>
<button>Regression</button>
<p class="why"></p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">عدد الـ pods الساعة الجاية؟</p>
<button>Regression</button>
<button>Multiclass</button>
<button>Ranking</button>
<p class="why"></p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">أنهي خطوة في CRISP-DM بتقرر المشروع نجح، وعلى أساس إيه؟</p>
<button>Modeling، على الـ accuracy</button>
<button>Evaluation، على هدف الـ business</button>
<button>Deployment، على الـ uptime</button>
<p class="why"></p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">ليه محتاج test مع وجود validation؟</p>
<button>علشان داتا أكتر</button>
<button>لأنك اخترت الكسبان بالـ validation، وممكن يكون محظوظ</button>
<button>علشان الـ training أسرع</button>
<p class="why"></p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q"><code>X</code> شكلها (500, 3) و <code>w</code> شكلها (3,). <code>X @ w</code>؟</p>
<button>(3,)</button>
<button>(500,)</button>
<button>error</button>
<p class="why"></p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">[1, 0, 2] · [3, 5, 4]؟</p>
<button>12</button>
<button>11</button>
<button>60</button>
<p class="why">3 + 0 + 8.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">الأعمدة النصية في pandas 3؟</p>
<button><code>df.dtypes == "object"</code></button>
<button><code>df.select_dtypes("str")</code></button>
<button><code>df.text</code></button>
<p class="why"></p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">امتى تفضل على <code>if</code>؟</p>
<button>المنطق بسيط وثابت، أو لازم يتفسر 100%</button>
<button>الداتا كتير</button>
<button>المشكلة بتتغير كل أسبوع</button>
<p class="why"></p>
</div>

8 من 8؟ كمّل. أقل من 6؟ ارجع للصفحة من الجدول فوق.

## Homework الكورس

كل دفعة ليها homework (أسئلة NumPy و pandas). اعمله، أحسن اختبار: [cohorts](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/cohorts) · [صفحة الكورس](https://datatalks.club/courses/ml-zoomcamp/) · [FAQ](https://datatalks.club/faq/machine-learning-zoomcamp.html).

!!! tip "Learning in public"
    اكتب post صغير عن اللي اتعلمته. الموقع ده نفسه portfolio.

## Resources

- [Module 1 notes](https://github.com/DataTalksClub/machine-learning-zoomcamp/tree/master/01-intro) · [Google ML Glossary](https://developers.google.com/machine-learning/glossary/fundamentals) (تعرف كل كلمة فيه؟)
