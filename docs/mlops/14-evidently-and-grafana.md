---
tags:
  - MLOps
---

# Evidently, Prometheus & Grafana

<span class="exam-tag">Zoomcamp 5.2 – 5.9</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Prometheus**: لحظي. الـ service والتوقعات.
    - **Evidently**: job كل يوم، يقارن بالـ reference ويطلّع report.
    - **Grafana** فوق الاتنين.
    - Evidently **0.7 غيّر الـ API** كله. كود الفيديو (0.6) مش هيشتغل.
    - Evidently 0.7.23 **مابيشتغلش مع pandas 3**. اديله environment لوحده.

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 290" role="img" aria-label="The monitoring stack">
<marker id="m141" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="60" width="140" height="60" rx="3"/><text class="vz-label" x="100" y="86.5" text-anchor="middle">model API</text><text class="vz-sub" x="100" y="104.5" text-anchor="middle">/metrics</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="270" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="345" y="95" text-anchor="middle">Prometheus</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="270,90 173,90" marker-end="url(#m141)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="30" y="180" width="140" height="60" rx="3"/><text class="vz-label" x="100" y="206.5" text-anchor="middle">predictions</text><text class="vz-sub" x="100" y="224.5" text-anchor="middle">+ real durations</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="270" y="180" width="150" height="60" rx="3"/><text class="vz-label" x="345" y="206.5" text-anchor="middle">daily job</text><text class="vz-sub" x="345" y="224.5" text-anchor="middle">Evidently</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,210 267,210" marker-end="url(#m141)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="510" y="180" width="160" height="60" rx="3"/><text class="vz-label" x="590" y="206.5" text-anchor="middle">PostgreSQL</text><text class="vz-sub" x="590" y="224.5" text-anchor="middle">one row per day</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="420,210 507,210" marker-end="url(#m141)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="510" y="60" width="160" height="60" rx="3"/><text class="vz-label" x="590" y="86.5" text-anchor="middle">Grafana</text><text class="vz-sub" x="590" y="104.5" text-anchor="middle">+ alerts</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="420,90 507,90" marker-end="url(#m141)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="590,180 590,123" marker-end="url(#m141)"/></g>
</svg>
<ol class="mld-captions">
<li>كل ثانية: Prometheus بيسحب من الـ API.</li>
<li>كل يوم: job ياخد توقعات امبارح.</li>
<li>ويكتب صف: التاريخ، الـ drift، الـ rmse.</li>
<li>و Grafana يعرض الاتنين. لو عندك Grafana شغال، ماتعملش واحد تاني.</li>
</ol>
</div>

## 1. لحظي: Prometheus

الـ service بتاعنا بيطلّع أصلاً:

```text
predictions_total{model="models:/taxi-duration@champion"} 1.0
predicted_minutes_bucket{le="15.0"} 0.0
predicted_minutes_bucket{le="30.0"} 1.0
```

```yaml
groups:
  - name: taxi-model
    rules:
      - alert: NoPredictions
        expr: sum(rate(predictions_total[10m])) == 0
        for: 10m
      - alert: PredictionsShifted
        # average prediction now, compared with the same hour last week
        expr: |
          abs(
            sum(rate(predicted_minutes_sum[1h])) / sum(rate(predicted_minutes_count[1h]))
            /
            (sum(rate(predicted_minutes_sum[1h] offset 1w)) / sum(rate(predicted_minutes_count[1h] offset 1w)))
            - 1
          ) > 0.25
        for: 30m
```

"زي نفس الساعة الأسبوع اللي فات" أذكى من رقم ثابت: الصبح غير بالليل.

<div class="mld-quiz" data-answer="1">
<p class="q">ليه مانحطش <code>ride_id</code> كـ label في Prometheus؟</p>
<button>سرّي</button>
<button>كل قيمة = time series جديدة، والـ memory تنفجر</button>
<button>مش مسموح</button>
<p class="why">high cardinality. التفاصيل مكانها الـ database أو الـ logs.</p>
</div>

## 2. يومي: Evidently

```bash
python -m venv .venv-monitoring && source .venv-monitoring/bin/activate
pip install -r requirements-monitoring.txt      # evidently 0.7.23 + pandas 2
python evidently_report.py
```

```python title="evidently_report.py"
import pandas as pd
from evidently import DataDefinition, Dataset, Report
from evidently.metrics import DriftedColumnsCount, MissingValueCount, ValueDrift

schema = DataDefinition(
    numerical_columns=["trip_distance", "hour", "prediction", "duration"],
    categorical_columns=["PULocationID", "DOLocationID"],
)
columns = schema.numerical_columns + schema.categorical_columns


def load(month):
    return Dataset.from_pandas(
        pd.read_parquet(f"predictions/{month}.parquet")[columns], data_definition=schema
    )


report = Report(
    [
        ValueDrift(column="prediction"),
        ValueDrift(column="duration"),
        DriftedColumnsCount(),
        MissingValueCount(column="trip_distance"),
    ]
)
for month in ("2026-03", "2026-06"):
    result = report.run(current_data=load(month), reference_data=load("2026-02"))
    result.save_html(f"report-{month}.html")
    print(month)
    for metric in result.dict()["metrics"]:
        print("  ", metric["metric_name"], metric["value"])
```

<div class="mld-term" data-title="evidently" data-prompt="(.venv-monitoring) $">
<pre class="cmd">python evidently_report.py</pre>
<pre class="out">2026-03
   ValueDrift(column=prediction, ...threshold=0.1)  0.0129
   ValueDrift(column=duration, ...threshold=0.1)    0.0091
   DriftedColumnsCount(drift_share=0.5)             count 0
2026-06
   ValueDrift(column=prediction, ...threshold=0.1)  0.0260
   ValueDrift(column=duration, ...threshold=0.1)    0.8132
   DriftedColumnsCount(drift_share=0.5)             count 1</pre>
</div>

نفس القصة: `duration` بس هي اللي طارت. وعندك `report-2026-06.html` تفتحه وتشوف الرسومات.

!!! info "المقياس اتغير لوحده"
    Evidently اختار **Wasserstein distance** مش p-value، لأن الداتا كبيرة. هنا **الأكبر = drift أكتر** (الحد 0.1). في الـ p-value العكس: **الأصغر** = drift. بص دايماً على الـ `method`.

### الفيديو قديم

| في الفيديو (≤ 0.6) | دلوقتي (0.7) |
|---|---|
| `ColumnMapping(...)` | `DataDefinition(...)` + `Dataset.from_pandas` |
| `from evidently.report import Report` | `from evidently import Report` |
| `ColumnDriftMetric` | `ValueDrift` |
| `DatasetDriftMetric` | `DriftedColumnsCount` |
| `report.as_dict()` | `result = report.run(...)` ثم `result.dict()` |

لو طلعلك `cannot import name 'infer_dtype_from_object'`: ده pandas 3. `pip install "pandas<3"` في الـ environment ده بس.

## 3. من report لـ dashboard

الـ job يكتب صف كل يوم:

```sql
CREATE TABLE model_metrics (
  day              date,
  model            text,
  prediction_drift double precision,
  target_drift     double precision,
  rmse             double precision,
  PRIMARY KEY (day, model)
);
```

وفي Grafana: PostgreSQL data source، و panel بسيط:

```sql
SELECT day AS time, rmse FROM model_metrics WHERE $__timeFilter(day) ORDER BY day;
```

- ابدأ بـ **أرقام وهمية** (زي 5.6 في الكورس). لما الطريق كله يشتغل، حط الحقيقي.
- الـ dashboard **JSON في Git** و provisioning. اللي متعمل بالإيد هيضيع.

<div class="mld-quiz" data-answer="1">
<p class="q">تعمل alert على إيه الأول؟</p>
<button>كل عمود فيه drift</button>
<button>RMSE، والـ service، والناقص في الأعمدة المهمة</button>
<button>ولا حاجة</button>
<p class="why">50 عمود × كل يوم = drift بالصدفة كل يوم، والناس هتطنش الـ alerts. الـ drift في الـ dashboard، والـ alert على اللي بيوجع.</p>
</div>

## Exercises

??? question "1. زوّد شرط يوقّع الـ job لو الـ drift عالي."
    ```python
    # no-run
    drift = result.dict()["metrics"][1]["value"]      # duration
    if drift > 0.1:
        raise SystemExit(f"duration drift {drift:.2f}")
    ```
    والـ orchestrator هيبعت الـ alert.

??? question "2. الـ report اليومي طالع drift كل يوم جمعة."
    الجمعة غير باقي الأيام. قارن بجمعة، أو خلي الـ reference 4 أسابيع كاملة.

## Quick recap

- [x] Prometheus لحظي، Evidently يومي.
- [x] API بتاع 0.7، و pandas 2.
- [x] صف كل يوم ← Grafana.
- [x] alerts قليلة ومهمة.

*(الـ report والـ metrics اتشغلوا فعلاً. الـ alert rules وجزء Grafana و PostgreSQL ماتشغلوش.)*

## Resources

- الفيديوهات: [5.2](https://www.youtube.com/watch?v=yixA3C1xSxc&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [5.4](https://www.youtube.com/watch?v=kP3lzh_HfWY&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [5.6 Dummy monitoring](https://www.youtube.com/watch?v=s3G4PMsOMOA&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [5.7](https://www.youtube.com/watch?v=fytrmPbcLhI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [5.8 Grafana as code](https://www.youtube.com/watch?v=-c4iumyZMyw&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [5.9 Debugging](https://www.youtube.com/watch?v=sNSk3ojISh8&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [Evidently docs](https://docs.evidentlyai.com/) · [Zoomcamp code for 0.7](https://github.com/DataTalksClub/mlops-zoomcamp/tree/main/05-monitoring/post-evidently-0.7) · [Observability في كورس Kubernetes](../kubernetes/16-observability-troubleshooting.md)
