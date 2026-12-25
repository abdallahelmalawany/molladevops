---
tags:
  - MLOps
---

# Orchestration

<span class="exam-tag">Zoomcamp 3.3</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Pipeline** = الشغل نفسه. **Orchestrator** = اللي يشغّله في ميعاده، ويعيده لو وقع، ويوريك حصل إيه.
    - بتكسب: schedule · retries · logs · **backfill**.
    - هنستخدم **Prefect**: decorators على كود Python عادي.
    - على Kubernetes؟ **Argo Workflows** أو **Kubeflow**. فريق data كبير؟ **Airflow**.

## 1. cron مش كفاية؟

cron بيشغّل. بس لو وقع الساعة 3؟ مفيش retry، مفيش تاريخ، ومش عارف أنهي خطوة، ومش هتعرف تعيد 6 شهور فاتت.

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 280" role="img" aria-label="What the orchestrator adds">
<marker id="m081" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="100" width="110" height="60" rx="3"/><text class="vz-label" x="85" y="135" text-anchor="middle">check data</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="200" y="100" width="110" height="60" rx="3"/><text class="vz-label" x="255" y="135" text-anchor="middle">train x3</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="370" y="100" width="110" height="60" rx="3"/><text class="vz-label" x="425" y="135" text-anchor="middle">pick best</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="540" y="100" width="140" height="60" rx="3"/><text class="vz-label" x="610" y="135" text-anchor="middle">register</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="140,130 197,130" marker-end="url(#m081)"/></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="310,130 367,130" marker-end="url(#m081)"/></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="480,130 537,130" marker-end="url(#m081)"/></g>
<g data-step="2" class="keep"><text class="vz-sub" x="85" y="85" text-anchor="middle">1st of each month</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="200" y="100" width="110" height="60" rx="3"/><text class="vz-label" x="255" y="126.5" text-anchor="middle">train x3</text><text class="vz-sub" x="255" y="144.5" text-anchor="middle">failed</text></g>
<g data-only="3"><polyline class="vz-arrow-accent vz-dash" points="255,160 255,205 170,205 170,140 197,140" marker-end="url(#m081)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="255" y="235" text-anchor="middle">retry, only this step</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="235" text-anchor="middle">backfill: run it again for Jan, Feb, Mar</text></g>
</svg>
<ol class="mld-captions">
<li>الخطوات وترتيبها (DAG).</li>
<li><b>Schedule</b>.</li>
<li>خطوة وقعت؟ <b>retry</b> ليها هي بس.</li>
<li>صلّحت bug؟ شغّله على الشهور اللي فاتت كلها.</li>
</ol>
</div>

## 2. Prefect

`@flow` للـ pipeline، و `@task` للخطوة. الباقي Python عادي:

```python title="pipeline.py"
from datetime import date

import mlflow
from dateutil.relativedelta import relativedelta
from prefect import flow, task

from features import read_data
from train import train


@task(retries=3, retry_delay_seconds=10)
def check_data(path):
    df = read_data(path)
    if len(df) < 1_000:
        raise ValueError(f"{path}: only {len(df)} rows")
    return path


@task
def train_one(train_path, val_path, kind, param):
    return train(train_path, val_path, kind, param)


@flow(name="taxi-training", log_prints=True)
def training_flow(run_date: date | None = None):
    run_date = run_date or date.today()
    val_month = run_date - relativedelta(months=1)  # last month: validation
    train_month = run_date - relativedelta(months=2)  # the month before: training
    train_path = check_data(f"data/green_{train_month:%Y-%m}.parquet")
    val_path = check_data(f"data/green_{val_month:%Y-%m}.parquet")

    mlflow.set_tracking_uri("http://127.0.0.1:5000")
    mlflow.set_experiment("taxi-duration")
    results = [train_one(train_path, val_path, "forest", depth) for depth in (5, 10, 15)]
    _, uri, rmse = min(results, key=lambda r: r[2])
    print(f"best: {uri} rmse {rmse:.2f}")
    return uri


if __name__ == "__main__":
    training_flow(run_date=date(2026, 3, 1))
```

