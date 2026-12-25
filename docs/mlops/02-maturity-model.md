---
tags:
  - MLOps
---

# Maturity Model

<span class="exam-tag">Zoomcamp 1.7</span>

!!! abstract "الدرس ده في 30 ثانية"
    - 5 مستويات، من **0** (notebook بالإيد) لـ **4** (كله أوتوماتيك).
    - **مش لازم توصل 4.** اختار على قد المشكلة.
    - أغلب الفرق محتاجة **2** وجزء من **3**. وده هدف الكورس.
    - اطلع درجة درجة. اللي ينط من 0 لـ 4 بيقع.

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 320" role="img" aria-label="Five levels of MLOps maturity">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="30" y="240" width="125" height="50" rx="3"/><text class="vz-label" x="92.5" y="261.5" text-anchor="middle">0</text><text class="vz-sub" x="92.5" y="279.5" text-anchor="middle">notebook</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="165" y="190" width="125" height="50" rx="3"/><text class="vz-label" x="227.5" y="211.5" text-anchor="middle">1</text><text class="vz-sub" x="227.5" y="229.5" text-anchor="middle">DevOps only</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="300" y="140" width="125" height="50" rx="3"/><text class="vz-label" x="362.5" y="161.5" text-anchor="middle">2</text><text class="vz-sub" x="362.5" y="179.5" text-anchor="middle">auto training</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="435" y="90" width="125" height="50" rx="3"/><text class="vz-label" x="497.5" y="111.5" text-anchor="middle">3</text><text class="vz-sub" x="497.5" y="129.5" text-anchor="middle">auto deployment</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="570" y="40" width="125" height="50" rx="3"/><text class="vz-label" x="632.5" y="61.5" text-anchor="middle">4</text><text class="vz-sub" x="632.5" y="79.5" text-anchor="middle">auto everything</text></g>
<g data-only="6"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="312" text-anchor="middle">most teams need 2, plus parts of 3</text></g>
</svg>
<ol class="mld-captions">
<li><b>0</b>: كله بالإيد. تمام لـ proof of concept.</li>
<li><b>1</b>: الـ service عليها CI/CD، بس الـ model نفسه جاي من notebook.</li>
<li><b>2</b>: أمر واحد بيدرّب، والتجارب متسجلة.</li>
<li><b>3</b>: الـ model الجديد بينزل أوتوماتيك، بـ A/B أو canary.</li>
<li><b>4</b>: الـ monitoring يلاقي drift ← يدرّب ← يقيّم ← ينشر.</li>
<li>الدرجة اللي بعدها بتكلف. اطلعها لما تحتاجها.</li>
</ol>
</div>

## إنت فين؟

| المستوى | علاماته | الخطوة الجاية |
|---|---|---|
| **0. No MLOps** | "شغّل الخلايا بالترتيب ده" | حوّل الـ notebook لـ script |
| **1. DevOps, no MLOps** | tests و CI للـ API، بس محدش يعرف الـ model اتدرب إزاي | experiment tracking و registry |
| **2. Automated training** | `python train.py --month 2026-03`، وكل run متسجل. النشر بالإيد | انشر من الـ registry بـ CI/CD |
| **3. Automated deployment** | model جديد بينزل على 10% الأول. وتقدر ترجع من توقع للداتا | اربط الـ monitoring بالتدريب |
| **4. Full automation** | الـ drift بيشغّل التدريب لوحده | حافظ عليه، وراجع القرارات |

دي مستويات Microsoft. Google بتقسمها **3** بس: 0 (يدوي)، 1 (الـ pipeline أوتوماتيك = CT)، 2 (CI/CD للـ pipeline نفسها).

<div class="mld-quiz" data-answer="1">
<p class="q">startup عندها model واحد بيتدرب كل 6 شهور. توصي بإيه؟</p>
<button>Level 4 مع Kubeflow</button>
<button>Level 1–2: script، tracking، و CI</button>
<button>Level 0 كفاية</button>
<p class="why">بنية Level 4 هتاخد شهور علشان توفر يومين في السنة.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">بنك، model بيقرر القروض. حتى لو كله أوتوماتيك، تسيب إيه بالإيد؟</p>
<button>التدريب</button>
<button>الموافقة الأخيرة قبل النشر</button>
<button>الـ monitoring</button>
<p class="why">قرار عالي المخاطر ومحتاج حد مسؤول. زي manual approval في الـ pipeline.</p>
</div>

## Exercises

??? question "1. الفريق بتاعك فين في الجدول؟"
    جاوب بصراحة على 3: أقدر أعيد آخر model؟ أعرف مين في الـ production؟ هعرف لو باظ؟ أول "لأ" هي خطوتك الجاية.

??? question "2. فريق عنده CI/CD ممتاز، بس 'مش فاكرين الـ model اتدرب إزاي'."
    Level 1. ابدأ بـ MLflow.

## Quick recap

- [x] 0 يدوي · 1 DevOps · 2 تدريب · 3 نشر · 4 الكل.
- [x] المستوى على قد المخاطر وعدد الـ models.
- [x] درجة درجة.

## Resources

- الفيديو: [1.7 Maturity model](https://www.youtube.com/watch?v=XwTH8BDGzYk&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [Microsoft: MLOps maturity model](https://learn.microsoft.com/azure/architecture/ai-ml/guide/mlops-maturity-model) · [Google Cloud: MLOps levels](https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)
