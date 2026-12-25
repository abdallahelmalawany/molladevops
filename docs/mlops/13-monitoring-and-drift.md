---
tags:
  - MLOps
---

# Monitoring & Drift

<span class="exam-tag">Zoomcamp 5.1</span>

!!! abstract "الدرس ده في 30 ثانية"
    - 4 طبقات: **الـ service** · **جودة الداتا** · **الـ drift** · **دقة الـ model**.
    - **Data drift** = الـ input اتغير. **Concept drift** = الـ input زي ما هو، بس **الإجابة الصح اتغيرت**.
    - الـ drift ممكن مايبانش خالص من غير الـ **labels**. هتشوفها بالأرقام.
    - الـ labels بتتأخر؟ راقب اللي قبلها، بس ماتعتمدش عليه لوحده.

## 1. الطبقات الأربعة

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 300" role="img" aria-label="Four layers of monitoring">
<marker id="m131" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="110" y="225" width="500" height="50" rx="3"/><text class="vz-label" x="360" y="255" text-anchor="middle">1 service: up? fast? errors?</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="150" y="165" width="420" height="50" rx="3"/><text class="vz-label" x="360" y="195" text-anchor="middle">2 data quality: missing, wrong type, out of range</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="190" y="105" width="340" height="50" rx="3"/><text class="vz-label" x="360" y="135" text-anchor="middle">3 drift: did the inputs change?</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="230" y="45" width="260" height="50" rx="3"/><text class="vz-label" x="360" y="75" text-anchor="middle">4 is the model right?</text></g>
<g data-only="4"><text class="vz-sub" x="360" y="30" text-anchor="middle">needs labels</text></g>
</svg>
<ol class="mld-captions">
<li><b>Service</b>: اللي بتعمله كل يوم بـ Prometheus.</li>
<li><b>Data quality</b>: عمود بقى فاضي، أو الكيلو بقى ميل.</li>
<li><b>Drift</b>: الناس اتغيرت، المواسم، منطقة جديدة.</li>
<li><b>الدقة</b>: الأهم، بس محتاجة الإجابة الحقيقية. وممكن تيجي بعد دقايق أو شهور.</li>
</ol>
</div>

| المشكلة | الإجابة الحقيقية بتيجي |
|---|---|
| مدة المشوار | بعد ما يوصل: دقايق |
| كشف نصب | لما العميل يشتكي: أسابيع |
| قرض هيتعثر؟ | سنين |

كل ما تتأخر، كل ما الطبقات 2 و 3 تبقى أهم.

## 2. نوعين drift

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Data drift versus concept drift">
<marker id="m132" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-kernel" x="60" y="60" width="260" height="60" rx="3"/><text class="vz-label" x="190" y="86.5" text-anchor="middle">input changed</text><text class="vz-sub" x="190" y="104.5" text-anchor="middle">many airport trips now</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="400" y="60" width="260" height="60" rx="3"/><text class="vz-label" x="530" y="86.5" text-anchor="middle">same rule</text><text class="vz-sub" x="530" y="104.5" text-anchor="middle">10 km = 25 min</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="190" text-anchor="middle">data drift: the model is in unknown territory</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="60" y="60" width="260" height="60" rx="3"/><text class="vz-label" x="190" y="86.5" text-anchor="middle">same input</text><text class="vz-sub" x="190" y="104.5" text-anchor="middle">same trips as always</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="400" y="60" width="260" height="60" rx="3"/><text class="vz-label" x="530" y="86.5" text-anchor="middle">rule changed</text><text class="vz-sub" x="530" y="104.5" text-anchor="middle">10 km = 35 min now</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="190" text-anchor="middle">concept drift: the inputs look perfect</text></g>
</svg>
<ol class="mld-captions">
<li><b>Data drift</b>: رحلات مطار كتير، والـ model ماتدربش عليها كويس. القاعدة نفسها صح.</li>
<li><b>Concept drift</b>: نفس المشاوير بالظبط، بس الشوارع اتقفلت. <b>القاعدة</b> اتغيرت.</li>
</ol>
</div>

## 3. نقيسها: PSI و KS

قارن **reference** (فترة كانت كويسة) بـ **current**:

- **PSI**: التوزيع اتحرك قد إيه؟ المعتاد: أقل من 0.1 عادي، 0.1–0.25 بص عليه، فوق 0.25 اتغير. (قاعدة عرفية، مش قانون.)
- **KS test**: هل ممكن الفرق يكون صدفة؟ مع ملايين الصفوف هيقول "مختلف" على فروق تافهة.