<div class="mld-term" data-title="prefect run" data-prompt="(.venv) $">
<pre class="cmd">python pipeline.py</pre>
<pre class="out">Flow run 'meek-bug' - Beginning flow run 'meek-bug' for flow 'taxi-training'
Task run 'check_data-eab' - Finished in state Completed()
Task run 'check_data-4b4' - Finished in state Completed()
Task run 'train_one-eee' - Finished in state Completed()
Task run 'train_one-c2e' - Finished in state Completed()
Task run 'train_one-54c' - Finished in state Completed()
Flow run 'meek-bug' - best: models:/m-f2afef32... rmse 3.38
Flow run 'meek-bug' - Finished in state Completed()</pre>
</div>

لاحظ:

- `run_date` parameter. يوم 1 مارس ← تدريب على يناير، validation على فبراير.
- `check_data` بيقع **بدري** لو الملف فاضي. أحسن ما تدرّب على 12 صف وتنشر.

علشان يشتغل كل شهر لوحده:

```python
# no-run
training_flow.serve(name="monthly", cron="0 6 2 * *")   # 2nd of the month, 06:00
```

والـ UI: `prefect server start`.

<div class="mld-quiz" data-answer="1">
<p class="q">ملف الشهر بيوصل متأخر يوم أحياناً. أنضف حل؟</p>
<button>cron يوم 5 وخلاص</button>
<button><code>check_data</code> يقع، ومعاه retries بفواصل كبيرة</button>
<button>تدرب على اللي موجود</button>
<p class="why">خطوة فحص صريحة في الأول، والـ orchestrator يستنى ويجرب. في Airflow اسمها **sensor**.</p>
</div>

## 3. Backfill

```python
# no-run
for month in (3, 4, 5):
    training_flow(run_date=date(2026, month, 1))
```

شغال بس لأن مفيش `today()` مستخبية، والخطوات **idempotent**.

## 4. تختار أنهي؟

| | القوة | لما |
|---|---|---|
| **Prefect** | Python عادي، سهل | فريق صغير، بداية |
| **Airflow** | الأشهر، connectors لكل حاجة | شركة عندها data pipelines أصلاً |
| **Dagster** | بيفكر في الـ data assets | عايز lineage واضح |
| **Argo Workflows** | كل خطوة pod، YAML | إنت عايش على Kubernetes و GitOps |
| **Kubeflow Pipelines** | معمول للـ ML، فوق Kubernetes | منصة ML لفرق كتير |
| **Temporal** | workflows طويلة في التطبيقات | عندكم أصلاً، ومحتاجين durability |

الكورس الأصلي نفسه غيّر الأداة كذا مرة (Prefect ثم Mage)، ودلوقتي بيقولك اختار. **المفاهيم واحدة**: task, dependency, retry, schedule, backfill.

<div class="mld-quiz" data-answer="1">
<p class="q">كل خطوة تدريب محتاجة GPU و image مختلفة، والفريق كله Kubernetes.</p>
<button>cron على VM</button>
<button>Argo Workflows أو Kubeflow</button>
<button>Prefect على لابتوب</button>
<p class="why">كل خطوة pod بالـ image والـ resources بتاعتها، والـ GPU يترجع بعد الخطوة.</p>
</div>

## Exercises

??? question "1. زوّد task بعد الأحسن: سجّله في الـ registry باسم `challenger`."
    ```python
    # no-run
    @task
    def register(uri):
        version = mlflow.register_model(uri, "taxi-duration").version
        MlflowClient().set_registered_model_alias("taxi-duration", "challenger", version)
    ```
    **challenger** مش champion: لسه محتاج يغلب اللي شغال (الدرس 15).

??? question "2. الـ retry خلّى الداتا تتكتب مرتين."
    الخطوة مش idempotent. اكتب في ملف باسم الشهر و**استبدله**، مش append.

## Quick recap

- [x] schedule, retries, history, backfill.
- [x] `@flow` و `@task`.
- [x] التاريخ parameter.
- [x] الأداة على قد الفريق.

## Resources

- [3.3 Using an orchestrator](https://github.com/DataTalksClub/mlops-zoomcamp/blob/main/03-orchestration/03-orchestrator.md) (من غير فيديو في النسخة الحالية)
- [Prefect](https://docs.prefect.io/) · [Airflow](https://airflow.apache.org/docs/) · [Argo Workflows](https://argo-workflows.readthedocs.io/) · [Kubeflow Pipelines](https://www.kubeflow.org/docs/components/pipelines/)
