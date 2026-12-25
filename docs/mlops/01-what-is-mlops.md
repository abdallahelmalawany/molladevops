---
tags:
  - MLOps
---

# What Is MLOps?

<span class="exam-tag">Zoomcamp 1.1 · 1.6</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **MLOps** = DevOps للـ ML. الهدف: model يوصل production، ويفضل **شغال صح**.
    - الـ software بيتكسر لما **الكود** يتغير. الـ model بيتكسر لما **الدنيا** تتغير، والكود زي ما هو.
    - 3 حاجات محتاجة version: **الكود · الداتا · الـ model**.
    - فوق الـ CI والـ CD فيه **CT**: continuous training.
    - المشروع معانا للآخر: توقّع **مدة مشوار تاكسي**.

## 1. المشكلة

الـ data scientist بعتلك `model.pkl` على Slack وقال "انشره". تمام. وبعد 3 شهور:

- اتدرب على أنهي داتا؟
- ليه ده مش اللي قبله؟
- لسه بيتوقع صح؟
- لو باظ، ترجع لإيه؟

لو مفيش إجابات، مفيش MLOps.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 290" role="img" aria-label="Software breaks when code changes, models break when the world changes">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="40" y="40" width="280" height="70" rx="3"/><text class="vz-label" x="180" y="71.5" text-anchor="middle">normal software</text><text class="vz-sub" x="180" y="89.5" text-anchor="middle">same code = same behaviour</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="400" y="40" width="280" height="70" rx="3"/><text class="vz-label" x="540" y="71.5" text-anchor="middle">ML model</text><text class="vz-sub" x="540" y="89.5" text-anchor="middle">code + data + model</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="400" y="160" width="280" height="60" rx="3"/><text class="vz-label" x="540" y="186.5" text-anchor="middle">June: road works</text><text class="vz-sub" x="540" y="204.5" text-anchor="middle">trips take 40% longer</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="540,160 540,113" marker-end="url(#m011)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">HTTP 200, pods healthy, and every answer is wrong</text></g>
</svg>
<ol class="mld-captions">
<li>الـ software العادي: لو محدش لمس الكود، هيشتغل بكرة زي النهارده.</li>
<li>الـ model معمول من كود <b>وداتا</b>.</li>
<li>الشوارع اتقفلت في يونيو. محدش لمس حاجة.</li>
<li>الـ dashboards كلها خضرا، والتوقعات غلط. ده اللي الـ MLOps بيحله.</li>
</ol>
</div>

## 2. ML غير software العادي في إيه؟

| | DevOps | MLOps بيزوّد |
|---|---|---|
| Version control | الكود | الداتا والـ model |
| Tests | unit و integration | جودة الداتا، وجودة الـ model |
| اللي بينزل | service | **pipeline** بتطلّع models |
| CI/CD | build و deploy | **CT**: يتدرب تاني لوحده |
| Monitoring | latency و errors | drift، ودقة التوقع |

إنت كـ DevOps عارف العمود الأول كله. الكورس ده عن العمود التاني.

## 3. دورة الحياة

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 250" role="img" aria-label="The three stages">
<marker id="m012" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="60" width="180" height="80" rx="3"/><text class="vz-label" x="130" y="96.5" text-anchor="middle">design</text><text class="vz-sub" x="130" y="114.5" text-anchor="middle">do we need ML?</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="270" y="60" width="180" height="80" rx="3"/><text class="vz-label" x="360" y="96.5" text-anchor="middle">train</text><text class="vz-sub" x="360" y="114.5" text-anchor="middle">experiments, best model</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="220,100 267,100" marker-end="url(#m012)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="500" y="60" width="180" height="80" rx="3"/><text class="vz-label" x="590" y="96.5" text-anchor="middle">operate</text><text class="vz-sub" x="590" y="114.5" text-anchor="middle">serve and monitor</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="450,100 497,100" marker-end="url(#m012)"/></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="590,140 590,205 360,205 360,143" marker-end="url(#m012)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="475" y="232" text-anchor="middle">drift: train again</text></g>
</svg>
<ol class="mld-captions">
<li><b>Design</b>: محتاجين ML أصلاً ولا <code>if</code> تكفي؟</li>
<li><b>Train</b>: جرّب، قارن، اختار.</li>
<li><b>Operate</b>: انشر وراقب.</li>
<li>الدنيا اتغيرت؟ ارجع درّب. اللفة دي لازم تبقى <b>سهلة</b>، وده كل الموضوع.</li>
</ol>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">model اتنشر من 6 شهور ومحدش لمسه. الـ CPU والـ latency تمام. مطمن؟</p>
<button>أيوه</button>
<button>لأ، لازم تقيس التوقعات نفسها</button>
<p class="why">الـ model بيرد 200 وهو غلطان. الـ infra metrics مابتشوفش ده.</p>
</div>

## 4. المشروع بتاعنا

راكب يطلب تاكسي، ونقوله: **المشوار هياخد كام دقيقة**. كل موديول بيشيل شغل يدوي:

| الموديول | المشكلة | الحل |
|---|---|---|
| Experiments | "أنهي run كان الأحسن؟" | **MLflow** |
| Pipelines | notebook بيتشغل بالإيد | **Prefect** |
| Deployment | الـ model على laptop | **FastAPI** و batch و Kubernetes |
| Monitoring | مش عارفين باظ امتى | **Prometheus** و **Evidently** |
| Engineering | كل نشر مغامرة | tests و **CI/CD** |

!!! info "الكود كله عندك"
    كل الدروس شغالة على [lab واحد](lab.md) بيشتغل على اللابتوب، من غير cloud. أغلب النتايج اللي هتشوفها طالعة من تشغيله فعلاً، واللي ماتشغّلش مكتوب جنبه.

<div class="mld-quiz" data-answer="2">
<p class="q">إيه اللي MLOps بيزوّده ومش موجود في DevOps العادي؟</p>
<button>CI</button>
<button>Monitoring</button>
<button>Continuous training</button>
<p class="why">الـ software مابيحتاجش "يتعلم تاني". الـ model بيحتاج.</p>
</div>

## Exercises

??? question "1. model بيتوقع أسعار شقق، دقته قلت بعد سنة. 3 أسباب محتملة؟"
    الأسعار نفسها زادت (concept drift)، الشركة دخلت مدينة جديدة (data drift)، أو عمود في الداتا اتغير معناه أو وحدته (data quality).

??? question "2. ليه تحفظ version الداتا مش بس الكود؟"
    نفس الكود على داتا تانية = model تاني. من غيرها مش هتعرف تعيد النتيجة.

## Quick recap

- [x] كود + داتا + model.
- [x] CI + CD + **CT**.
- [x] Design ← Train ← Operate، ولفة.
- [x] شغال ≠ صح.

## Resources

- الفيديوهات: [1.1 Introduction](https://www.youtube.com/watch?v=s0uaFZSzwfI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [1.6 Course overview](https://www.youtube.com/watch?v=teP9KWkP6SM&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [Google Cloud: MLOps, CD and automation pipelines](https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning) (أهم مقال في الموضوع)
- [ml-ops.org](https://ml-ops.org/) · كورس الـ [ML](../ml-course/index.md) هنا لو الكلام على train و validation جديد عليك