```python title="drift.py"
import numpy as np
import pandas as pd
from scipy.stats import ks_2samp


def psi(reference, current, bins=10):
    edges = np.unique(np.quantile(reference, np.linspace(0, 1, bins + 1)))
    edges[0], edges[-1] = -np.inf, np.inf
    r = np.histogram(reference, edges)[0] / len(reference) + 1e-6
    c = np.histogram(current, edges)[0] / len(current) + 1e-6
    return float(((c - r) * np.log(c / r)).sum())


ref = pd.read_parquet("predictions/2026-02.parquet")
for month in ("2026-03", "2026-06"):
    cur = pd.read_parquet(f"predictions/{month}.parquet")
    rmse = ((cur.prediction - cur.duration) ** 2).mean() ** 0.5
    print(month, f"rmse {rmse:.2f}")
    for col in ("trip_distance", "prediction", "duration"):
        p = ks_2samp(ref[col], cur[col]).pvalue
        print(f"  {col:<14} PSI {psi(ref[col], cur[col]):.3f}   KS p-value {p:.3f}")
```

<div class="mld-term" data-title="drift" data-prompt="(.venv) $">
<pre class="cmd">python drift.py</pre>
<pre class="out">2026-03 rmse 3.39
  trip_distance  PSI 0.000   KS p-value 0.554
  prediction     PSI 0.000   KS p-value 0.507
  duration       PSI 0.000   KS p-value 0.860
2026-06 rmse 8.13
  trip_distance  PSI 0.000   KS p-value 0.251
  prediction     PSI 0.001   KS p-value 0.552
  duration       PSI 0.567   KS p-value 0.000</pre>
</div>

**اقرا يونيو تاني.** الغلط زاد من 3.4 لـ 8.1، ومع ذلك:

- المسافات: **مفيش drift**.
- التوقعات: **مفيش drift**.
- المدة الحقيقية: **0.567**.

ده **concept drift**. أي dashboard بيراقب الـ inputs بس كان هيقولك "كله تمام".

<div class="mld-quiz" data-answer="1">
<p class="q">model كشف نصب، والـ labels بتتأخر شهرين. كل الـ inputs من غير drift. مطمن؟</p>
<button>أيوه</button>
<button>لأ، الـ concept drift مابيبانش في الـ inputs</button>
<p class="why">النصابين غيّروا الطريقة. حاول تجيب labels أسرع: عينة صغيرة يراجعها إنسان كل يوم.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">PSI بتاع <code>trip_distance</code> بقى 0.4. تعيد التدريب على طول؟</p>
<button>أيوه</button>
<button>اعرف السبب الأول</button>
<button>تجاهل</button>
<p class="why">ممكن bug: الـ app بقى يبعت أميال بدل كيلومترات. لو درّبت على كده، ثبّتّ الـ bug جوه الـ model.</p>
</div>

## 4. لما الـ alert يرن

1. **الداتا سليمة؟** nulls، وحدات، release جديد في upstream. (ده السبب أغلب الوقت.)
2. **الدنيا اتغيرت؟** موسم، حملة، منطقة جديدة.
3. **أنهي شريحة؟** يمكن منطقة واحدة بس.
4. وبعدها قرر: صلّح الـ pipeline، ارجع للقديم، أو [درّب من جديد](15-retraining.md).

## Exercises

??? question "1. عمود `hour` فجأة 60% منه صفر. أنهي طبقة؟"
    Data quality. غالباً الـ upstream بيبعت التاريخ من غير وقت.

??? question "2. الـ KS p-value = 0.000 على 5 مليون صف، والـ PSI = 0.01."
    فرق حقيقي بس **تافه**. الـ p-value بيقيس "صدفة ولا لأ"، مش "مهم ولا لأ".

??? question "3. الـ reference تختارها إيه؟"
    فترة كان الـ model فيها كويس: الـ validation غالباً. مش داتا التدريب، لأن توقعاته عليها أحسن من الطبيعي. وغيّرها مع كل model جديد.

## Quick recap

- [x] service ← quality ← drift ← دقة.
- [x] data drift: الـ input. concept drift: القاعدة.
- [x] الـ drift إشارة تبص، مش أمر تدريب.
- [x] هات labels بأي طريقة.

## Resources

- الفيديو: [5.1 Intro to ML monitoring](https://www.youtube.com/watch?v=SQ0jBwd_3kk&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [Evidently: ML monitoring guide](https://www.evidentlyai.com/ml-in-production/model-monitoring) · [Google: Rules of ML](https://developers.google.com/machine-learning/guides/rules-of-ml) (Rule 8–11)
