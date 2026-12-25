---
tags:
  - MLOps
---

# Three Ways to Deploy

<span class="exam-tag">Zoomcamp 4.1</span>

!!! abstract "الدرس ده في 30 ثانية"
    - السؤال الوحيد: **التوقع محتاجينه امتى؟**
    - بعد ساعات ← **batch**. دلوقتي ← **online**. مع كل event ← **streaming**.
    - ابدأ بـ **batch** لو ينفع. أسهل وأرخص بكتير.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 300" role="img" aria-label="Batch, online and streaming">
<marker id="m091" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><text class="vz-sub" x="90" y="40" text-anchor="middle">batch</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="50" width="120" height="50" rx="3"/><text class="vz-label" x="90" y="80" text-anchor="middle">all rides</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="300" y="50" width="130" height="50" rx="3"/><text class="vz-label" x="365" y="80" text-anchor="middle">model</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="570" y="50" width="120" height="50" rx="3"/><text class="vz-label" x="630" y="80" text-anchor="middle">table</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="150,75 297,75" marker-end="url(#m091)"/></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="430,75 567,75" marker-end="url(#m091)"/></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="285" text-anchor="middle">every night, everything at once</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="90" y="130" text-anchor="middle">online</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="30" y="140" width="120" height="50" rx="3"/><text class="vz-label" x="90" y="170" text-anchor="middle">one app</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="300" y="140" width="130" height="50" rx="3"/><text class="vz-label" x="365" y="170" text-anchor="middle">model API</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="150,155 297,155" marker-end="url(#m091)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="297,177 153,177" marker-end="url(#m091)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="285" text-anchor="middle">ask, wait, get an answer</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="90" y="220" text-anchor="middle">streaming</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="30" y="230" width="120" height="40" rx="3"/><text class="vz-label" x="90" y="255" text-anchor="middle">events</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="300" y="230" width="130" height="40" rx="3"/><text class="vz-label" x="365" y="255" text-anchor="middle">consumer</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="570" y="230" width="120" height="40" rx="3"/><text class="vz-label" x="630" y="255" text-anchor="middle">events</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="150,250 297,250" marker-end="url(#m091)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="430,250 567,250" marker-end="url(#m091)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="140" text-anchor="middle">nobody waits</text></g>
</svg>
<ol class="mld-captions">
<li><b>Batch</b>: كل ليلة، احسب للكل وحط في جدول.</li>
<li><b>Online</b>: التطبيق يسأل ويستنى الرد في milliseconds.</li>
<li><b>Streaming</b>: event يوصل، الـ consumer يحسب، ويبعت event تاني. محدش واقف مستني.</li>
</ol>
</div>

## المقارنة

| | Batch | Online | Streaming |
|---|---|---|---|
| مثال | مين هيلغي اشتراكه الشهر ده؟ | مدة المشوار قبل ما يحجز | كشف نصب على كل عملية |
| Latency | ساعات | < 100ms | ثواني |
| بيشتغل | شوية ويقفل | 24/7 | 24/7 |
| لو وقع | عيده الصبح | المستخدم شايف error | الـ events بتتراكم |
| الأدوات | CronJob, Airflow, Spark | FastAPI, KServe | Kafka, Kinesis + Lambda, Flink |
| الصعوبة | سهل | وسط | صعب |

<div class="mld-quiz" data-answer="0">
<p class="q">إيميل تسويقي كل أسبوع لأكتر 1000 عميل ممكن يلغوا.</p>
<button>Batch</button>
<button>Online</button>
<button>Streaming</button>
<p class="why">محتاجينه مرة في الأسبوع. API شغال 24/7 = فلوس على الفاضي.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">فيديو اترفع، ومحتاجين 3 models: عنف، حقوق ملكية، وترجمة. وممكن يزيدوا.</p>
<button>Online: الـ upload API ينادي التلاتة</button>
<button>Streaming: event "video uploaded" وكل model consumer لوحده</button>
<button>Batch كل أسبوع</button>
<p class="why">تزوّد model رابع من غير ما تلمس الـ upload. وواحد بطيء مايعطلش الباقي.</p>
</div>

## مين مع مين؟

الـ model نفسه **واحد** في الثلاثة. اللي بيختلف الغلاف بس. علشان كده `features.py` والـ registry بره الـ service.

وممكن تخلط: **batch** يحسب توقعات كل العملاء بالليل ويحطها في Redis، و **online** يقرا منها. سرعة من غير model شغال.

## Exercises

??? question "1. توقع استهلاك الكهربا بكرة لكل محطة."
    Batch كل يوم بالليل.

??? question "2. اقتراح منتجات في صفحة المنتج، والموقع بيستحمل 50ms."
    Online، أو batch + cache لو الاقتراحات مش محتاجة آخر ضغطة.

## Quick recap

- [x] "امتى محتاجينه؟"
- [x] batch أسهل، ابدأ بيه.
- [x] نفس الـ model، غلاف مختلف.

## Resources

- الفيديو: [4.1 Three ways of deploying](https://www.youtube.com/watch?v=JMGe4yIoBRA&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- كتاب [Designing Machine Learning Systems](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/) (Chip Huyen) chapter 7
